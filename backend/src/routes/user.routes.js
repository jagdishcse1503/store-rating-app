const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/**
 * View all stores with average rating + user's rating
 */
router.get(
  "/stores",
  authMiddleware(["USER"]),
  async (req, res) => {
    try {
      const userId = req.user.id;

      const result = await pool.query(
        `
        SELECT 
          s.id,
          s.name,
          s.address,
          ROUND(AVG(r.rating)::numeric, 1) AS average_rating,
          MAX(CASE WHEN r.user_id = $1 THEN r.rating END) AS user_rating
        FROM stores s
        LEFT JOIN ratings r ON s.id = r.store_id
        GROUP BY s.id
        ORDER BY s.name
        `,
        [userId]
      );

      res.json(result.rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * Submit or update rating
 */
router.post(
  "/rate",
  authMiddleware(["USER"]),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { store_id, rating } = req.body;

      if (!store_id || rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Invalid input" });
      }

      await pool.query(
        `
        INSERT INTO ratings (user_id, store_id, rating)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, store_id)
        DO UPDATE SET rating = EXCLUDED.rating
        `,
        [userId, store_id, rating]
      );

      res.json({ message: "Rating submitted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;
