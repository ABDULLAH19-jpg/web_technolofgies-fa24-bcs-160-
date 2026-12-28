const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");

const PRODUCTS_FILE = path.join(__dirname, "../../public/products.json");

async function readProducts() {
    const raw = await fs.promises.readFile(PRODUCTS_FILE, "utf8");
    return JSON.parse(raw);
}

// GET /api/products
router.get("/", async (req, res) => {
    try {
        const products = await readProducts();
        res.json(products);
    } catch (err) {
        console.error("Failed to read products.json:", err);
        res.status(500).json({ error: "Failed to load products" });
    }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const products = await readProducts();
        const product = products.find((item) => item.id === id);

        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json(product);
    } catch (err) {
        console.error("Failed to read products.json:", err);
        res.status(500).json({ error: "Failed to load product" });
    }
});

module.exports = router;
