const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// GET /api/products?category=<cat>&search=<text>&sort=<asc|desc>
// Returns all products from MongoDB (with optional filtering & sorting).
router.get("/", async (req, res, next) => {
    try {
        const filter = {};
        const allowedCategories = ["unstitched", "ready", "accessories"];

        if (req.query.category && allowedCategories.includes(req.query.category.toLowerCase())) {
            filter.category = req.query.category.toLowerCase();
        }

        if (req.query.search && req.query.search.trim()) {
            const escaped = req.query.search
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.$or = [
                { name: { $regex: escaped, $options: "i" } },
                { categoryLabel: { $regex: escaped, $options: "i" } }
            ];
        }

        let sortOption = { createdAt: 1 };
        if (req.query.sort === "asc") {
            sortOption = { price: 1 };
        } else if (req.query.sort === "desc") {
            sortOption = { price: -1 };
        }

        const products = await Product.find(filter).sort(sortOption).lean();
        res.status(200).json(products);
    } catch (err) {
        next(err);
    }
});

// GET /api/products/:id
// Returns a single product by MongoDB ObjectId.
router.get("/:id", async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).lean();

        if (!product) {
            return res.status(404).json({ error: "Product not found." });
        }

        res.status(200).json(product);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
