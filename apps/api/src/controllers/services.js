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
exports.servicesController = void 0;
var prisma_1 = require("../models/prisma");
var cleanData = function (data) {
    var cleaned = {};
    for (var _i = 0, _a = Object.keys(data); _i < _a.length; _i++) {
        var key = _a[_i];
        if (data[key] === '' || data[key] === null || data[key] === undefined)
            continue;
        if (['startingPrice'].includes(key))
            cleaned[key] = Number(data[key]);
        else
            cleaned[key] = data[key];
    }
    return cleaned;
};
exports.servicesController = {
    getAll: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var services, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.service.findMany({
                            where: { status: 'PUBLISHED' },
                            include: { category: true },
                            orderBy: { createdAt: 'desc' }
                        })];
                case 1:
                    services = _a.sent();
                    res.json({ status: 'success', data: services });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getBySlug: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var service, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.service.findUnique({ where: { slug: req.params.slug }, include: { category: true } })];
                case 1:
                    service = _a.sent();
                    if (!service)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    res.json({ status: 'success', data: service });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getById: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var service, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.service.findUnique({ where: { id: req.params.id } })];
                case 1:
                    service = _a.sent();
                    if (!service)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    res.json({ status: 'success', data: service });
                    return [3 /*break*/, 3];
                case 2:
                    error_3 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    create: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, slug, service, users, e_1, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 8, , 9]);
                    data = cleanData(req.body);
                    slug = data.title ? data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString().slice(-4) : 'service-' + Date.now();
                    return [4 /*yield*/, prisma_1.prisma.service.create({ data: __assign(__assign({}, data), { slug: slug }) })];
                case 1:
                    service = _a.sent();
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 6, , 7]);
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({ select: { id: true } })];
                case 3:
                    users = _a.sent();
                    if (!(users.length > 0)) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.notification.createMany({
                            data: users.map(function (u) { return ({
                                userId: u.id, title: 'New Service!', message: "".concat(req.body.title, " \u2014 Check it out!"), link: "/services", type: 'SERVICE',
                            }); }),
                        })];
                case 4:
                    _a.sent();
                    _a.label = 5;
                case 5: return [3 /*break*/, 7];
                case 6:
                    e_1 = _a.sent();
                    return [3 /*break*/, 7];
                case 7:
                    res.status(201).json({ status: 'success', data: service });
                    return [3 /*break*/, 9];
                case 8:
                    error_4 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 9];
                case 9: return [2 /*return*/];
            }
        });
    }); },
    update: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, service, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    data = cleanData(req.body);
                    return [4 /*yield*/, prisma_1.prisma.service.update({ where: { id: req.params.id }, data: data })];
                case 1:
                    service = _a.sent();
                    res.json({ status: 'success', data: service });
                    return [3 /*break*/, 3];
                case 2:
                    error_5 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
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
                    return [4 /*yield*/, prisma_1.prisma.service.update({ where: { id: req.params.id }, data: { status: 'ARCHIVED' } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Archived' });
                    return [3 /*break*/, 3];
                case 2:
                    error_6 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    requestService: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, serviceId, description, name_1, email, phone, paymentMethod, userId, serviceName, service, _b, requestData, serviceRequest, emailService, e_2, error_7;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 12, , 13]);
                    _a = req.body, serviceId = _a.serviceId, description = _a.description, name_1 = _a.name, email = _a.email, phone = _a.phone, paymentMethod = _a.paymentMethod;
                    userId = req.userId;
                    serviceName = serviceId;
                    _c.label = 1;
                case 1:
                    _c.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, prisma_1.prisma.service.findUnique({ where: { id: serviceId } })];
                case 2:
                    service = _c.sent();
                    if (service)
                        serviceName = service.title;
                    return [3 /*break*/, 4];
                case 3:
                    _b = _c.sent();
                    return [3 /*break*/, 4];
                case 4: return [4 /*yield*/, prisma_1.prisma.contactMessage.create({
                        data: {
                            name: name_1,
                            email: email,
                            subject: "Service Request: ".concat(serviceName),
                            message: "Phone: ".concat(phone || 'N/A', "\nPayment Method: ").concat(paymentMethod || 'Not specified', "\n\n").concat(description || 'No details provided'),
                        },
                    })];
                case 5:
                    _c.sent();
                    requestData = {
                        serviceId: serviceId,
                        description: description,
                        status: 'PENDING',
                        paymentStatus: 'UNPAID',
                        paymentMethod: paymentMethod || 'Not specified',
                        notes: JSON.stringify({ name: name_1, email: email, phone: phone }),
                    };
                    if (userId) {
                        requestData.userId = userId;
                    }
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.create({ data: requestData })];
                case 6:
                    serviceRequest = _c.sent();
                    _c.label = 7;
                case 7:
                    _c.trys.push([7, 10, , 11]);
                    return [4 /*yield*/, Promise.resolve().then(function () { return require('../services/email'); })];
                case 8:
                    emailService = (_c.sent()).emailService;
                    return [4 /*yield*/, emailService.sendServiceRequestConfirmation(email, name_1, serviceName, description)];
                case 9:
                    _c.sent();
                    return [3 /*break*/, 11];
                case 10:
                    e_2 = _c.sent();
                    console.error('Service request email failed:', e_2);
                    return [3 /*break*/, 11];
                case 11:
                    res.status(201).json({
                        status: 'success',
                        message: 'Request sent! We will contact you soon.',
                        data: { requestId: serviceRequest.id }
                    });
                    return [3 /*break*/, 13];
                case 12:
                    error_7 = _c.sent();
                    console.error('SERVICE REQUEST ERROR:', error_7);
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 13];
                case 13: return [2 /*return*/];
            }
        });
    }); },
    getPaymentSettings: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var bankDetails, momoDetails, instructions, error_8;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 4, , 5]);
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: 'payment_bank_details' } })];
                case 1:
                    bankDetails = _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: 'payment_momo_details' } })];
                case 2:
                    momoDetails = _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: 'payment_instructions' } })];
                case 3:
                    instructions = _a.sent();
                    res.json({
                        status: 'success',
                        data: {
                            bankDetails: (bankDetails === null || bankDetails === void 0 ? void 0 : bankDetails.value) || '',
                            momoDetails: (momoDetails === null || momoDetails === void 0 ? void 0 : momoDetails.value) || '',
                            instructions: (instructions === null || instructions === void 0 ? void 0 : instructions.value) || '',
                        },
                    });
                    return [3 /*break*/, 5];
                case 4:
                    error_8 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
    uploadPaymentProof: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, paymentLink, proofUrl, request_1, updated, admins, e_3, error_9;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 9, , 10]);
                    _a = req.body, paymentLink = _a.paymentLink, proofUrl = _a.proofUrl;
                    if (!paymentLink || !proofUrl) {
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'paymentLink and proofUrl required', code: 400 })];
                    }
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.findUnique({ where: { paymentLink: paymentLink } })];
                case 1:
                    request_1 = _b.sent();
                    if (!request_1)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Request not found', code: 404 })];
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.update({
                            where: { id: request_1.id },
                            data: { paymentProof: proofUrl, paymentStatus: 'PENDING_VERIFICATION' },
                        })];
                case 2:
                    updated = _b.sent();
                    _b.label = 3;
                case 3:
                    _b.trys.push([3, 7, , 8]);
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } }, select: { id: true } })];
                case 4:
                    admins = _b.sent();
                    if (!(admins.length > 0)) return [3 /*break*/, 6];
                    return [4 /*yield*/, prisma_1.prisma.notification.createMany({
                            data: admins.map(function (a) { return ({
                                userId: a.id,
                                title: 'Payment Proof Submitted',
                                message: "A payment proof has been submitted for service request #".concat(request_1.id.slice(0, 8), "."),
                                link: '/admin/services',
                                type: 'PAYMENT',
                            }); }),
                        })];
                case 5:
                    _b.sent();
                    _b.label = 6;
                case 6: return [3 /*break*/, 8];
                case 7:
                    e_3 = _b.sent();
                    return [3 /*break*/, 8];
                case 8:
                    res.json({ status: 'success', data: updated });
                    return [3 /*break*/, 10];
                case 9:
                    error_9 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 10];
                case 10: return [2 /*return*/];
            }
        });
    }); },
    updatePaymentStatus: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, paymentStatus, notes, request, e_4, error_10;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 6, , 7]);
                    _a = req.body, paymentStatus = _a.paymentStatus, notes = _a.notes;
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.update({
                            where: { id: req.params.id },
                            data: { paymentStatus: paymentStatus, notes: notes },
                        })];
                case 1:
                    request = _b.sent();
                    if (!request.userId) return [3 /*break*/, 5];
                    _b.label = 2;
                case 2:
                    _b.trys.push([2, 4, , 5]);
                    return [4 /*yield*/, prisma_1.prisma.notification.create({
                            data: {
                                userId: request.userId,
                                title: paymentStatus === 'PAID' ? 'Payment Confirmed' : 'Payment Rejected',
                                message: paymentStatus === 'PAID'
                                    ? 'Your payment has been verified. We will begin working on your request.'
                                    : "Your payment was not verified. Notes: ".concat(notes || 'Please check your payment and try again.'),
                                link: '/dashboard',
                                type: 'PAYMENT',
                            },
                        })];
                case 3:
                    _b.sent();
                    return [3 /*break*/, 5];
                case 4:
                    e_4 = _b.sent();
                    return [3 /*break*/, 5];
                case 5:
                    res.json({ status: 'success', data: request });
                    return [3 /*break*/, 7];
                case 6:
                    error_10 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 7];
                case 7: return [2 /*return*/];
            }
        });
    }); },
    getPaymentPage: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var request, bankDetails, momoDetails, instructions, error_11;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 5, , 6]);
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.findUnique({
                            where: { paymentLink: req.params.link },
                            include: { service: { select: { title: true, startingPrice: true } } },
                        })];
                case 1:
                    request = _b.sent();
                    if (!request)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Payment link not found', code: 404 })];
                    if (request.paymentStatus === 'PAID')
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'This request is already paid', code: 400 })];
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: 'payment_bank_details' } })];
                case 2:
                    bankDetails = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: 'payment_momo_details' } })];
                case 3:
                    momoDetails = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.setting.findUnique({ where: { key: 'payment_instructions' } })];
                case 4:
                    instructions = _b.sent();
                    res.json({
                        status: 'success',
                        data: {
                            requestId: request.id,
                            serviceName: ((_a = request.service) === null || _a === void 0 ? void 0 : _a.title) || 'Service',
                            totalAmount: request.totalAmount || request.quotation || 0,
                            amountPaid: request.amountPaid || 0,
                            remainingBalance: request.remainingBalance || request.totalAmount || 0,
                            paymentStatus: request.paymentStatus,
                            bankDetails: (bankDetails === null || bankDetails === void 0 ? void 0 : bankDetails.value) || '',
                            momoDetails: (momoDetails === null || momoDetails === void 0 ? void 0 : momoDetails.value) || '',
                            instructions: (instructions === null || instructions === void 0 ? void 0 : instructions.value) || '',
                        },
                    });
                    return [3 /*break*/, 6];
                case 5:
                    error_11 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
    generatePaymentLink: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var id, _a, totalAmount, notes, crypto_1, paymentLink, request, error_12;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    id = req.params.id;
                    _a = req.body, totalAmount = _a.totalAmount, notes = _a.notes;
                    crypto_1 = require('crypto');
                    paymentLink = crypto_1.randomBytes(8).toString('hex');
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.update({
                            where: { id: id },
                            data: {
                                paymentLink: paymentLink,
                                totalAmount: totalAmount || undefined,
                                remainingBalance: totalAmount || undefined,
                                notes: notes || undefined,
                                status: 'AWAITING_PAYMENT',
                                paymentStatus: 'UNPAID',
                            },
                        })];
                case 1:
                    request = _b.sent();
                    res.json({ status: 'success', data: request });
                    return [3 /*break*/, 3];
                case 2:
                    error_12 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getMyRequests: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, requests, error_13;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.serviceRequest.findMany({
                            where: { userId: userId },
                            include: { service: { select: { title: true } } },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    requests = _a.sent();
                    res.json({ status: 'success', data: requests });
                    return [3 /*break*/, 3];
                case 2:
                    error_13 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
};
