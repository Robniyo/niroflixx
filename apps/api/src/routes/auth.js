"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var auth_1 = require("../controllers/auth");
var auth_2 = require("../middlewares/auth");
var router = (0, express_1.Router)();
router.post('/register', auth_1.authController.register);
router.post('/login', auth_1.authController.login);
router.post('/logout', auth_1.authController.logout);
router.get('/me', auth_2.authenticate, auth_1.authController.me);
router.put('/me', auth_2.authenticate, auth_1.authController.updateMe);
router.post('/forgot-password', auth_1.authController.forgotPassword);
router.post('/reset-password', auth_1.authController.resetPassword);
router.post('/google', auth_1.authController.googleLogin);
// UPDATED GOOGLE LOGIN ROUTE
router.get('/google', function (req, res) {
    // GARUKA kuri BACKEND (Render) kugira ngo ibone code
    var backendUrl = process.env.BACKEND_URL || 'https://niroflixx.onrender.com';
    var redirectUri = "".concat(backendUrl, "/api/v1/auth/google/callback");
    var url = "https://accounts.google.com/o/oauth2/v2/auth?client_id=".concat(process.env.GOOGLE_CLIENT_ID, "&redirect_uri=").concat(encodeURIComponent(redirectUri), "&response_type=code&scope=").concat(encodeURIComponent('email profile'));
    res.redirect(url);
});
router.get('/google/callback', auth_1.authController.googleCallback);
exports.default = router;
