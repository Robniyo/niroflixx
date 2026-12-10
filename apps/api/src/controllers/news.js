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
exports.newsController = void 0;
var prisma_1 = require("../models/prisma");
var cleanData = function (data) {
    var cleaned = {};
    for (var _i = 0, _a = Object.keys(data); _i < _a.length; _i++) {
        var key = _a[_i];
        if (data[key] === '' || data[key] === null || data[key] === undefined)
            continue;
        cleaned[key] = data[key];
    }
    return cleaned;
};
function generateSlug(title) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString().slice(-4);
}
exports.newsController = {
    getAll: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, _b, page, _c, limit, status_1, search, skip, where, _d, news, total, error_1;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    _e.trys.push([0, 2, , 3]);
                    _a = req.query, _b = _a.page, page = _b === void 0 ? 1 : _b, _c = _a.limit, limit = _c === void 0 ? 12 : _c, status_1 = _a.status, search = _a.search;
                    skip = (Number(page) - 1) * Number(limit);
                    where = {};
                    if (status_1)
                        where.status = status_1;
                    if (search)
                        where.title = { contains: search };
                    return [4 /*yield*/, Promise.all([
                            prisma_1.prisma.news.findMany({ where: where, include: { category: true }, skip: skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
                            prisma_1.prisma.news.count({ where: where }),
                        ])];
                case 1:
                    _d = _e.sent(), news = _d[0], total = _d[1];
                    res.json({ status: 'success', data: news, pagination: { page: Number(page), limit: Number(limit), total: total, totalPages: Math.ceil(total / Number(limit)) } });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _e.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getBySlug: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var article, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.news.findUnique({ where: { slug: req.params.slug }, include: { category: true, tags: true } })];
                case 1:
                    article = _a.sent();
                    if (!article)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    res.json({ status: 'success', data: article });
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
        var article, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.news.findUnique({ where: { id: req.params.id } })];
                case 1:
                    article = _a.sent();
                    if (!article)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Not found', code: 404 })];
                    res.json({ status: 'success', data: article });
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
        var data, slug_1, article, users, e_1, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 8, , 9]);
                    data = cleanData(req.body);
                    slug_1 = data.title ? generateSlug(data.title) : 'article-' + Date.now();
                    return [4 /*yield*/, prisma_1.prisma.news.create({ data: __assign(__assign({}, data), { slug: slug_1 }) })];
                case 1:
                    article = _a.sent();
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 6, , 7]);
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({ select: { id: true } })];
                case 3:
                    users = _a.sent();
                    if (!(users.length > 0)) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.notification.createMany({
                            data: users.map(function (u) { return ({
                                userId: u.id,
                                title: 'New Article!',
                                message: "".concat(req.body.title, " \u2014 Read now!"),
                                link: "/news/".concat(slug_1),
                                type: 'NEWS',
                            }); }),
                        })];
                case 4:
                    _a.sent();
                    _a.label = 5;
                case 5: return [3 /*break*/, 7];
                case 6:
                    e_1 = _a.sent();
                    console.error('NOTIFICATION ERROR:', e_1);
                    return [3 /*break*/, 7];
                case 7:
                    res.status(201).json({ status: 'success', data: article });
                    return [3 /*break*/, 9];
                case 8:
                    error_4 = _a.sent();
                    console.error('NEWS CREATE ERROR:', error_4);
                    res.status(500).json({
                        status: 'error',
                        message: (error_4 === null || error_4 === void 0 ? void 0 : error_4.message) || 'Failed to create news',
                        code: 500,
                    });
                    return [3 /*break*/, 9];
                case 9: return [2 /*return*/];
            }
        });
    }); },
    update: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, article, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    data = cleanData(req.body);
                    return [4 /*yield*/, prisma_1.prisma.news.update({ where: { id: req.params.id }, data: data })];
                case 1:
                    article = _a.sent();
                    res.json({ status: 'success', data: article });
                    return [3 /*break*/, 3];
                case 2:
                    error_5 = _a.sent();
                    console.error('NEWS UPDATE ERROR:', error_5);
                    res.status(500).json({ status: 'error', message: (error_5 === null || error_5 === void 0 ? void 0 : error_5.message) || 'Failed', code: 500 });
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
                    return [4 /*yield*/, prisma_1.prisma.news.update({ where: { id: req.params.id }, data: { status: 'ARCHIVED' } })];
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
    // Bulk import for multiple news articles
    bulkImport: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var articles, imported, errors, _i, articles_1, item, data, slug, err_1, error_7;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 7, , 8]);
                    articles = req.body.articles;
                    if (!Array.isArray(articles) || articles.length === 0) {
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'articles array required', code: 400 })];
                    }
                    imported = 0;
                    errors = [];
                    _i = 0, articles_1 = articles;
                    _a.label = 1;
                case 1:
                    if (!(_i < articles_1.length)) return [3 /*break*/, 6];
                    item = articles_1[_i];
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 4, , 5]);
                    if (!item.title) {
                        errors.push({ title: item.title || 'Unknown', error: 'Title is required' });
                        return [3 /*break*/, 5];
                    }
                    data = cleanData(item);
                    slug = generateSlug(item.title);
                    return [4 /*yield*/, prisma_1.prisma.news.create({ data: __assign(__assign({}, data), { slug: slug }) })];
                case 3:
                    _a.sent();
                    imported++;
                    return [3 /*break*/, 5];
                case 4:
                    err_1 = _a.sent();
                    errors.push({ title: item.title || 'Unknown', error: err_1.message || 'Failed' });
                    return [3 /*break*/, 5];
                case 5:
                    _i++;
                    return [3 /*break*/, 1];
                case 6:
                    res.json({ status: 'success', message: "Imported ".concat(imported, " articles"), imported: imported, errors: errors });
                    return [3 /*break*/, 8];
                case 7:
                    error_7 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Bulk import failed', code: 500 });
                    return [3 /*break*/, 8];
                case 8: return [2 /*return*/];
            }
        });
    }); },
};
