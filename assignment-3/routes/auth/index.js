const express = require("express");
const router = express.Router();

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const NAME_REGEX = /^[A-Za-z][A-Za-z\s'.-]{2,59}$/;
const MIN_PASSWORD_LENGTH = 8;

// GET /auth/login
router.get("/login", (req, res) => {
    res.render("auth/login", {
        title: "Fashion Store | Login",
        activePage: "login",
        scripts: ["/js/auth.js"],
        formData: { email: "" },
        error: null,
        notice: null
    });
});

// POST /auth/login (validates input; database + session auth will be wired next)
router.post("/login", (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!EMAIL_REGEX.test(email)) {
        return res.status(400).render("auth/login", {
            title: "Fashion Store | Login",
            activePage: "login",
            scripts: ["/js/auth.js"],
            formData: { email },
            error: "Please enter a valid email address.",
            notice: null
        });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).render("auth/login", {
            title: "Fashion Store | Login",
            activePage: "login",
            scripts: ["/js/auth.js"],
            formData: { email },
            error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
            notice: null
        });
    }

    // Placeholder until MongoDB, User model, bcryptjs, and express-session are added
    res.render("auth/login", {
        title: "Fashion Store | Login",
        activePage: "login",
        scripts: ["/js/auth.js"],
        formData: { email },
        error: null,
        notice: "Login form received and validated. Authentication backend (MongoDB + User model + bcryptjs + sessions) is ready to be connected next."
    });
});

// GET /auth/register
router.get("/register", (req, res) => {
    res.render("auth/register", {
        title: "Fashion Store | Register",
        activePage: "login",
        scripts: ["/js/auth.js"],
        formData: { name: "", email: "" },
        error: null,
        notice: null
    });
});

// POST /auth/register (validates input; database save will be wired next)
router.post("/register", (req, res) => {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const confirmPassword = req.body.confirmPassword || "";

    let error = null;
    if (!NAME_REGEX.test(name)) {
        error = "Enter a valid full name (at least 3 letters, no numbers).";
    } else if (!EMAIL_REGEX.test(email)) {
        error = "Please enter a valid email address.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
        error = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
    } else if (password !== confirmPassword) {
        error = "Passwords do not match.";
    }

    if (error) {
        return res.status(400).render("auth/register", {
            title: "Fashion Store | Register",
            activePage: "login",
            scripts: ["/js/auth.js"],
            formData: { name, email },
            error,
            notice: null
        });
    }

    res.render("auth/register", {
        title: "Fashion Store | Register",
        activePage: "login",
        scripts: ["/js/auth.js"],
        formData: { name, email },
        error: null,
        notice: "Registration form received and validated. Saving users to MongoDB with bcryptjs is ready to be connected next."
    });
});

// GET /auth/logout (placeholder until express-session is added)
router.get("/logout", (req, res) => {
    if (req.session) {
        return req.session.destroy(() => res.redirect("/"));
    }
    res.redirect("/");
});

module.exports = router;
