// 4-argument error-handling middleware (must be registered last in app.js).
function errorHandler(err, req, res, next) {
    console.error("Server error:", err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render("500");
}

module.exports = errorHandler;
