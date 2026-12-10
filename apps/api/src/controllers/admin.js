"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminController = void 0;
var prisma_1 = require("../models/prisma");
var email_1 = require("../services/email");
exports.adminController = {
    getUsers: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var requesterId, requester, where, users, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    requesterId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { id: requesterId }, select: { role: true } })];
                case 1:
                    requester = _a.sent();
                    where = {};
                    // Super Admins are hidden unless the requester is a Super Admin themselves
                    if ((requester === null || requester === void 0 ? void 0 : requester.role) !== 'SUPER_ADMIN') {
                        where.role = { not: 'SUPER_ADMIN' };
                    }
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({
                            where: where,
                            select: { id: true, firstName: true, lastName: true, email: true, phone: true, role: true, status: true, createdAt: true },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 2:
                    users = _a.sent();
                    res.json({ status: 'success', data: users });
                    return [3 /*break*/, 4];
                case 3:
                    error_1 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch users', code: 500 });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    getEnrollments: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var enrollments, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.enrollment.findMany({
                            include: {
                                user: { select: { firstName: true, lastName: true, email: true } },
                                course: { select: { title: true, price: true } },
                            },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    enrollments = _a.sent();
                    res.json({ status: 'success', data: enrollments });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    updateEnrollmentPayment: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, paymentStatus, adminNotes, enrollment, shouldIncrement, updated, error_3;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 5, , 6]);
                    _a = req.body, paymentStatus = _a.paymentStatus, adminNotes = _a.adminNotes;
                    return [4 /*yield*/, prisma_1.prisma.enrollment.findUnique({ where: { id: req.params.id } })];
                case 1:
                    enrollment = _b.sent();
                    if (!enrollment)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    // Prevent setting PAID if remainingBalance > 0
                    if (paymentStatus === 'PAID' && enrollment.remainingBalance > 0) {
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Cannot mark as PAID while remaining balance exists', code: 400 })];
                    }
                    shouldIncrement = enrollment.paymentStatus === 'PENDING_VERIFICATION' && ['PAID', 'PARTIALLY_PAID'].includes(paymentStatus);
                    return [4 /*yield*/, prisma_1.prisma.enrollment.update({
                            where: { id: req.params.id },
                            data: { paymentStatus: paymentStatus, notes: adminNotes },
                        })];
                case 2:
                    updated = _b.sent();
                    if (!(shouldIncrement && updated.courseId)) return [3 /*break*/, 4];
                    return [4 /*yield*/, prisma_1.prisma.course.update({
                            where: { id: updated.courseId },
                            data: { enrollmentCount: { increment: 1 } },
                        })];
                case 3:
                    _b.sent();
                    _b.label = 4;
                case 4:
                    res.json({ status: 'success', data: updated });
                    return [3 /*break*/, 6];
                case 5:
                    error_3 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
    updateUserRole: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var id, role, allowedRoles, targetUser, user, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    id = req.params.id;
                    role = req.body.role;
                    allowedRoles = ['USER', 'CANDIDATE', 'INSTRUCTOR', 'CONTENT_MANAGER', 'ADMIN'];
                    if (!allowedRoles.includes(role))
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Invalid role', code: 400 })];
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { id: id } })];
                case 1:
                    targetUser = _a.sent();
                    if ((targetUser === null || targetUser === void 0 ? void 0 : targetUser.role) === 'SUPER_ADMIN')
                        return [2 /*return*/, res.status(403).json({ status: 'error', message: 'Cannot modify Super Admin', code: 403 })];
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: id }, data: { role: role }, select: { id: true, firstName: true, lastName: true, email: true, role: true } })];
                case 2:
                    user = _a.sent();
                    res.json({ status: 'success', message: "Role updated to ".concat(role), data: user });
                    return [3 /*break*/, 4];
                case 3:
                    error_4 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to update role', code: 500 });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    sendPaymentReminders: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var enrollments, sent, _i, enrollments_1, e, err_1, error_5;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 8, , 9]);
                    return [4 /*yield*/, prisma_1.prisma.enrollment.findMany({
                            where: {
                                remainingBalance: { gt: 0 },
                                paymentStatus: { not: 'PAID' },
                            },
                            include: {
                                user: { select: { email: true, firstName: true } },
                                course: { select: { title: true, price: true } },
                            },
                        })];
                case 1:
                    enrollments = _c.sent();
                    sent = 0;
                    _i = 0, enrollments_1 = enrollments;
                    _c.label = 2;
                case 2:
                    if (!(_i < enrollments_1.length)) return [3 /*break*/, 7];
                    e = enrollments_1[_i];
                    if (!((_a = e.user) === null || _a === void 0 ? void 0 : _a.email)) return [3 /*break*/, 6];
                    _c.label = 3;
                case 3:
                    _c.trys.push([3, 5, , 6]);
                    return [4 /*yield*/, email_1.emailService.sendPaymentReminder(e.user.email, e.user.firstName || 'Student', ((_b = e.course) === null || _b === void 0 ? void 0 : _b.title) || 'your course', e.amountPaid || 0, e.remainingBalance || 0, e.totalAmount || 0)];
                case 4:
                    _c.sent();
                    sent++;
                    return [3 /*break*/, 6];
                case 5:
                    err_1 = _c.sent();
                    console.error("Failed to send reminder to ".concat(e.user.email, ":"), err_1);
                    return [3 /*break*/, 6];
                case 6:
                    _i++;
                    return [3 /*break*/, 2];
                case 7:
                    res.json({ status: 'success', message: "Reminders sent to ".concat(sent, " students.") });
                    return [3 /*break*/, 9];
                case 8:
                    error_5 = _c.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 9];
                case 9: return [2 /*return*/];
            }
        });
    }); },
    sendProfileReminders: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var threeDaysAgo, candidates, sent, _i, candidates_1, c, err_2, error_6;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 9, , 10]);
                    threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
                    return [4 /*yield*/, prisma_1.prisma.candidate.findMany({
                            where: {
                                completionScore: { lt: 70 },
                                OR: [
                                    { lastProfileReminderAt: null },
                                    { lastProfileReminderAt: { lt: threeDaysAgo } },
                                ],
                            },
                            include: {
                                user: { select: { email: true, firstName: true } },
                            },
                        })];
                case 1:
                    candidates = _b.sent();
                    sent = 0;
                    _i = 0, candidates_1 = candidates;
                    _b.label = 2;
                case 2:
                    if (!(_i < candidates_1.length)) return [3 /*break*/, 8];
                    c = candidates_1[_i];
                    if (!((_a = c.user) === null || _a === void 0 ? void 0 : _a.email)) return [3 /*break*/, 7];
                    _b.label = 3;
                case 3:
                    _b.trys.push([3, 6, , 7]);
                    return [4 /*yield*/, email_1.emailService.sendProfileReminder(c.user.email, c.user.firstName || 'Student', c.completionScore || 0)];
                case 4:
                    _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.candidate.update({
                            where: { id: c.id },
                            data: { lastProfileReminderAt: new Date() },
                        })];
                case 5:
                    _b.sent();
                    sent++;
                    return [3 /*break*/, 7];
                case 6:
                    err_2 = _b.sent();
                    console.error("Failed to send profile reminder to ".concat(c.user.email, ":"), err_2);
                    return [3 /*break*/, 7];
                case 7:
                    _i++;
                    return [3 /*break*/, 2];
                case 8:
                    res.json({ status: 'success', message: "Reminders sent to ".concat(sent, " candidates."), sent: sent });
                    return [3 /*break*/, 10];
                case 9:
                    error_6 = _b.sent();
                    console.error('SEND PROFILE REMINDERS ERROR:', error_6);
                    res.status(500).json({ status: 'error', message: 'Failed to send reminders', code: 500 });
                    return [3 /*break*/, 10];
                case 10: return [2 /*return*/];
            }
        });
    }); },
    updateUserStatus: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var id, status_1, allowedStatuses, targetUser, user, error_7;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    id = req.params.id;
                    status_1 = req.body.status;
                    allowedStatuses = ['ACTIVE', 'SUSPENDED'];
                    if (!allowedStatuses.includes(status_1))
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Invalid status', code: 400 })];
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { id: id } })];
                case 1:
                    targetUser = _a.sent();
                    if ((targetUser === null || targetUser === void 0 ? void 0 : targetUser.role) === 'SUPER_ADMIN')
                        return [2 /*return*/, res.status(403).json({ status: 'error', message: 'Cannot modify Super Admin', code: 403 })];
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: id }, data: { status: status_1 }, select: { id: true, firstName: true, lastName: true, email: true, status: true } })];
                case 2:
                    user = _a.sent();
                    res.json({ status: 'success', message: "Status updated to ".concat(status_1), data: user });
                    return [3 /*break*/, 4];
                case 3:
                    error_7 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to update status', code: 500 });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    deleteUser: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, targetUser, error_8;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 23, , 24]);
                    userId = req.params.id;
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { id: userId } })];
                case 1:
                    targetUser = _a.sent();
                    if ((targetUser === null || targetUser === void 0 ? void 0 : targetUser.role) === 'SUPER_ADMIN')
                        return [2 /*return*/, res.status(403).json({ status: 'error', message: 'Cannot delete Super Admin', code: 403 })];
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"attendance\" WHERE \"userId\" = $1", userId)];
                case 2:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"applications\" WHERE \"userId\" = $1", userId)];
                case 3:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"bookmarks\" WHERE \"userId\" = $1", userId)];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"downloads\" WHERE \"userId\" = $1", userId)];
                case 5:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"enrollments\" WHERE \"userId\" = $1", userId)];
                case 6:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"notifications\" WHERE \"userId\" = $1", userId)];
                case 7:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"reviews\" WHERE \"userId\" = $1", userId)];
                case 8:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"sessions\" WHERE \"userId\" = $1", userId)];
                case 9:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"messages\" WHERE \"senderId\" = $1 OR \"receiverId\" = $1", userId)];
                case 10:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"service_requests\" WHERE \"userId\" = $1", userId)];
                case 11:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"support_tickets\" WHERE \"userId\" = $1", userId)];
                case 12:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"audit_logs\" WHERE \"userId\" = $1", userId)];
                case 13:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"candidate_documents\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)", userId)];
                case 14:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"candidate_skills\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)", userId)];
                case 15:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"candidate_certificates\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)", userId)];
                case 16:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"education\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)", userId)];
                case 17:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"experiences\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)", userId)];
                case 18:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"candidates\" WHERE \"userId\" = $1", userId)];
                case 19:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"profiles\" WHERE \"userId\" = $1", userId)];
                case 20:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"trainers\" WHERE \"userId\" = $1", userId)];
                case 21:
                    _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.$executeRawUnsafe("DELETE FROM \"users\" WHERE \"id\" = $1", userId)];
                case 22:
                    _a.sent();
                    res.json({ status: 'success', message: 'User and all data deleted' });
                    return [3 /*break*/, 24];
                case 23:
                    error_8 = _a.sent();
                    res.status(500).json({ status: 'error', message: (error_8 === null || error_8 === void 0 ? void 0 : error_8.message) || 'Failed', code: 500 });
                    return [3 /*break*/, 24];
                case 24: return [2 /*return*/];
            }
        });
    }); },
    getSubscribers: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var subscribers, error_9;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' } })];
                case 1:
                    subscribers = _a.sent();
                    res.json({ status: 'success', data: { subscribers: subscribers } });
                    return [3 /*break*/, 3];
                case 2:
                    error_9 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch data', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    createUser: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, firstName, lastName, email, phone, role, password, existing, bcrypt, hashedPassword, user, error_10;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 4, , 5]);
                    _a = req.body, firstName = _a.firstName, lastName = _a.lastName, email = _a.email, phone = _a.phone, role = _a.role, password = _a.password;
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { email: email } })];
                case 1:
                    existing = _b.sent();
                    if (existing)
                        return [2 /*return*/, res.status(409).json({ status: 'error', message: 'Email already exists', code: 409 })];
                    bcrypt = require('bcryptjs');
                    return [4 /*yield*/, bcrypt.hash(password || 'niroflixx2026', 12)];
                case 2:
                    hashedPassword = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.create({
                            data: { firstName: firstName, lastName: lastName, email: email, phone: phone, role: role || 'ADMIN', username: email.split('@')[0], password: hashedPassword, status: 'ACTIVE', emailVerified: true, profile: { create: {} } },
                            select: { id: true, firstName: true, lastName: true, email: true, phone: true, role: true, status: true, createdAt: true },
                        })];
                case 3:
                    user = _b.sent();
                    res.status(201).json({ status: 'success', message: 'User created', data: user });
                    return [3 /*break*/, 5];
                case 4:
                    error_10 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to create user', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
    updateSetting: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, key, value, group, setting, error_11;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    _a = req.body, key = _a.key, value = _a.value, group = _a.group;
                    return [4 /*yield*/, prisma_1.prisma.setting.upsert({ where: { key: key }, update: { value: value, group: group || 'general' }, create: { key: key, value: value, group: group || 'general' } })];
                case 1:
                    setting = _b.sent();
                    res.json({ status: 'success', data: setting });
                    return [3 /*break*/, 3];
                case 2:
                    error_11 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    promoteSelf: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var error_12;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { email: 'info@fscholars.online' }, data: { role: 'SUPER_ADMIN' } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Promoted to Super Admin' });
                    return [3 /*break*/, 3];
                case 2:
                    error_12 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getMaintenance: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var setting, error_13;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: 'maintenance_mode' } })];
                case 1:
                    setting = _a.sent();
                    res.json({ status: 'success', data: { enabled: (setting === null || setting === void 0 ? void 0 : setting.value) === 'true' } });
                    return [3 /*break*/, 3];
                case 2:
                    error_13 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    toggleMaintenance: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var enabled, error_14;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    enabled = req.body.enabled;
                    return [4 /*yield*/, prisma_1.prisma.setting.upsert({ where: { key: 'maintenance_mode' }, update: { value: enabled ? 'true' : 'false', group: 'general' }, create: { key: 'maintenance_mode', value: enabled ? 'true' : 'false', group: 'general' } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', data: { enabled: enabled } });
                    return [3 /*break*/, 3];
                case 2:
                    error_14 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    deleteSubscriber: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var error_15;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.newsletterSubscriber.delete({ where: { id: req.params.id } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Deleted' });
                    return [3 /*break*/, 3];
                case 2:
                    error_15 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    deleteMessage: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var error_16;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.delete({ where: { id: req.params.id } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Deleted' });
                    return [3 /*break*/, 3];
                case 2:
                    error_16 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getSetting: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var key, setting, error_17;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    key = req.params.key;
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: key } })];
                case 1:
                    setting = _a.sent();
                    if (!setting)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    res.json({ status: 'success', data: setting });
                    return [3 /*break*/, 3];
                case 2:
                    error_17 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getServiceRequests: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var requests, error_18;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.findMany({
                            include: {
                                service: { select: { title: true } },
                                user: { select: { firstName: true, lastName: true, email: true } },
                            },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    requests = _a.sent();
                    res.json({ status: 'success', data: requests });
                    return [3 /*break*/, 3];
                case 2:
                    error_18 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch service requests', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    exportData: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, error_19;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 14, , 15]);
                    _a = {};
                    return [4 /*yield*/, prisma_1.prisma.user.findMany()];
                case 1:
                    _a.users = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.course.findMany()];
                case 2:
                    _a.courses = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.opportunity.findMany()];
                case 3:
                    _a.opportunities = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.service.findMany()];
                case 4:
                    _a.services = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.resource.findMany()];
                case 5:
                    _a.resources = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.news.findMany()];
                case 6:
                    _a.news = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.candidate.findMany()];
                case 7:
                    _a.candidates = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.application.findMany()];
                case 8:
                    _a.applications = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.testimonial.findMany()];
                case 9:
                    _a.testimonials = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.partner.findMany()];
                case 10:
                    _a.partners = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.setting.findMany()];
                case 11:
                    _a.settings = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.newsletterSubscriber.findMany()];
                case 12:
                    _a.subscribers = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.findMany()];
                case 13:
                    data = (_a.messages = _b.sent(),
                        _a);
                    res.json({ status: 'success', data: data });
                    return [3 /*break*/, 15];
                case 14:
                    error_19 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Export failed', code: 500 });
                    return [3 /*break*/, 15];
                case 15: return [2 /*return*/];
            }
        });
    }); },
};
