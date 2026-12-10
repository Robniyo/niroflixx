"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var resources_1 = require("../controllers/resources");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
// Public
router.get('/', resources_1.resourcesController.getAll);
router.get('/requests', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), resources_1.resourcesController.getAllRequests); // <--- IBANZE
router.get('/:id/preview', resources_1.resourcesController.previewFile);
router.get('/:id/download', resources_1.resourcesController.downloadFile);
// Auth
router.post('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER'), resources_1.resourcesController.create);
router.put('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER'), resources_1.resourcesController.update);
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), resources_1.resourcesController.delete);
// Public single
router.get('/:id', resources_1.resourcesController.getById);
// NEW: Resource Request (Payment)
router.post('/request', resources_1.resourcesController.requestPayment);
exports.default = router;
