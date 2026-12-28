const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Middlewares
const logger = require("./middlewares/logger");
const errorHandler = require("./middlewares/errorHandler");

// API Routes
const productRoutes = require("./routes/products");
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");

if (!process.env.JWT_SECRET) {
    console.error("Missing JWT_SECRET environment variable. Copy .env.example to .env and set JWT_SECRET.");
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

// Built-in & third-party middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom request logger middleware
app.use(logger);

// Serve the updated frontend as static files
app.use(express.static(FRONTEND_DIR));

// Clean page routes (optional convenience alongside .html paths)
app.get("/product/:id", (req, res) => {
    res.sendFile(path.join(FRONTEND_DIR, "product.html"));
});

// REST API routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", database: "mongodb" });
});

// 404 handler for unknown API routes (returns JSON, never HTML)
app.use("/api", (req, res) => {
    res.status(404).json({ error: "API route not found." });
});

// 404 fallback for unknown frontend paths
app.use((req, res) => {
    res.status(404).sendFile(path.join(FRONTEND_DIR, "index.html"));
});

// Centralized error handler (must be registered last)
app.use(errorHandler);

// Connect to MongoDB before accepting traffic
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Fashion Store Assignment 4 running at http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Failed to connect to MongoDB:", err.message);
        process.exit(1);
    });
