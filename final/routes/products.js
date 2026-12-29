const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Product = require("../models/Product");

// Roll No. FA24-BCS-160 constants
const N = 60;
const MAX_QTY = (N % 5) + 3; // Q = 3
const FREE_SHIPPING_THRESHOLD = N * 100; // T = 6000

// GET / - Product listing page
router.get("/", async (req, res, next) => {
    try {
        const products = await Product.find().sort({ createdAt: 1 }).lean();
        res.render("index", { products });
    } catch (err) {
        next(err);
    }
});

// GET /products/:id - Product detail page
router.get("/products/:id", async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).render("404", {
                message: "The product ID is invalid."
            });
        }

        const product = await Product.findById(req.params.id).lean();
        if (!product) {
            return res.status(404).render("404", {
                message: "Product not found."
            });
        }

        res.render("product", {
            product,
            maxQty: MAX_QTY,
            freeShippingThreshold: FREE_SHIPPING_THRESHOLD
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
