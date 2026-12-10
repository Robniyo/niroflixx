"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var services_1 = require("../controllers/services");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
// Public
router.get('/', services_1.servicesController.getAll);
router.get('/payment-settings', services_1.servicesController.getPaymentSettings);
router.get('/id/:id', services_1.servicesController.getById);
router.get('/:slug', services_1.servicesController.getBySlug);
router.post('/request', services_1.servicesController.requestService);
// Authenticated users
router.post('/payment-proof', services_1.servicesController.uploadPaymentProof);
// Admin
router.post('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER'), services_1.servicesController.create);
router.put('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER'), services_1.servicesController.update);
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), services_1.servicesController.delete);
router.put('/payment-status/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), services_1.servicesController.updatePaymentStatus);
// Public payment page (no auth required)
router.get('/payment/:link', services_1.servicesController.getPaymentPage);
// Admin generates payment link
router.post('/generate-payment-link/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), services_1.servicesController.generatePaymentLink);
router.get('/my-requests', auth_1.authenticate, services_1.servicesController.getMyRequests);
router.patch('/payment-status/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), services_1.servicesController.updatePaymentStatus);
exports.default = router;
