import { Router } from 'express';
import { adminController } from '../controllers/admin';
import { adminUsersController } from '../controllers/adminUsers';
import { adminMessagesController } from '../controllers/adminMessages';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

// ---- Users and roles (rules are enforced inside adminUsersController) ----
router.get('/users', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminUsersController.list);
router.post('/users', authenticate, authorize('SUPER_ADMIN'), adminUsersController.create);
router.patch('/users/:id/role', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminUsersController.updateRole);
router.patch('/users/:id/status', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminUsersController.updateStatus);
router.delete('/users/:id/permanent', authenticate, authorize('SUPER_ADMIN'), adminUsersController.deletePermanently);
router.delete('/users/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminUsersController.remove);

// ---- Everything else is unchanged ----
router.get('/subscribers', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminController.getSubscribers);
router.put('/settings', authenticate, authorize('SUPER_ADMIN'), adminController.updateSetting);
router.get('/maintenance', adminController.getMaintenance);
router.put('/maintenance', authenticate, authorize('SUPER_ADMIN', 'ADMIN'), adminController.toggleMaintenance);
router.delete('/subscribers/:id', authenticate, authorize('SUPER_ADMIN', 'ADMIN'), adminController.deleteSubscriber);
// ---- Contact messages (Admins and Super Admin only: they contain personal details) ----
router.get('/messages', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminMessagesController.list);
router.get('/messages/unread-count', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminMessagesController.unreadCount);
router.patch('/messages/read-all', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminMessagesController.markAllRead);
router.patch('/messages/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminMessagesController.update);
router.delete('/messages/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminMessagesController.remove);
router.get('/export', authenticate, authorize('SUPER_ADMIN'), adminController.exportData);
router.get('/service-requests', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminController.getServiceRequests);
router.get('/settings/:key', adminController.getSetting);
router.get('/enrollments', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminController.getEnrollments);
router.patch('/enrollments/:id/payment', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminController.updateEnrollmentPayment);
router.post('/send-reminders', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminController.sendPaymentReminders);
router.post('/send-profile-reminders', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), adminController.sendProfileReminders);

export default router;