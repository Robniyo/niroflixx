"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var reports_1 = require("../controllers/reports");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
router.get('/class/:classId', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR'), reports_1.reportsController.getClassAttendance);
router.get('/all', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), reports_1.reportsController.getAllAttendance);
exports.default = router;
