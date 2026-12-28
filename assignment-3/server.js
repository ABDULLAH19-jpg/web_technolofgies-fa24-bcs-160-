const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const config = require("config");
const path = require("path");

// Middlewares
const logger = require("./middlewares/logger");
const globalMiddleware = require("./middlewares/global");
const { ensureAdmin } = require("./middlewares/auth");

// Routes
const indexRoutes = require("./routes/index");
const authRoutes = require("./routes/auth/index");
const cartRoutes = require("./routes/shop/cart");
const shopRoutes = require("./routes/shop/index");
const adminIndexRoutes = require("./routes/admin/index");

// API Routes
const apiProductRoutes = require("./routes/api/products");

const app = express();

// Configuration
const PORT = config.has("port") ? config.get("port") : 3000;

// Set up EJS and Layouts (matches instructor boilerplate)
app.use(expressLayouts);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("layout", "layout"); // default layout is views/layout.ejs

// Built-in Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Custom Middlewares
app.use(logger);
app.use(globalMiddleware);

// Switch to admin layout for /admin routes (ready for when admin panel is built)
app.use("/admin", (req, res, next) => {
    res.locals.layout = "admin-layout";
    next();
});

// Mount Routes
app.use("/", indexRoutes);
app.use("/auth", authRoutes);
app.use("/cart", cartRoutes);
app.use("/", shopRoutes);

// Legacy static redirect
app.get("/cart.html", (req, res) => res.redirect(301, "/cart"));

// Admin Routes (guarded placeholder)
app.use("/admin", ensureAdmin, adminIndexRoutes);

// API Routes
app.use("/api/products", apiProductRoutes);

// 404 Handler
app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
        return res.status(404).json({ error: "API route not found" });
    }

    res.status(404).render("404", {
        title: "Fashion Store | Page Not Found",
        activePage: ""
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Fashion Store running at http://localhost:${PORT}`);
});
