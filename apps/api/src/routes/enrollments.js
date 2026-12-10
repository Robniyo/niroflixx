"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var enrollments_1 = require("../controllers/enrollments");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
router.post('/', auth_1.authenticate, enrollments_1.enrollmentsController.enroll);
router.get('/class/:classId', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR'), enrollments_1.enrollmentsController.getByClass);
exports.default = router;
