const express = require("express");
const router = express.Router();

// GET /product?id=<id>
router.get("/product", (req, res) => {
    res.render("shop/product", {
        title: "Fashion Store | Product Detail",
        activePage: "products",
        productId: req.query.id || "",
        scripts: ["/js/products.js"]
    });
});

// GET /product/:id
router.get("/product/:id", (req, res) => {
    res.render("shop/product", {
        title: "Fashion Store | Product Detail",
        activePage: "products",
        productId: req.params.id,
        scripts: ["/js/products.js"]
    });
});

// Redirect old static URL
router.get("/product.html", (req, res) => {
    const id = req.query.id;
    res.redirect(301, id ? `/product/${encodeURIComponent(id)}` : "/product");
});

module.exports = router;
