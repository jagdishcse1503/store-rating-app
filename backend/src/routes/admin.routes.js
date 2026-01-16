const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/**
 * Admin Dashboard Stats
 */
router.get(
  "/dashboard",
  authMiddleware(["ADMIN"]),
  async (req, res) => {
    try {
      const users = await pool.query("SELECT COUNT(*) FROM users");
      const stores = await pool.query("SELECT COUNT(*) FROM stores");
      const ratings = await pool.query("SELECT COUNT(*) FROM ratings");

      res.json({
        totalUsers: users.rows[0].count,
        totalStores: stores.rows[0].count,
        totalRatings: ratings.rows[0].count,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

/**
 * Admin - View All Users
 */
router.get(
  "/users",
  authMiddleware(["ADMIN"]),
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT id, name, email, address, role FROM users"
      );
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

module.exports = router;
/**
 * Admin: Create Store Owner
 */
router.post(
    "/create-owner",
    authMiddleware(["ADMIN"]),
    async (req, res) => {
      try {
        const { name, email, address, password } = req.body;
  
        if (!name || !email || !password) {
          return res.status(400).json({ message: "Missing required fields" });
        }
  
        const hashedPassword = await require("bcrypt").hash(password, 10);
  
        await pool.query(
          `INSERT INTO users (name, email, address, password, role)
           VALUES ($1, $2, $3, $4, 'OWNER')`,
          [name, email, address, hashedPassword]
        );
  
        res.status(201).json({ message: "Store owner created successfully" });
      } catch (error) {
        if (error.code === "23505") {
          return res.status(409).json({ message: "Email already exists" });
        }
        res.status(500).json({ error: error.message });
      }
    }
  );
  /**
 * Admin: Create Store
 */
router.post(
    "/create-store",
    authMiddleware(["ADMIN"]),
    async (req, res) => {
      try {
        const { name, email, address, owner_id } = req.body;
  
        if (!name || !owner_id) {
          return res.status(400).json({ message: "Missing required fields" });
        }
  
        await pool.query(
          `INSERT INTO stores (name, email, address, owner_id)
           VALUES ($1, $2, $3, $4)`,
          [name, email, address, owner_id]
        );
  
        res.status(201).json({ message: "Store created successfully" });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    }
  );
  
