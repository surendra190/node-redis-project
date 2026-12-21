require("dotenv").config();

const express = require("express");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Debug middleware
app.use((req, res, next) => {
  console.log("Method:", req.method);
  console.log("Content-Type:", req.headers["content-type"]);
  console.log("Request Body:", req.body);
  next();
});

const rateLimiter = require("./middlewares/rateLimiter");

const employeeRoutes = require("./routes/employeeRoutes");

// Apply rate limiting before routes
app.use("/api", rateLimiter(5, 60));

// Employee routes
app.use("/api/employees", employeeRoutes);

// Health API
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
  });
});

//running on this port
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
