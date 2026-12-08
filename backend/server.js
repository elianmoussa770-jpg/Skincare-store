
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const { verifyToken, verifyAdmin } = require("./middleware/auth");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/orders", require("./routes/orders"));

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "D'you Skincare API is running!"
    });
});

// Database connection test
app.get("/api/test-db", (req, res) => {
    db.query("SELECT 1 AS connected", (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Database test failed"
            });
        }

        res.json({
            success: true,
            message: "MySQL database connected successfully!",
            data: results
        });
    });
});

// Protected route - logged-in users only
app.get("/api/protected", verifyToken, (req, res) => {
    res.json({
        success: true,
        message: "You are authenticated!",
        user: req.user
    });
});

// Admin route - administrators only
app.get("/api/admin", verifyToken, verifyAdmin, (req, res) => {
    res.json({
        success: true,
        message: "Welcome, admin!"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
