const redis = require("../config/redis");

const cache = (duration = 60) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== "GET") {
      return next();
    }

    const key = `cache:${req.originalUrl}`;

    try {
      const cachedData = await redis.get(key);

      if (cachedData) {
        console.log("CACHE HIT:", key);

        res.setHeader("X-Cache", "HIT");

        return res.json(JSON.parse(cachedData));
      }

      console.log("CACHE MISS:", key);

      const originalJson = res.json.bind(res);

      res.json = (data) => {
        // Cache only successful responses
        if (res.statusCode >= 200 && res.statusCode < 300) {
          redis
            .set(key, JSON.stringify(data), "EX", duration)
            .catch(console.error);
        }

        res.setHeader("X-Cache", "MISS");

        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error("Cache error:", error);

      // Cache failure should not stop normal API execution
      next();
    }
  };
};

module.exports = cache;
