"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var admin_1 = require("../controllers/admin");
var adminUsers_1 = require("../controllers/adminUsers");
var adminMessages_1 = require("../controllers/adminMessages");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
// ---- Users and roles (rules are enforced inside adminUsersController) ----
router.get('/users', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminUsers_1.adminUsersController.list);
router.post('/users', auth_1.authenticate, (0, auth_1.authorize)('SUPER_ADMIN'), adminUsers_1.adminUsersController.create);
router.patch('/users/:id/role', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminUsers_1.adminUsersController.updateRole);
router.patch('/users/:id/status', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminUsers_1.adminUsersController.updateStatus);
router.delete('/users/:id/permanent', auth_1.authenticate, (0, auth_1.authorize)('SUPER_ADMIN'), adminUsers_1.adminUsersController.deletePermanently);
router.delete('/users/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminUsers_1.adminUsersController.remove);
// ---- Everything else is unchanged ----
router.get('/subscribers', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), admin_1.adminController.getSubscribers);
router.put('/settings', auth_1.authenticate, (0, auth_1.authorize)('SUPER_ADMIN'), admin_1.adminController.updateSetting);
router.get('/maintenance', admin_1.adminController.getMaintenance);
router.put('/maintenance', auth_1.authenticate, (0, auth_1.authorize)('SUPER_ADMIN', 'ADMIN'), admin_1.adminController.toggleMaintenance);
router.delete('/subscribers/:id', auth_1.authenticate, (0, auth_1.authorize)('SUPER_ADMIN', 'ADMIN'), admin_1.adminController.deleteSubscriber);
// ---- Contact messages (Admins and Super Admin only: they contain personal details) ----
router.get('/messages', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminMessages_1.adminMessagesController.list);
router.get('/messages/unread-count', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminMessages_1.adminMessagesController.unreadCount);
router.patch('/messages/read-all', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminMessages_1.adminMessagesController.markAllRead);
router.patch('/messages/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminMessages_1.adminMessagesController.update);
router.delete('/messages/:id', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), adminMessages_1.adminMessagesController.remove);
router.get('/export', auth_1.authenticate, (0, auth_1.authorize)('SUPER_ADMIN'), admin_1.adminController.exportData);
router.get('/service-requests', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), admin_1.adminController.getServiceRequests);
router.get('/settings/:key', admin_1.adminController.getSetting);
router.get('/enrollments', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), admin_1.adminController.getEnrollments);
router.patch('/enrollments/:id/payment', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), admin_1.adminController.updateEnrollmentPayment);
router.post('/send-reminders', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), admin_1.adminController.sendPaymentReminders);
router.post('/send-profile-reminders', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), admin_1.adminController.sendProfileReminders);
exports.default = router;
