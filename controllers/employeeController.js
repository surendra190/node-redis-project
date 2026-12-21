const db = require("../config/db");
const redis = require("../config/redis");

// GET employees
exports.getEmployees = async (req, res) => {
  try {
    console.log("Fetching employees from PostgreSQL");

    const result = await db.query("SELECT * FROM employees ORDER BY id");

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE employee
exports.createEmployee = async (req, res) => {
  try {
    console.log("data", req.body);
    const { name, email, designation } = req.body;

    const result = await db.query(
      `INSERT INTO employees
       (name, email, designation)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, email, designation]
    );

    // Invalidate employee list cache
    await redis.del("cache:/api/employees");

    return res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
