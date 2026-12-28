// Auth guard middlewares (placeholder until express-session + User model are added).
module.exports = {
    ensureAuthenticated(req, res, next) {
        if (req.session && req.session.user) {
            return next();
        }
        res.redirect("/auth/login");
    },

    ensureAdmin(req, res, next) {
        if (req.session && req.session.user && req.session.user.role === "admin") {
            return next();
        }
        res.redirect("/auth/login");
    }
};
