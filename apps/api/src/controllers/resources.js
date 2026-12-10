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
exports.resourcesController = void 0;
var prisma_1 = require("../models/prisma");
var cleanData = function (data) {
    var cleaned = {};
    for (var _i = 0, _a = Object.keys(data); _i < _a.length; _i++) {
        var key = _a[_i];
        if (data[key] === '' || data[key] === null || data[key] === undefined)
            continue;
        if (['price', 'downloadCount'].includes(key))
            cleaned[key] = Number(data[key]);
        else
            cleaned[key] = data[key];
    }
    return cleaned;
};
function resolveFileUrl(url) {
    return url.startsWith('http') ? url : "".concat(process.env.BACKEND_URL || 'https://niroflixx.onrender.com').concat(url.startsWith('/') ? url : '/' + url);
}
exports.resourcesController = {
    getAll: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, _b, page, _c, limit, skip, _d, resources, total, error_1;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    _e.trys.push([0, 2, , 3]);
                    _a = req.query, _b = _a.page, page = _b === void 0 ? 1 : _b, _c = _a.limit, limit = _c === void 0 ? 12 : _c;
                    skip = (Number(page) - 1) * Number(limit);
                    return [4 /*yield*/, Promise.all([
                            prisma_1.prisma.resource.findMany({ where: { status: 'PUBLISHED' }, include: { category: true }, skip: skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
                            prisma_1.prisma.resource.count({ where: { status: 'PUBLISHED' } }),
                        ])];
                case 1:
                    _d = _e.sent(), resources = _d[0], total = _d[1];
                    res.json({ status: 'success', data: resources, pagination: { page: Number(page), limit: Number(limit), total: total, totalPages: Math.ceil(total / Number(limit)) } });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _e.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getById: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var resource, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.resource.findUnique({ where: { id: req.params.id } })];
                case 1:
                    resource = _a.sent();
                    if (!resource)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    res.json({ status: 'success', data: resource });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    create: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, slug, resource, users, e_1, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 8, , 9]);
                    data = cleanData(req.body);
                    slug = data.title ? data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString().slice(-4) : 'resource-' + Date.now();
                    return [4 /*yield*/, prisma_1.prisma.resource.create({ data: __assign(__assign({}, data), { slug: slug }) })];
                case 1:
                    resource = _a.sent();
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 6, , 7]);
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({ select: { id: true } })];
                case 3:
                    users = _a.sent();
                    if (!(users.length > 0)) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.notification.createMany({
                            data: users.map(function (u) { return ({
                                userId: u.id, title: 'New Resource!', message: "".concat(req.body.title, " \u2014 Download now!"), link: "/resources", type: 'RESOURCE',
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
                    res.status(201).json({ status: 'success', data: resource });
                    return [3 /*break*/, 9];
                case 8:
                    error_3 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 9];
                case 9: return [2 /*return*/];
            }
        });
    }); },
    update: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, resource, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    data = cleanData(req.body);
                    return [4 /*yield*/, prisma_1.prisma.resource.update({ where: { id: req.params.id }, data: data })];
                case 1:
                    resource = _a.sent();
                    res.json({ status: 'success', data: resource });
                    return [3 /*break*/, 3];
                case 2:
                    error_4 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    delete: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.resource.update({ where: { id: req.params.id }, data: { status: 'ARCHIVED' } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Archived' });
                    return [3 /*break*/, 3];
                case 2:
                    error_5 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    incrementDownload: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var resource, error_6;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, prisma_1.prisma.resource.findUnique({ where: { id: req.params.id } })];
                case 1:
                    resource = _a.sent();
                    if (!resource)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    return [4 /*yield*/, prisma_1.prisma.resource.update({
                            where: { id: resource.id },
                            data: { downloadCount: { increment: 1 } },
                        })];
                case 2:
                    _a.sent();
                    res.json({ status: 'success', data: { downloadCount: resource.downloadCount + 1 } });
                    return [3 /*break*/, 4];
                case 3:
                    error_6 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    previewFile: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var resource, fileUrl, response, buffer, isPdf, contentType, filename, error_7;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 4, , 5]);
                    return [4 /*yield*/, prisma_1.prisma.resource.findUnique({ where: { id: req.params.id } })];
                case 1:
                    resource = _a.sent();
                    if (!resource || !resource.fileUrl) {
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'File not found', code: 404 })];
                    }
                    fileUrl = resolveFileUrl(resource.fileUrl);
                    return [4 /*yield*/, fetch(fileUrl)];
                case 2:
                    response = _a.sent();
                    if (!response.ok) {
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'File not accessible', code: 404 })];
                    }
                    return [4 /*yield*/, response.arrayBuffer()];
                case 3:
                    buffer = _a.sent();
                    isPdf = resource.type === 'PDF' || fileUrl.toLowerCase().includes('.pdf') || resource.fileUrl.toLowerCase().includes('.pdf');
                    contentType = isPdf ? 'application/pdf' : (response.headers.get('content-type') || 'application/octet-stream');
                    filename = resource.title || 'preview';
                    filename = filename.replace(/[^a-zA-Z0-9]+/g, '_');
                    if (isPdf)
                        filename += '.pdf';
                    res.removeHeader('X-Frame-Options');
                    res.setHeader('Content-Security-Policy', "frame-ancestors https://fscholars.online");
                    res.setHeader('Content-Type', contentType);
                    res.setHeader('Content-Disposition', "inline; filename=\"".concat(filename, "\""));
                    res.send(Buffer.from(buffer));
                    return [3 /*break*/, 5];
                case 4:
                    error_7 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Preview failed', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
    downloadFile: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var resource, fileUrl, response, buffer, isPdf, contentType, filename, error_8;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 5, , 6]);
                    return [4 /*yield*/, prisma_1.prisma.resource.findUnique({ where: { id: req.params.id } })];
                case 1:
                    resource = _b.sent();
                    if (!resource || !resource.fileUrl) {
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'File not found', code: 404 })];
                    }
                    fileUrl = resolveFileUrl(resource.fileUrl);
                    return [4 /*yield*/, fetch(fileUrl)];
                case 2:
                    response = _b.sent();
                    if (!response.ok) {
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'File not accessible', code: 404 })];
                    }
                    return [4 /*yield*/, response.arrayBuffer()];
                case 3:
                    buffer = _b.sent();
                    isPdf = resource.type === 'PDF' || fileUrl.toLowerCase().includes('.pdf') || resource.fileUrl.toLowerCase().includes('.pdf');
                    contentType = isPdf ? 'application/pdf' : (response.headers.get('content-type') || 'application/octet-stream');
                    return [4 /*yield*/, prisma_1.prisma.resource.update({
                            where: { id: resource.id },
                            data: { downloadCount: { increment: 1 } },
                        })];
                case 4:
                    _b.sent();
                    filename = resource.title || 'document';
                    filename = filename.replace(/[^a-zA-Z0-9]+/g, '_');
                    filename += isPdf ? '.pdf' : (fileUrl.includes('.') ? '.' + ((_a = fileUrl.split('.').pop()) === null || _a === void 0 ? void 0 : _a.split('?')[0]) : '');
                    res.setHeader('Content-Type', contentType);
                    res.setHeader('Content-Disposition', "attachment; filename=\"".concat(filename, "\""));
                    res.send(Buffer.from(buffer));
                    return [3 /*break*/, 6];
                case 5:
                    error_8 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Download failed', code: 500 });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
    requestPayment: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, resourceId_1, name_1, email, phone, screenshot, request, admins, error_9;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 5, , 6]);
                    _a = req.body, resourceId_1 = _a.resourceId, name_1 = _a.name, email = _a.email, phone = _a.phone, screenshot = _a.screenshot;
                    if (!resourceId_1 || !name_1 || !email) {
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Missing required fields', code: 400 })];
                    }
                    return [4 /*yield*/, prisma_1.prisma.resourceRequest.create({
                            data: {
                                resourceId: resourceId_1,
                                name: name_1,
                                email: email,
                                phone: phone || null,
                                screenshot: screenshot || null,
                                status: 'PENDING',
                            },
                        })];
                case 1:
                    request = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({ where: { role: 'ADMIN' } })];
                case 2:
                    admins = _b.sent();
                    if (!(admins.length > 0)) return [3 /*break*/, 4];
                    return [4 /*yield*/, prisma_1.prisma.notification.createMany({
                            data: admins.map(function (a) { return ({
                                userId: a.id,
                                title: 'New Resource Request',
                                message: "".concat(name_1, " requested to download ").concat(resourceId_1),
                                link: '/admin/resource-requests',
                                type: 'RESOURCE_REQUEST',
                            }); }),
                        })];
                case 3:
                    _b.sent();
                    _b.label = 4;
                case 4:
                    res.status(201).json({ status: 'success', message: 'Request submitted', data: request });
                    return [3 /*break*/, 6];
                case 5:
                    error_9 = _b.sent();
                    console.error('REQUEST PAYMENT ERROR:', error_9);
                    res.status(500).json({ status: 'error', message: 'Failed to submit request', code: 500 });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
    // HANO: getAllRequests function
    getAllRequests: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var requests, error_10;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.resourceRequest.findMany({
                            include: { resource: true },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    requests = _a.sent();
                    res.json({ status: 'success', data: requests });
                    return [3 /*break*/, 3];
                case 2:
                    error_10 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch requests', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    // HANO: Approve request
    approveRequest: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var id, error_11;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    id = req.params.id;
                    return [4 /*yield*/, prisma_1.prisma.resourceRequest.update({
                            where: { id: id },
                            data: { status: 'APPROVED' },
                        })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Request approved' });
                    return [3 /*break*/, 3];
                case 2:
                    error_11 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to approve', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    // HANO: Reject request
    rejectRequest: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var id, error_12;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    id = req.params.id;
                    return [4 /*yield*/, prisma_1.prisma.resourceRequest.update({
                            where: { id: id },
                            data: { status: 'REJECTED' },
                        })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Request rejected' });
                    return [3 /*break*/, 3];
                case 2:
                    error_12 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to reject', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
};
