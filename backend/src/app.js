const express = require("express");
require("dotenv").config();

// Routes
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const userRoutes = require("./routes/user.routes");
const ownerRoutes = require("./routes/owner.routes");


const app = express(); // ✅ app created FIRST

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("API running OK");
});

// Routes registration (AFTER app is created)
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/user", userRoutes);
app.use("/owner", ownerRoutes);
module.exports = app;
