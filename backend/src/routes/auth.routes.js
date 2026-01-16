const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../config/db");

const router = express.Router();

/**
 * Normal User Registration
 */
router.post("/register", async (req, res) => {
  try {
    const { name, email, address, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (name, email, address, password, role)
       VALUES ($1, $2, $3, $4, 'USER')`,
      [name, email, address, hashedPassword]
    );

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Email already exists" });
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

const jwt = require("jsonwebtoken");

/**
 * User Login
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
/**
 * TEMP: Create Admin User (REMOVE AFTER USE)
 */
router.post("/create-admin", async (req, res) => {
    try {
      const { name, email, password, address } = req.body;
  
      const hashedPassword = await bcrypt.hash(password, 10);
  
      await pool.query(
        `INSERT INTO users (name, email, address, password, role)
         VALUES ($1, $2, $3, $4, 'ADMIN')`,
        [name, email, address, hashedPassword]
      );
  
      res.json({ message: "Admin created successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  /**
 * TEMP: Reset Admin Password (REMOVE AFTER USE)
 */
router.post("/reset-admin-password", async (req, res) => {
    try {
      const { email, newPassword } = req.body;
  
      const hashedPassword = await bcrypt.hash(newPassword, 10);
  
      const result = await pool.query(
        "UPDATE users SET password = $1 WHERE email = $2",
        [hashedPassword, email]
      );
  
      if (result.rowCount === 0) {
        return res.status(404).json({ message: "User not found" });
      }
  
      res.json({ message: "Admin password reset successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  
