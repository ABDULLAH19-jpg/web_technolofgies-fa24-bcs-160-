const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middlewares/auth");

const FREE_SHIPPING_THRESHOLD = 5000;
const STANDARD_SHIPPING_FEE = 250;

const NAME_REGEX = /^[A-Za-z][A-Za-z\s'.-]{2,59}$/;
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const PHONE_REGEX = /^(?:\+92|0)3\d{2}[-\s]?\d{7}$|^\+[1-9]\d{9,14}$/;
const ADDRESS_REGEX = /^[A-Za-z0-9\s,./#'-]{10,200}$/;

// POST /api/orders (protected)
// Body: { items: [{ productId, quantity, size }], shippingInfo: { name, email, phone, address } }
// Product prices are always loaded from MongoDB, never trusted from the client.
router.post("/", authMiddleware, async (req, res, next) => {
    try {
        const { items, shippingInfo } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                error: "Your cart is empty. Add at least one item before placing an order."
            });
        }

        const name = (shippingInfo?.name || "").trim();
        const email = (shippingInfo?.email || "").trim().toLowerCase();
        const phone = (shippingInfo?.phone || "").trim();
        const address = (shippingInfo?.address || "").trim();

        if (!NAME_REGEX.test(name)) {
            return res.status(400).json({ error: "Enter a valid full name." });
        }
        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ error: "Enter a valid email address." });
        }
        if (!PHONE_REGEX.test(phone)) {
            return res.status(400).json({ error: "Enter a valid phone number." });
        }
        if (!ADDRESS_REGEX.test(address)) {
            return res.status(400).json({ error: "Enter a complete delivery address (at least 10 characters)." });
        }

        // Validate IDs & quantities first
        const productIds = [];
        for (const item of items) {
            if (!item.productId || !mongoose.Types.ObjectId.isValid(item.productId)) {
                return res.status(400).json({ error: "Invalid product ID in cart." });
            }
            const qty = parseInt(item.quantity, 10);
            if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
                return res.status(400).json({ error: "Quantity must be between 1 and 99." });
            }
            productIds.push(item.productId);
        }

        // Batch-fetch products in one query (avoids N+1 findById loop)
        const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
        const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

        let subtotal = 0;
        const orderItems = [];

        for (const item of items) {
            const product = productMap.get(String(item.productId));
            if (!product) {
                return res.status(400).json({
                    error: "One or more products in your cart no longer exist."
                });
            }

            const quantity = parseInt(item.quantity, 10);
            subtotal += product.price * quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.image,
                size: (item.size || "Standard").toString().slice(0, 40),
                quantity,
                price: product.price
            });
        }

        const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
        const total = subtotal + shippingFee;

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            subtotal,
            shippingFee,
            total,
            shippingInfo: { name, email, phone, address },
            status: "pending"
        });

        res.status(201).json(order);
    } catch (err) {
        next(err);
    }
});

// GET /api/orders (protected) - returns only the logged-in user's own orders
router.get("/", authMiddleware, async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json(orders);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
