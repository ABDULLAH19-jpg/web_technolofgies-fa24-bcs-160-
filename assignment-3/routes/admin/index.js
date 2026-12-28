const express = require("express");
const router = express.Router();

// Placeholder admin router (guarded by ensureAdmin in server.js).
// Add dashboard, products, categories, and orders routes here later.
router.get("/", (req, res) => {
    res.render("404", {
        title: "Admin Panel | Coming Soon",
        activePage: ""
    });
});

module.exports = router;
