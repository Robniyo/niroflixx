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
exports.opportunitiesController = void 0;
var prisma_1 = require("../models/prisma");
function getComputedStatus(deadline) {
    if (!deadline)
        return 'OPEN';
    var now = new Date();
    var d = new Date(deadline);
    if (d < now)
        return 'CLOSED';
    var threeDays = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    if (d <= threeDays)
        return 'CLOSING_SOON';
    return 'OPEN';
}
exports.opportunitiesController = {
    getAll: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, _b, page, _c, limit, type, status_1, country, search, educationLevel, computedStatus_1, skip, where, _d, allOpportunities, total, data, paginatedData, error_1;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    _e.trys.push([0, 2, , 3]);
                    _a = req.query, _b = _a.page, page = _b === void 0 ? 1 : _b, _c = _a.limit, limit = _c === void 0 ? 12 : _c, type = _a.type, status_1 = _a.status, country = _a.country, search = _a.search, educationLevel = _a.educationLevel, computedStatus_1 = _a.computedStatus;
                    skip = (Number(page) - 1) * Number(limit);
                    where = {};
                    if (type)
                        where.type = type;
                    if (status_1)
                        where.status = status_1;
                    if (country)
                        where.country = { contains: country, mode: 'insensitive' };
                    if (educationLevel)
                        where.educationLevel = educationLevel;
                    if (search)
                        where.title = { contains: search, mode: 'insensitive' };
                    return [4 /*yield*/, Promise.all([
                            prisma_1.prisma.opportunity.findMany({ where: where, include: { category: true }, orderBy: { createdAt: 'desc' } }),
                            prisma_1.prisma.opportunity.count({ where: where }),
                        ])];
                case 1:
                    _d = _e.sent(), allOpportunities = _d[0], total = _d[1];
                    data = allOpportunities.map(function (opp) { return (__assign(__assign({}, opp), { computedStatus: getComputedStatus(opp.deadline) })); });
                    if (computedStatus_1) {
                        data = data.filter(function (opp) { return opp.computedStatus === computedStatus_1; });
                        total = data.length;
                    }
                    paginatedData = data.slice(skip, skip + Number(limit));
                    res.json({
                        status: 'success',
                        data: paginatedData,
                        pagination: { page: Number(page), limit: Number(limit), total: total, totalPages: Math.ceil(total / Number(limit)) },
                    });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _e.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch opportunities', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    getById: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var opportunity, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.opportunity.findUnique({ where: { id: req.params.id }, include: { category: true, tags: true } })];
                case 1:
                    opportunity = _a.sent();
                    if (!opportunity)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'Opportunity not found', code: 404 })];
                    res.json({ status: 'success', data: __assign(__assign({}, opportunity), { computedStatus: getComputedStatus(opportunity.deadline) }) });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to fetch opportunity', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    create: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, opportunity_1, users, e_1, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 8, , 9]);
                    data = __assign({}, req.body);
                    if (data.deadline && data.deadline !== '')
                        data.deadline = new Date(data.deadline);
                    else
                        delete data.deadline;
                    if (data.assistancePrice !== undefined)
                        data.assistancePrice = Number(data.assistancePrice);
                    return [4 /*yield*/, prisma_1.prisma.opportunity.create({ data: data })];
                case 1:
                    opportunity_1 = _a.sent();
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 6, , 7]);
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({ select: { id: true } })];
                case 3:
                    users = _a.sent();
                    if (!(users.length > 0)) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.notification.createMany({
                            data: users.map(function (u) { return ({ userId: u.id, title: 'New Opportunity!', message: "".concat(req.body.title, " has been posted."), link: "/opportunities/".concat(opportunity_1.id), type: 'OPPORTUNITY' }); }),
                        })];
                case 4:
                    _a.sent();
                    _a.label = 5;
                case 5: return [3 /*break*/, 7];
                case 6:
                    e_1 = _a.sent();
                    return [3 /*break*/, 7];
                case 7:
                    res.status(201).json({ status: 'success', message: 'Opportunity created', data: opportunity_1 });
                    return [3 /*break*/, 9];
                case 8:
                    error_3 = _a.sent();
                    console.error('OPPORTUNITY CREATE ERROR:', error_3);
                    res.status(500).json({ status: 'error', message: 'Failed to create opportunity', code: 500 });
                    return [3 /*break*/, 9];
                case 9: return [2 /*return*/];
            }
        });
    }); },
    update: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, opportunity, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    data = __assign({}, req.body);
                    if (data.deadline && data.deadline !== '')
                        data.deadline = new Date(data.deadline);
                    else
                        delete data.deadline;
                    // Clean data to avoid Prisma errors
                    delete data.id;
                    delete data.createdAt;
                    delete data.updatedAt;
                    delete data.computedStatus;
                    delete data.category;
                    delete data.tags;
                    delete data.applications;
                    delete data.bookmarks;
                    delete data.views;
                    delete data.publishedAt;
                    if (data.assistancePrice !== undefined)
                        data.assistancePrice = Number(data.assistancePrice);
                    return [4 /*yield*/, prisma_1.prisma.opportunity.update({ where: { id: req.params.id }, data: data })];
                case 1:
                    opportunity = _a.sent();
                    res.json({ status: 'success', message: 'Opportunity updated', data: opportunity });
                    return [3 /*break*/, 3];
                case 2:
                    error_4 = _a.sent();
                    console.error('OPPORTUNITY UPDATE ERROR:', error_4);
                    res.status(500).json({ status: 'error', message: 'Failed to update opportunity', code: 500 });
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
                    return [4 /*yield*/, prisma_1.prisma.opportunity.update({ where: { id: req.params.id }, data: { status: 'ARCHIVED' } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Opportunity archived' });
                    return [3 /*break*/, 3];
                case 2:
                    error_5 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to delete opportunity', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
};
