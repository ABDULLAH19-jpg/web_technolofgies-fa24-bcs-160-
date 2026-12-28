// Centralized Express error-handling middleware (4 parameters).
function errorHandler(err, req, res, next) {
    console.error("Error:", err.message);

    // Malformed JSON request body
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON payload." });
    }

    // Invalid MongoDB ObjectId (e.g. GET /api/products/not-an-id)
    if (err.name === "CastError") {
        return res.status(400).json({ error: "Invalid ID format." });
    }

    // Mongoose schema validation error
    if (err.name === "ValidationError") {
        const message = Object.values(err.errors)
            .map((e) => e.message)
            .join(" ");
        return res.status(400).json({ error: message });
    }

    // MongoDB duplicate unique key error (e.g. duplicate email)
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0] || "field";
        return res.status(409).json({
            error: `That ${field} is already registered.`
        });
    }

    return res.status(err.statusCode || 500).json({
        error: err.statusCode ? err.message : "Internal server error."
    });
}

module.exports = errorHandler;
