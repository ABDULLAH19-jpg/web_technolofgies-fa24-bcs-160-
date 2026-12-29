const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Product = require("../models/Product");

// Roll No. FA24-BCS-160 constants
const N = 60;
const MAX_QTY = (N % 5) + 3; // Q = 3
const FREE_SHIPPING_THRESHOLD = N * 100; // T = 6000
const STANDARD_SHIPPING_FEE = 200;

function getSessionCart(req) {
    if (!Array.isArray(req.session.cart)) {
        req.session.cart = [];
    }
    return req.session.cart;
}

// GET /cart - Load cart products with ONE $in query and compute totals server-side
router.get("/", async (req, res, next) => {
    try {
        const rawCart = getSessionCart(req);

        if (rawCart.length === 0) {
            return res.render("cart", {
                cartItems: [],
                subtotal: 0,
                shipping: 0,
                total: 0,
                amountForFreeShipping: FREE_SHIPPING_THRESHOLD,
                maxQty: MAX_QTY
            });
        }

        const ids = rawCart
            .map((item) => item.productId)
            .filter((id) => mongoose.Types.ObjectId.isValid(id));

        // Single $in query for all items currently in session cart
        const dbProducts = await Product.find({ _id: { $in: ids } }).lean();
        const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

        // Prune deleted products safely without crashing
        const validCart = rawCart.filter((item) => productMap.has(String(item.productId)));
        if (validCart.length !== rawCart.length) {
            const removedCount = rawCart.length - validCart.length;
            req.session.cart = validCart;
            req.flash(
                "error",
                `${removedCount} item${removedCount === 1 ? "" : "s"} in your cart ${removedCount === 1 ? "is" : "are"} no longer available and ${removedCount === 1 ? "was" : "were"} removed.`
            );
            res.locals.flash.error = [...(res.locals.flash.error || []), req.flash("error")[0] || ""].filter(Boolean);
        }

        // Update cartCount badge immediately if any items were pruned
        res.locals.cartCount = validCart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

        const cartItems = validCart.map((item) => {
            const product = productMap.get(String(item.productId));
            const quantity = Number(item.quantity);
            return {
                product,
                quantity,
                lineTotal: product.price * quantity
            };
        });

        const subtotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
        const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
        const total = subtotal + shipping;
        const amountForFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);

        res.render("cart", {
            cartItems,
            subtotal,
            shipping,
            total,
            amountForFreeShipping,
            maxQty: MAX_QTY
        });
    } catch (err) {
        next(err);
    }
});

// POST /cart/add/:id - Add product to session cart (PRG redirect)
router.post("/add/:id", async (req, res, next) => {
    try {
        const productId = req.params.id;
        const redirectTo = req.get("Referrer") || "/";

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            req.flash("error", "Invalid product ID.");
            return res.redirect(redirectTo);
        }

        const product = await Product.findById(productId).lean();
        if (!product) {
            req.flash("error", "Product not found.");
            return res.redirect("/");
        }

        if (product.stock <= 0) {
            req.flash("error", `${product.name} is currently out of stock.`);
            return res.redirect(redirectTo);
        }

        const requestedQty = parseInt(req.body.quantity, 10) || 1;
        if (requestedQty < 1) {
            req.flash("error", "Quantity must be at least 1.");
            return res.redirect(redirectTo);
        }

        const limit = Math.min(MAX_QTY, product.stock);
        const cart = getSessionCart(req);
        const existing = cart.find((item) => String(item.productId) === productId);
        const newQty = (existing ? existing.quantity : 0) + requestedQty;

        if (newQty > limit) {
            req.flash(
                "error",
                `Maximum quantity allowed for ${product.name} is ${limit}.`
            );
            return res.redirect(redirectTo);
        }

        if (existing) {
            existing.quantity = newQty;
        } else {
            cart.push({ productId, quantity: requestedQty });
        }

        req.flash("success", `${product.name} added to cart`);
        res.redirect(redirectTo);
    } catch (err) {
        next(err);
    }
});

// POST /cart/update/:id - Update item quantity (<= 0 removes)
router.post("/update/:id", async (req, res, next) => {
    try {
        const productId = req.params.id;
        const rawQty = parseInt(req.body.quantity, 10);
        const cart = getSessionCart(req);
        const idx = cart.findIndex((item) => String(item.productId) === productId);

        if (idx === -1) {
            req.flash("error", "Item not found in cart.");
            return res.redirect("/cart");
        }

        if (!Number.isFinite(rawQty) || rawQty <= 0) {
            req.session.cart = cart.filter((item) => String(item.productId) !== productId);
            req.flash("success", "Item removed from cart.");
            return res.redirect("/cart");
        }

        const product = mongoose.Types.ObjectId.isValid(productId)
            ? await Product.findById(productId).lean()
            : null;

        if (!product) {
            req.session.cart = cart.filter((item) => String(item.productId) !== productId);
            req.flash("error", "Product no longer exists and was removed from your cart.");
            return res.redirect("/cart");
        }

        if (product.stock <= 0) {
            req.session.cart = cart.filter((item) => String(item.productId) !== productId);
            req.flash("error", `${product.name} is out of stock and was removed from your cart.`);
            return res.redirect("/cart");
        }

        const limit = Math.min(MAX_QTY, product.stock);
        if (rawQty > limit) {
            cart[idx].quantity = limit;
            req.flash("error", `Maximum quantity allowed for ${product.name} is ${limit}.`);
            return res.redirect("/cart");
        }

        cart[idx].quantity = rawQty;
        req.flash("success", `Updated quantity for ${product.name}.`);
        res.redirect("/cart");
    } catch (err) {
        next(err);
    }
});

// POST /cart/remove/:id - Remove a single product from cart
router.post("/remove/:id", (req, res) => {
    const productId = req.params.id;
    const cart = getSessionCart(req);
    req.session.cart = cart.filter((item) => String(item.productId) !== productId);
    req.flash("success", "Item removed from cart.");
    res.redirect("/cart");
});

// POST /cart/clear - Clear the entire cart
router.post("/clear", (req, res) => {
    req.session.cart = [];
    req.flash("success", "Cart cleared.");
    res.redirect("/cart");
});

module.exports = router;
