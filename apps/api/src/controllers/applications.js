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
exports.applicationsController = void 0;
var prisma_1 = require("../models/prisma");
var email_1 = require("../services/email");
exports.applicationsController = {
    getAll: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var applications, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.application.findMany({
                            include: {
                                candidate: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
                                opportunity: { select: { title: true, type: true } },
                            },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    applications = _a.sent();
                    res.json({ status: 'success', data: applications });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    updateStatus: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, status_1, reviewNotes, adminNotes, application, applicantEmail, applicantName, docs, opp, opportunityTitle, error_2;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 4, , 5]);
                    _a = req.body, status_1 = _a.status, reviewNotes = _a.reviewNotes, adminNotes = _a.adminNotes;
                    return [4 /*yield*/, prisma_1.prisma.application.update({
                            where: { id: req.params.id },
                            data: { status: status_1, reviewNotes: reviewNotes, adminNotes: adminNotes },
                        })];
                case 1:
                    application = _b.sent();
                    applicantEmail = '';
                    applicantName = '';
                    try {
                        docs = application.documents ? JSON.parse(application.documents) : {};
                        applicantEmail = docs.email || '';
                        applicantName = docs.name || 'Applicant';
                    }
                    catch (_c) { }
                    if (!(applicantEmail && status_1)) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma_1.prisma.opportunity.findUnique({
                            where: { id: application.opportunityId },
                            select: { title: true },
                        })];
                case 2:
                    opp = _b.sent();
                    opportunityTitle = (opp === null || opp === void 0 ? void 0 : opp.title) || 'this opportunity';
                    email_1.emailService
                        .sendApplicationStatus(applicantEmail, applicantName, status_1, opportunityTitle, adminNotes || '')
                        .catch(function (e) { return console.error('Email notification failed:', e); });
                    _b.label = 3;
                case 3:
                    res.json({ status: 'success', data: application });
                    return [3 /*break*/, 5];
                case 4:
                    error_2 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
    create: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, name_1, email, phone, message, opportunityId, userId, data, candidate, application, error_3;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 5, , 6]);
                    _a = req.body, name_1 = _a.name, email = _a.email, phone = _a.phone, message = _a.message, opportunityId = _a.opportunityId;
                    userId = req.userId;
                    data = {
                        opportunityId: opportunityId,
                        status: 'SUBMITTED',
                        documents: JSON.stringify({ name: name_1, email: email, phone: phone, message: message }),
                    };
                    if (!userId) return [3 /*break*/, 2];
                    data.userId = userId;
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({ where: { userId: userId } })];
                case 1:
                    candidate = _b.sent();
                    if (candidate) {
                        data.candidateId = candidate.id;
                    }
                    _b.label = 2;
                case 2: return [4 /*yield*/, prisma_1.prisma.application.create({ data: data })];
                case 3:
                    application = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.create({
                            data: {
                                name: name_1 || 'Applicant',
                                email: email || 'no-email',
                                subject: "New Application: ".concat(opportunityId),
                                message: "Name: ".concat(name_1, "\nEmail: ").concat(email, "\nPhone: ").concat(phone || 'N/A', "\n\nMessage: ").concat(message || 'No message', "\n\nCandidate: ").concat(data.candidateId ? 'Linked' : 'Not linked'),
                            },
                        })];
                case 4:
                    _b.sent();
                    res.status(201).json({ status: 'success', data: application });
                    return [3 /*break*/, 6];
                case 5:
                    error_3 = _b.sent();
                    console.error('APPLICATION CREATE ERROR:', error_3);
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
};
