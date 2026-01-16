const bcrypt = require("bcrypt");
const pool = require("./src/config/db");

(async () => {
  try {
    const hashed = await bcrypt.hash("Owner@123", 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, address, password, role)
       VALUES ($1, $2, $3, $4, 'OWNER')
       RETURNING id, email, role`,
      [
        "Store Owner One Example",
        "owner1@store.com",
        "Mumbai, Maharashtra",
        hashed,
      ]
    );

    console.log("OWNER CREATED:", result.rows[0]);
    process.exit(0);
} catch (err) {
    console.error("FULL ERROR OBJECT:");
    console.error(err);
    process.exit(1);
  }

})();
