// Global middleware: prepares variables shared by every EJS view (res.locals).
// Later, when express-session and MongoDB are added, flash messages, user,
// and database categories will be populated here (just like the instructor's app).
module.exports = (req, res, next) => {
    res.locals.user = null;
    res.locals.activePage = "";
    res.locals.scripts = [];
    res.locals.success_msg = [];
    res.locals.error_msg = [];
    next();
};
