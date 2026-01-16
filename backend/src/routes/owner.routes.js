const express = require("express");
const pool = require("../config/db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/**
 * Owner Dashboard:
 * - List users who rated owner's store
 * - Show average rating
 */
router.get(
  "/dashboard",
  authMiddleware(["OWNER"]),
  async (req, res) => {
    try {
      const ownerId = req.user.id;

      // Get owner's store
      const storeResult = await pool.query(
        "SELECT id, name FROM stores WHERE owner_id = $1",
        [ownerId]
      );

      if (storeResult.rows.length === 0) {
        return res.status(404).json({ message: "No store found for owner" });
      }

      const store = storeResult.rows[0];

      // Get ratings + users
      const ratingsResult = await pool.query(
        `
        SELECT 
          u.name AS user_name,
          u.email AS user_email,
          r.rating
        FROM ratings r
        JOIN users u ON r.user_id = u.id
        WHERE r.store_id = $1
        `,
        [store.id]
      );

      // Get average rating
      const avgResult = await pool.query(
        "SELECT ROUND(AVG(rating)::numeric, 1) AS average_rating FROM ratings WHERE store_id = $1",
        [store.id]
      );

      res.json({
        store: store.name,
        average_rating: avgResult.rows[0].average_rating,
        ratings: ratingsResult.rows,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;
