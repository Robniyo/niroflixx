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
exports.candidatesController = void 0;
var prisma_1 = require("../models/prisma");
var cleanData = function (data) {
    var cleaned = {};
    for (var _i = 0, _a = Object.keys(data); _i < _a.length; _i++) {
        var key = _a[_i];
        if (data[key] === '' || data[key] === null || data[key] === undefined)
            continue;
        if (['experienceYears', 'completionScore'].includes(key))
            cleaned[key] = Number(data[key]);
        else
            cleaned[key] = data[key];
    }
    return cleaned;
};
exports.candidatesController = {
    getAll: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var candidates, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.candidate.findMany({
                            include: { user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } } },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    candidates = _a.sent();
                    res.json({ status: 'success', data: candidates });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getMyProfile: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, candidate, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({
                            where: { userId: userId },
                            include: { education: true, experiences: true, skills: true, certificates: true, documents: true },
                        })];
                case 1:
                    candidate = _a.sent();
                    if (!candidate) {
                        return [2 /*return*/, res.json({ status: 'success', data: null, message: 'Candidate profile not created yet' })];
                    }
                    res.json({ status: 'success', data: candidate });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    updateProfile: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, _a, headline, summary, currentEducation, currentInstitution, availability, data, candidate, error_3;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 3, , 4]);
                    userId = req.userId;
                    _a = req.body, headline = _a.headline, summary = _a.summary, currentEducation = _a.currentEducation, currentInstitution = _a.currentInstitution, availability = _a.availability;
                    data = {};
                    if (headline !== undefined)
                        data.headline = headline === '' ? null : headline;
                    if (summary !== undefined)
                        data.summary = summary === '' ? null : summary;
                    if (currentEducation !== undefined)
                        data.currentEducation = currentEducation === '' ? null : currentEducation;
                    if (currentInstitution !== undefined)
                        data.currentInstitution = currentInstitution === '' ? null : currentInstitution;
                    if (availability !== undefined)
                        data.availability = availability === '' ? null : availability;
                    return [4 /*yield*/, prisma_1.prisma.candidate.upsert({
                            where: { userId: userId },
                            update: data,
                            create: __assign({ userId: userId }, data),
                        })];
                case 1:
                    candidate = _b.sent();
                    return [4 /*yield*/, exports.candidatesController.calculateScore(userId)];
                case 2:
                    _b.sent();
                    // Return the updated candidate directly so frontend can update state without extra fetch
                    res.json({ status: 'success', data: candidate });
                    return [3 /*break*/, 4];
                case 3:
                    error_3 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    calculateScore: function (userId) { return __awaiter(void 0, void 0, void 0, function () {
        var candidate, score, maxScore, eduCount, expCount, skillCount, docCount;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({
                        where: { userId: userId },
                        include: { education: true, experiences: true, skills: true, documents: true },
                    })];
                case 1:
                    candidate = _a.sent();
                    if (!candidate)
                        return [2 /*return*/, 0];
                    score = 0;
                    maxScore = 100;
                    // Basic info (30 points)
                    if (candidate.headline)
                        score += 10;
                    if (candidate.summary)
                        score += 10;
                    if (candidate.currentEducation)
                        score += 5;
                    if (candidate.currentInstitution)
                        score += 5;
                    eduCount = candidate.education.length;
                    if (eduCount >= 2)
                        score += 20;
                    else if (eduCount === 1)
                        score += 10;
                    expCount = candidate.experiences.length;
                    if (expCount >= 2)
                        score += 20;
                    else if (expCount === 1)
                        score += 10;
                    skillCount = candidate.skills.length;
                    if (skillCount >= 3)
                        score += 20;
                    else if (skillCount >= 1)
                        score += 10;
                    docCount = candidate.documents.length;
                    if (docCount >= 1)
                        score += 10;
                    // Cap at maxScore
                    score = Math.min(score, maxScore);
                    return [4 /*yield*/, prisma_1.prisma.candidate.update({
                            where: { userId: userId },
                            data: { completionScore: score },
                        })];
                case 2:
                    _a.sent();
                    return [2 /*return*/, score];
            }
        });
    }); },
    addEducation: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, candidate, data, edu, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 6, , 7]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({ where: { userId: userId } })];
                case 1:
                    candidate = _a.sent();
                    if (!!candidate) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma_1.prisma.candidate.create({ data: { userId: userId, status: 'active' } })];
                case 2:
                    candidate = _a.sent();
                    _a.label = 3;
                case 3:
                    data = __assign({}, req.body);
                    if (data.startDate && data.startDate !== '') {
                        data.startDate = new Date(data.startDate);
                    }
                    else {
                        data.startDate = new Date();
                    }
                    if (data.endDate && data.endDate !== '')
                        data.endDate = new Date(data.endDate);
                    else
                        delete data.endDate;
                    return [4 /*yield*/, prisma_1.prisma.education.create({ data: __assign(__assign({}, data), { candidateId: candidate.id }) })];
                case 4:
                    edu = _a.sent();
                    return [4 /*yield*/, exports.candidatesController.calculateScore(userId)];
                case 5:
                    _a.sent();
                    res.status(201).json({ status: 'success', data: edu });
                    return [3 /*break*/, 7];
                case 6:
                    error_4 = _a.sent();
                    console.error('ADD EDUCATION ERROR:', error_4);
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 7];
                case 7: return [2 /*return*/];
            }
        });
    }); },
    addExperience: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, candidate, data, exp, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 6, , 7]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({ where: { userId: userId } })];
                case 1:
                    candidate = _a.sent();
                    if (!!candidate) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma_1.prisma.candidate.create({ data: { userId: userId, status: 'active' } })];
                case 2:
                    candidate = _a.sent();
                    _a.label = 3;
                case 3:
                    data = __assign({}, req.body);
                    if (data.startDate && data.startDate !== '') {
                        data.startDate = new Date(data.startDate);
                    }
                    else {
                        data.startDate = new Date();
                    }
                    if (data.endDate && data.endDate !== '')
                        data.endDate = new Date(data.endDate);
                    else
                        delete data.endDate;
                    return [4 /*yield*/, prisma_1.prisma.experience.create({ data: __assign(__assign({}, data), { candidateId: candidate.id }) })];
                case 4:
                    exp = _a.sent();
                    return [4 /*yield*/, exports.candidatesController.calculateScore(userId)];
                case 5:
                    _a.sent();
                    res.status(201).json({ status: 'success', data: exp });
                    return [3 /*break*/, 7];
                case 6:
                    error_5 = _a.sent();
                    console.error('ADD EXPERIENCE ERROR:', error_5);
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 7];
                case 7: return [2 /*return*/];
            }
        });
    }); },
    addSkill: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, candidate, skill, error_6;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 6, , 7]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({ where: { userId: userId } })];
                case 1:
                    candidate = _a.sent();
                    if (!!candidate) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma_1.prisma.candidate.create({ data: { userId: userId, status: 'active' } })];
                case 2:
                    candidate = _a.sent();
                    _a.label = 3;
                case 3: return [4 /*yield*/, prisma_1.prisma.candidateSkill.create({ data: __assign(__assign({}, req.body), { candidateId: candidate.id }) })];
                case 4:
                    skill = _a.sent();
                    return [4 /*yield*/, exports.candidatesController.calculateScore(userId)];
                case 5:
                    _a.sent();
                    res.status(201).json({ status: 'success', data: skill });
                    return [3 /*break*/, 7];
                case 6:
                    error_6 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 7];
                case 7: return [2 /*return*/];
            }
        });
    }); },
    addDocument: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, _a, type, fileName, fileUrl, candidate, existing, doc_1, doc, error_7;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 10, , 11]);
                    userId = req.userId;
                    _a = req.body, type = _a.type, fileName = _a.fileName, fileUrl = _a.fileUrl;
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({ where: { userId: userId } })];
                case 1:
                    candidate = _b.sent();
                    if (!!candidate) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma_1.prisma.candidate.create({ data: { userId: userId, status: 'active' } })];
                case 2:
                    candidate = _b.sent();
                    _b.label = 3;
                case 3: return [4 /*yield*/, prisma_1.prisma.candidateDocument.findFirst({
                        where: { candidateId: candidate.id, type: type },
                    })];
                case 4:
                    existing = _b.sent();
                    if (!existing) return [3 /*break*/, 7];
                    return [4 /*yield*/, prisma_1.prisma.candidateDocument.update({
                            where: { id: existing.id },
                            data: { fileName: fileName, fileUrl: fileUrl, verificationStatus: 'pending' },
                        })];
                case 5:
                    doc_1 = _b.sent();
                    return [4 /*yield*/, exports.candidatesController.calculateScore(userId)];
                case 6:
                    _b.sent();
                    return [2 /*return*/, res.json({ status: 'success', message: 'Document replaced', data: doc_1 })];
                case 7: return [4 /*yield*/, prisma_1.prisma.candidateDocument.create({
                        data: { type: type, fileName: fileName, fileUrl: fileUrl, candidateId: candidate.id },
                    })];
                case 8:
                    doc = _b.sent();
                    return [4 /*yield*/, exports.candidatesController.calculateScore(userId)];
                case 9:
                    _b.sent();
                    res.status(201).json({ status: 'success', data: doc });
                    return [3 /*break*/, 11];
                case 10:
                    error_7 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 11];
                case 11: return [2 /*return*/];
            }
        });
    }); },
    getById: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var candidate, error_8;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({
                            where: { id: req.params.id },
                            include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } }, education: true, experiences: true, skills: true, certificates: true, documents: true, applications: { include: { opportunity: true } } },
                        })];
                case 1:
                    candidate = _a.sent();
                    if (!candidate)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    res.json({ status: 'success', data: candidate });
                    return [3 /*break*/, 3];
                case 2:
                    error_8 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    updateStatus: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var status_1, candidate, error_9;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    status_1 = req.body.status;
                    return [4 /*yield*/, prisma_1.prisma.candidate.update({ where: { id: req.params.id }, data: { status: status_1 } })];
                case 1:
                    candidate = _a.sent();
                    res.json({ status: 'success', data: candidate });
                    return [3 /*break*/, 3];
                case 2:
                    error_9 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    checkStatus: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, candidate, error_10;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.candidate.findUnique({
                            where: { userId: userId },
                            select: { id: true, status: true, headline: true, completionScore: true },
                        })];
                case 1:
                    candidate = _a.sent();
                    if (!candidate)
                        return [2 /*return*/, res.json({ status: 'success', data: { exists: false } })];
                    res.json({ status: 'success', data: __assign({ exists: true }, candidate) });
                    return [3 /*break*/, 3];
                case 2:
                    error_10 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    previewDocument: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var doc, fileUrl, response, buffer, fileName, ext, isPdf, isImage, contentType, error_11;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 4, , 5]);
                    return [4 /*yield*/, prisma_1.prisma.candidateDocument.findUnique({ where: { id: req.params.id } })];
                case 1:
                    doc = _b.sent();
                    if (!doc || !doc.fileUrl)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    fileUrl = doc.fileUrl;
                    if (!fileUrl.startsWith('http')) {
                        fileUrl = "".concat(process.env.BACKEND_URL || 'https://niroflixx.onrender.com').concat(fileUrl.startsWith('/') ? fileUrl : '/' + fileUrl);
                    }
                    return [4 /*yield*/, fetch(fileUrl)];
                case 2:
                    response = _b.sent();
                    if (!response.ok)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'File not accessible', code: 404 })];
                    return [4 /*yield*/, response.arrayBuffer()];
                case 3:
                    buffer = _b.sent();
                    fileName = doc.fileName || 'document';
                    ext = ((_a = fileName.split('.').pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
                    isPdf = ext === 'pdf';
                    isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
                    contentType = isPdf
                        ? 'application/pdf'
                        : isImage
                            ? "image/".concat(ext === 'jpg' ? 'jpeg' : ext)
                            : response.headers.get('content-type') || 'application/octet-stream';
                    res.removeHeader('X-Frame-Options');
                    res.setHeader('Content-Security-Policy', "frame-ancestors 'self' https://fscholars.online https://www.fscholars.online");
                    res.setHeader('Content-Type', contentType);
                    res.setHeader('Content-Disposition', "inline; filename=\"".concat(fileName, "\""));
                    res.send(Buffer.from(buffer));
                    return [3 /*break*/, 5];
                case 4:
                    error_11 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Preview failed', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
    downloadDocument: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var doc, fileUrl, response, buffer, ext, candidateName, cleanName, isPdf, isImage, contentType, error_12;
        var _a, _b, _c, _d, _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    _f.trys.push([0, 4, , 5]);
                    return [4 /*yield*/, prisma_1.prisma.candidateDocument.findUnique({
                            where: { id: req.params.id },
                            include: { candidate: { include: { user: { select: { firstName: true, lastName: true } } } } },
                        })];
                case 1:
                    doc = _f.sent();
                    if (!doc || !doc.fileUrl)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    fileUrl = doc.fileUrl;
                    if (!fileUrl.startsWith('http')) {
                        fileUrl = "".concat(process.env.BACKEND_URL || 'https://niroflixx.onrender.com').concat(fileUrl.startsWith('/') ? fileUrl : '/' + fileUrl);
                    }
                    return [4 /*yield*/, fetch(fileUrl)];
                case 2:
                    response = _f.sent();
                    if (!response.ok)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'File not accessible', code: 404 })];
                    return [4 /*yield*/, response.arrayBuffer()];
                case 3:
                    buffer = _f.sent();
                    ext = ((_a = (doc.fileName || 'document').split('.').pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || 'pdf';
                    candidateName = "".concat(((_c = (_b = doc.candidate) === null || _b === void 0 ? void 0 : _b.user) === null || _c === void 0 ? void 0 : _c.firstName) || 'Candidate', "_").concat(((_e = (_d = doc.candidate) === null || _d === void 0 ? void 0 : _d.user) === null || _e === void 0 ? void 0 : _e.lastName) || '').trim().replace(/\s+/g, '_');
                    cleanName = "".concat(candidateName, "_").concat((doc.type || 'document').replace(/\s+/g, '_'), ".").concat(ext);
                    isPdf = ext === 'pdf';
                    isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext);
                    contentType = isPdf
                        ? 'application/pdf'
                        : isImage
                            ? "image/".concat(ext === 'jpg' ? 'jpeg' : ext)
                            : response.headers.get('content-type') || 'application/octet-stream';
                    res.setHeader('Content-Type', contentType);
                    res.setHeader('Content-Disposition', "attachment; filename=\"".concat(cleanName, "\""));
                    res.send(Buffer.from(buffer));
                    return [3 /*break*/, 5];
                case 4:
                    error_12 = _f.sent();
                    res.status(500).json({ status: 'error', message: 'Download failed', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
};
