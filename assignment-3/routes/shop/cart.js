const express = require("express");
const router = express.Router();

// GET /cart - Cart & checkout page (mounted at /cart in server.js)
router.get("/", (req, res) => {
    res.render("shop/cart", {
        title: "Fashion Store | Shopping Cart & Checkout",
        activePage: "cart",
        scripts: ["/js/cart-page.js"]
    });
});

module.exports = router;
