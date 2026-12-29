const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");

const requestLogger = require("./middlewares/requestLogger");
const localsMiddleware = require("./middlewares/locals");
const errorHandler = require("./middlewares/errorHandler");

const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!MONGO_URI) {
    console.error("Error: MONGO_URI is not set in .env");
    process.exit(1);
}

if (!SESSION_SECRET) {
    console.error("Error: SESSION_SECRET is not set in .env");
    process.exit(1);
}

// View engine (EJS SSR)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Request logger (logs method, URL, status, duration on finish)
app.use(requestLogger);

// Static files and form body parsing
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session & flash messages (1 hour TTL, httpOnly, SameSite=Lax)
app.use(
    session({
        secret: SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 60 * 60 * 1000
        }
    })
);
app.use(flash());

// Pre-route locals middleware (cartCount & one-time flash messages)
app.use(localsMiddleware);

// Routes
app.use("/", productRoutes);
app.use("/cart", cartRoutes);

// Catch-all 404 handler
app.use((req, res) => {
    res.status(404).render("404", {
        message: "The page you are looking for does not exist."
    });
});

// 4-argument error-handling middleware (must be last)
app.use(errorHandler);

// Connect to MongoDB, then start server
mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
        process.exit(1);
    });
