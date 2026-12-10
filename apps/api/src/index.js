"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var cors_1 = require("cors");
var helmet_1 = require("helmet");
var cookie_parser_1 = require("cookie-parser");
var config_1 = require("./config");
var auth_1 = require("./routes/auth");
var courses_1 = require("./routes/courses");
var opportunities_1 = require("./routes/opportunities");
var news_1 = require("./routes/news");
var services_1 = require("./routes/services");
var resources_1 = require("./routes/resources");
var subscribers_1 = require("./routes/subscribers");
var admin_1 = require("./routes/admin");
var categories_1 = require("./routes/categories");
var uploads_1 = require("./routes/uploads");
var classes_1 = require("./routes/classes");
var testimonials_1 = require("./routes/testimonials");
var partners_1 = require("./routes/partners");
var path_1 = require("path");
var trainers_1 = require("./routes/trainers");
var candidates_1 = require("./routes/candidates");
var sessions_1 = require("./routes/sessions");
var applications_1 = require("./routes/applications");
var attendance_1 = require("./routes/attendance");
var advertisements_1 = require("./routes/advertisements");
var enrollments_1 = require("./routes/enrollments");
var reports_1 = require("./routes/reports");
var stats_1 = require("./routes/stats");
var contact_1 = require("./routes/contact");
var notifications_1 = require("./routes/notifications");
var payments_1 = require("./routes/payments");
var sitemap_1 = require("./controllers/sitemap");
var app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: [
        'https://fscholars.online',
        'https://www.fscholars.online',
        'https://niroflixx.vercel.app',
        'http://localhost:5173'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
}));
app.use((0, cookie_parser_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.use('/uploads', express_1.default.static(path_1.default.join(process.cwd(), 'storage', 'uploads')));
// Root route
app.get('/', function (_req, res) {
    res.json({ status: 'success', message: 'Future Scholars API is running' });
});
app.get('/api/v1/health', function (_req, res) {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// --- KEEP ALIVE MECHANISM ---
// This pings the server every 14 minutes so Render doesn't go to sleep
var RENDER_EXTERNAL_URL = process.env.RENDER_EXTERNAL_URL;
if (RENDER_EXTERNAL_URL) {
    setInterval(function () {
        fetch("".concat(RENDER_EXTERNAL_URL, "/api/v1/health"))
            .then(function () { return console.log('Keep-alive ping successful'); })
            .catch(function (err) { return console.error('Keep-alive ping failed:', err.message); });
    }, 14 * 60 * 1000); // 14 minutes
}
app.use('/api/v1/auth', auth_1.default);
app.use('/api/v1/courses', courses_1.default);
app.use('/api/v1/opportunities', opportunities_1.default);
app.use('/api/v1/news', news_1.default);
app.use('/api/v1/services', services_1.default);
app.use('/api/v1/resources', resources_1.default);
app.use('/api/v1/subscribers', subscribers_1.default);
app.use('/api/v1/admin', admin_1.default);
app.use('/api/v1/categories', categories_1.default);
app.use('/api/v1/uploads', uploads_1.default);
app.use('/api/v1/classes', classes_1.default);
app.use('/api/v1/testimonials', testimonials_1.default);
app.use('/api/v1/partners', partners_1.default);
app.use('/api/v1/trainers', trainers_1.default);
app.use('/api/v1/candidates', candidates_1.default);
app.use('/api/v1/sessions', sessions_1.default);
app.use('/api/v1/applications', applications_1.default);
app.use('/api/v1/attendance', attendance_1.default);
app.use('/api/v1/advertisements', advertisements_1.default);
app.use('/api/v1/enrollments', enrollments_1.default);
app.use('/api/v1/reports', reports_1.default);
app.use('/api/v1/stats', stats_1.default);
app.use('/api/v1/contact', contact_1.default);
app.use('/api/v1/notifications', notifications_1.default);
app.use('/api/v1/payments', payments_1.default);
app.get('/sitemap.xml', sitemap_1.sitemapController.get);
app.use(function (err, _req, res, _next) {
    console.error(err);
    res.status(err.status || 500).json({ status: 'error', message: err.message || 'Internal Server Error', code: err.status || 500 });
});
app.listen(config_1.config.port, function () {
    console.log('Niroflixx API running on port ' + config_1.config.port);
});
exports.default = app;
