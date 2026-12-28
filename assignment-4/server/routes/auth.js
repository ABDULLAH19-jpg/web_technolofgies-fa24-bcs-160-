const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middlewares/auth");

const NAME_REGEX = /^[A-Za-z][A-Za-z\s'.-]{2,59}$/;
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

function createToken(user) {
    return jwt.sign(
        { id: user._id.toString(), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
}

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
    };
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
    try {
        const name = (req.body.name || "").trim();
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!NAME_REGEX.test(name)) {
            return res.status(400).json({
                error: "Enter a valid full name (at least 3 letters, no numbers)."
            });
        }
        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({
                error: "Please enter a valid email address."
            });
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
            return res.status(400).json({
                error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
            });
        }

        const existing = await User.findOne({ email }).lean();
        if (existing) {
            return res.status(409).json({
                error: "That email is already registered."
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Role is always "user" here so nobody can self-register as admin
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "user"
        });

        const token = createToken(user);
        res.status(201).json({
            token,
            user: publicUser(user)
        });
    } catch (err) {
        next(err);
    }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!EMAIL_REGEX.test(email) || !password) {
            return res.status(400).json({
                error: "Valid email and password are required."
            });
        }

        // Explicitly select password because User schema sets select: false
        const user = await User.findOne({ email }).select("+password");
        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        const token = createToken(user);
        res.status(200).json({
            token,
            user: publicUser(user)
        });
    } catch (err) {
        next(err);
    }
});

// GET /api/auth/me (protected) - validates token & returns current user
router.get("/me", authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).lean();
        if (!user) {
            return res.status(404).json({ error: "User not found." });
        }
        res.status(200).json({ user: publicUser(user) });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
