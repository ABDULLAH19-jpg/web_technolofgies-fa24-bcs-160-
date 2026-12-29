// Pre-route middleware: exposes cartCount and one-time flash messages to all EJS views.
function localsMiddleware(req, res, next) {
    const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
    res.locals.cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

    res.locals.flash = {
        success: req.flash("success"),
        error: req.flash("error")
    };

    next();
}

module.exports = localsMiddleware;
