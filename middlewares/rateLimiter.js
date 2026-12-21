const redis = require("../config/redis");

const rateLimiter = (limit = 5, windowSeconds = 60) => {
  const script = `
    local count = redis.call("INCR", KEYS[1])

    if count == 1 then
      redis.call("EXPIRE", KEYS[1], ARGV[1])
    end

    local ttl = redis.call("TTL", KEYS[1])

    return {count, ttl}
  `;

  return async (req, res, next) => {
    try {
      const ip = req.ip;
      const key = `rate_limit:${ip}`;

      const [count, ttl] = await redis.eval(script, 1, key, windowSeconds);

      res.setHeader("X-RateLimit-Limit", limit);

      res.setHeader("X-RateLimit-Remaining", Math.max(0, limit - count));

      if (count > limit) {
        res.setHeader("Retry-After", ttl);

        return res.status(429).json({
          success: false,
          message: "Too many requests",
          ip,
          limit,
          retryAfter: ttl,
        });
      }

      next();
    } catch (error) {
      console.error("Rate limiter error:", error);

      return res.status(503).json({
        success: false,
        message: "Rate limiter service unavailable",
      });
    }
  };
};

module.exports = rateLimiter;
