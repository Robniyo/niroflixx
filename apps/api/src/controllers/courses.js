"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
exports.coursesController = void 0;
var prisma_1 = require("../models/prisma");
exports.coursesController = {
    getAll: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, _b, page, _c, limit, status_1, featured, categoryId, search, skip, where, _d, courses, total, error_1;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    _e.trys.push([0, 2, , 3]);
                    _a = req.query, _b = _a.page, page = _b === void 0 ? 1 : _b, _c = _a.limit, limit = _c === void 0 ? 12 : _c, status_1 = _a.status, featured = _a.featured, categoryId = _a.categoryId, search = _a.search;
                    skip = (Number(page) - 1) * Number(limit);
                    where = {};
                    if (status_1)
                        where.status = status_1;
                    if (featured)
                        where.featured = featured === 'true';
                    if (categoryId)
                        where.categoryId = categoryId;
                    if (search)
                        where.title = { contains: search };
                    return [4 /*yield*/, Promise.all([
                            prisma_1.prisma.course.findMany({ where: where, include: { category: true, tags: true }, skip: skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
                            prisma_1.prisma.course.count({ where: where }),
                        ])];
                case 1:
                    _d = _e.sent(), courses = _d[0], total = _d[1];
                    res.json({ status: 'success', data: courses, pagination: { page: Number(page), limit: Number(limit), total: total, totalPages: Math.ceil(total / Number(limit)) } });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _e.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch courses', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getById: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var course, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.course.findUnique({ where: { id: req.params.id }, include: { category: true, tags: true, lessons: { orderBy: { orderNumber: 'asc' } } } })];
                case 1:
                    course = _a.sent();
                    if (!course)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Course not found', code: 404 })];
                    res.json({ status: 'success', data: course });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch course', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getBySlug: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var course, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.course.findUnique({ where: { slug: req.params.slug }, include: { category: true, tags: true, lessons: { orderBy: { orderNumber: 'asc' } } } })];
                case 1:
                    course = _a.sent();
                    if (!course)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Course not found', code: 404 })];
                    res.json({ status: 'success', data: course });
                    return [3 /*break*/, 3];
                case 2:
                    error_3 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch course', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    create: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var slug_1, course, users, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 5, , 6]);
                    slug_1 = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    return [4 /*yield*/, prisma_1.prisma.course.create({ data: __assign(__assign({}, req.body), { slug: slug_1 }), include: { category: true } })];
                case 1:
                    course = _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({ select: { id: true } })];
                case 2:
                    users = _a.sent();
                    if (!(users.length > 0)) return [3 /*break*/, 4];
                    return [4 /*yield*/, prisma_1.prisma.notification.createMany({
                            data: users.map(function (u) { return ({
                                userId: u.id,
                                title: 'New Course Available!',
                                message: "".concat(req.body.title, " has been published. Check it out!"),
                                link: "/academy/".concat(slug_1),
                                type: 'COURSE',
                            }); }),
                        })];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    res.status(201).json({ status: 'success', message: 'Course created', data: course });
                    return [3 /*break*/, 6];
                case 5:
                    error_4 = _a.sent();
                    console.error('CREATE COURSE ERROR:', error_4);
                    res.status(500).json({ status: 'error', message: 'Failed to create course', code: 500 });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
    update: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var course, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.course.update({ where: { id: req.params.id }, data: req.body })];
                case 1:
                    course = _a.sent();
                    res.json({ status: 'success', message: 'Course updated', data: course });
                    return [3 /*break*/, 3];
                case 2:
                    error_5 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to update course', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    delete: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var error_6;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.course.update({ where: { id: req.params.id }, data: { status: 'ARCHIVED' } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Course archived' });
                    return [3 /*break*/, 3];
                case 2:
                    error_6 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to delete course', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    // Enrollment: requires payment proof for paid courses; status pending until admin approves
    enroll: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, _a, courseId, paymentPlan, amountPaid, proofUrl, course, existing, enrollment_1, totalAmount, paidNow, remaining, plan, enrollment, error_7;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 7, , 8]);
                    userId = req.userId;
                    _a = req.body, courseId = _a.courseId, paymentPlan = _a.paymentPlan, amountPaid = _a.amountPaid, proofUrl = _a.proofUrl;
                    return [4 /*yield*/, prisma_1.prisma.course.findUnique({ where: { id: courseId } })];
                case 1:
                    course = _b.sent();
                    if (!course)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Course not found', code: 404 })];
                    return [4 /*yield*/, prisma_1.prisma.enrollment.findUnique({
                            where: { courseId_userId: { courseId: courseId, userId: userId } },
                        })];
                case 2:
                    existing = _b.sent();
                    if (existing)
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Already enrolled', code: 400 })];
                    if (!(course.price === 0)) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.enrollment.create({
                            data: {
                                courseId: courseId,
                                userId: userId,
                                paymentPlan: 'FREE',
                                totalAmount: 0,
                                amountPaid: 0,
                                remainingBalance: 0,
                                paymentStatus: 'PAID',
                                status: 'active',
                            },
                        })];
                case 3:
                    enrollment_1 = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.course.update({ where: { id: courseId }, data: { enrollmentCount: { increment: 1 } } })];
                case 4:
                    _b.sent();
                    return [2 /*return*/, res.status(201).json({ status: 'success', data: enrollment_1 })];
                case 5:
                    totalAmount = course.price || 0;
                    paidNow = Number(amountPaid || 0);
                    remaining = totalAmount;
                    plan = paymentPlan || 'CUSTOM';
                    if (plan === 'FULL') {
                        paidNow = totalAmount;
                        remaining = 0;
                    }
                    else if (plan === 'HALF') {
                        paidNow = Math.round(totalAmount / 2);
                        remaining = totalAmount - paidNow;
                    }
                    else {
                        paidNow = Math.min(paidNow, totalAmount);
                        remaining = totalAmount - paidNow;
                    }
                    if (!proofUrl) {
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Payment proof required', code: 400 })];
                    }
                    if (paidNow <= 0) {
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Payment amount required', code: 400 })];
                    }
                    return [4 /*yield*/, prisma_1.prisma.enrollment.create({
                            data: {
                                courseId: courseId,
                                userId: userId,
                                paymentPlan: plan,
                                totalAmount: totalAmount,
                                amountPaid: paidNow,
                                remainingBalance: remaining,
                                paymentStatus: 'PENDING_VERIFICATION',
                                paymentProof: proofUrl,
                                lastPaymentDate: new Date(),
                                status: 'active',
                            },
                        })];
                case 6:
                    enrollment = _b.sent();
                    // Note: enrollmentCount is NOT incremented here. Admin approval will do it.
                    res.status(201).json({ status: 'success', data: enrollment });
                    return [3 /*break*/, 8];
                case 7:
                    error_7 = _b.sent();
                    console.error('ENROLLMENT ERROR:', error_7);
                    res.status(500).json({ status: 'error', message: 'Enrollment failed', code: 500 });
                    return [3 /*break*/, 8];
                case 8: return [2 /*return*/];
            }
        });
    }); },
    getMyEnrollments: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, enrollments, error_8;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.enrollment.findMany({
                            where: { userId: userId },
                            include: { course: { select: { title: true, price: true, slug: true, coverImage: true } } },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    enrollments = _a.sent();
                    res.json({ status: 'success', data: enrollments });
                    return [3 /*break*/, 3];
                case 2:
                    error_8 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    payEnrollment: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, _a, enrollmentId, amount, proofUrl, enrollment, remaining, payAmount, newAmountPaid, newRemaining, paymentStatus, updated, error_9;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 3, , 4]);
                    userId = req.userId;
                    _a = req.body, enrollmentId = _a.enrollmentId, amount = _a.amount, proofUrl = _a.proofUrl;
                    return [4 /*yield*/, prisma_1.prisma.enrollment.findUnique({ where: { id: enrollmentId } })];
                case 1:
                    enrollment = _b.sent();
                    if (!enrollment || enrollment.userId !== userId)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Enrollment not found', code: 404 })];
                    remaining = Math.max(0, (enrollment.totalAmount || 0) - (enrollment.amountPaid || 0));
                    payAmount = Number(amount);
                    if (payAmount <= 0)
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Invalid amount', code: 400 })];
                    if (payAmount > remaining)
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: "Amount exceeds remaining balance of ".concat(remaining.toLocaleString(), " RWF"), code: 400 })];
                    newAmountPaid = (enrollment.amountPaid || 0) + payAmount;
                    newRemaining = Math.max(0, (enrollment.totalAmount || 0) - newAmountPaid);
                    paymentStatus = newRemaining === 0 ? 'PENDING_VERIFICATION' : 'PARTIALLY_PAID';
                    return [4 /*yield*/, prisma_1.prisma.enrollment.update({
                            where: { id: enrollmentId },
                            data: {
                                amountPaid: newAmountPaid,
                                remainingBalance: newRemaining,
                                paymentStatus: paymentStatus,
                                lastPaymentDate: new Date(),
                                paymentProof: proofUrl || undefined,
                            },
                        })];
                case 2:
                    updated = _b.sent();
                    res.json({ status: 'success', data: updated });
                    return [3 /*break*/, 4];
                case 3:
                    error_9 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Payment failed', code: 500 });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
};
