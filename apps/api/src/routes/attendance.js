"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var attendance_1 = require("../controllers/attendance");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
router.get('/class/:classId', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR'), attendance_1.attendanceController.getByClass);
router.post('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR'), attendance_1.attendanceController.mark);
exports.default = router;
