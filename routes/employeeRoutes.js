const express = require("express");

const router = express.Router();

const employeeController = require("../controllers/employeeController");

const cache = require("../middlewares/cache");

// GET API with Redis caching
router.get("/", cache(60), employeeController.getEmployees);

// POST API
router.post("/", employeeController.createEmployee);

module.exports = router;
