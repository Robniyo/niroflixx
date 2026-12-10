"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var applications_1 = require("../controllers/applications");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
// Optional auth middleware – does not block unauthenticated users
var optionalAuth = function (req, _res, next) {
    var _a;
    var token = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.token;
    if (token) {
        try {
            var jwt = require('jsonwebtoken');
            var decoded = jwt.verify(token, process.env.JWT_SECRET || 'niroflixx-super-secret-key-2025');
            req.userId = decoded.userId;
        }
        catch (_b) { }
    }
    next();
};
router.get('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), applications_1.applicationsController.getAll);
router.post('/', optionalAuth, applications_1.applicationsController.create);
router.patch('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), applications_1.applicationsController.updateStatus);
exports.default = router;
