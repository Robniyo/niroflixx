"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var courses_1 = require("../controllers/courses");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
router.get('/', courses_1.coursesController.getAll);
router.get('/:slug', courses_1.coursesController.getBySlug);
router.get('/byid/:id', courses_1.coursesController.getById);
router.post('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER'), courses_1.coursesController.create);
router.put('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER'), courses_1.coursesController.update);
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), courses_1.coursesController.delete);
// Enrollment & Payment
router.post('/enroll', auth_1.authenticate, courses_1.coursesController.enroll);
router.get('/my-enrollments', auth_1.authenticate, courses_1.coursesController.getMyEnrollments);
router.post('/pay', auth_1.authenticate, courses_1.coursesController.payEnrollment);
exports.default = router;
