const express = require("express");
const router = express.Router();

// GET / - Storefront homepage (products load dynamically from /products.json)
router.get("/", (req, res) => {
    res.render("index", {
        title: "Fashion Store | Home",
        activePage: "home",
        scripts: ["/js/products.js"]
    });
});

// Redirect old static URL
router.get("/index.html", (req, res) => res.redirect(301, "/"));

module.exports = router;
