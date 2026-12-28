const jwt = require("jsonwebtoken");

// Custom JWT authentication middleware.
// Accepts standard "Authorization: Bearer <token>" (and "x-auth-token" as fallback).
function authMiddleware(req, res, next) {
    const authHeader = req.header("Authorization") || "";
    let token = null;

    if (authHeader.startsWith("Bearer ")) {
        token = authHeader.slice(7).trim();
    } else if (req.header("x-auth-token")) {
        token = req.header("x-auth-token").trim();
    }

    if (!token) {
        return res.status(401).json({
            error: "Authentication required. Please log in to continue."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = {
            id: decoded.id,
            role: decoded.role
        };
        next();
    } catch (err) {
        return res.status(401).json({
            error: "Invalid or expired token. Please log in again."
        });
    }
}

module.exports = authMiddleware;
