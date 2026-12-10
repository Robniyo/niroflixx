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
exports.adminMessagesController = void 0;
var prisma_1 = require("../models/prisma");
var fail = function (res, code, message) {
    return res.status(code).json({ status: 'error', message: message, code: code });
};
exports.adminMessagesController = {
    list: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var messages, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 500 })];
                case 1:
                    messages = _a.sent();
                    res.json({ status: 'success', data: messages });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    console.error('LIST MESSAGES ERROR:', error_1);
                    fail(res, 500, 'Failed to load messages');
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    unreadCount: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var count, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.count({ where: { isRead: false } })];
                case 1:
                    count = _a.sent();
                    res.json({ status: 'success', data: { count: count } });
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _a.sent();
                    console.error('UNREAD COUNT ERROR:', error_2);
                    fail(res, 500, 'Failed to count messages');
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    update: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var data, existing, message, error_3;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 3, , 4]);
                    data = {};
                    if (typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.isRead) === 'boolean')
                        data.isRead = req.body.isRead;
                    if (typeof ((_b = req.body) === null || _b === void 0 ? void 0 : _b.replied) === 'boolean')
                        data.replied = req.body.replied;
                    if (Object.keys(data).length === 0)
                        return [2 /*return*/, fail(res, 400, 'Nothing to update.')];
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.findUnique({ where: { id: req.params.id }, select: { id: true } })];
                case 1:
                    existing = _c.sent();
                    if (!existing)
                        return [2 /*return*/, fail(res, 404, 'Message not found.')];
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.update({ where: { id: req.params.id }, data: data })];
                case 2:
                    message = _c.sent();
                    res.json({ status: 'success', data: message });
                    return [3 /*break*/, 4];
                case 3:
                    error_3 = _c.sent();
                    console.error('UPDATE MESSAGE ERROR:', error_3);
                    fail(res, 500, 'Failed to update the message');
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    markAllRead: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var result, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.updateMany({ where: { isRead: false }, data: { isRead: true } })];
                case 1:
                    result = _a.sent();
                    res.json({ status: 'success', data: { updated: result.count } });
                    return [3 /*break*/, 3];
                case 2:
                    error_4 = _a.sent();
                    console.error('MARK ALL READ ERROR:', error_4);
                    fail(res, 500, 'Failed to update messages');
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    remove: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var existing, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.findUnique({ where: { id: req.params.id }, select: { id: true } })];
                case 1:
                    existing = _a.sent();
                    if (!existing)
                        return [2 /*return*/, fail(res, 404, 'Message not found.')];
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.delete({ where: { id: req.params.id } })];
                case 2:
                    _a.sent();
                    res.json({ status: 'success', message: 'Message deleted' });
                    return [3 /*break*/, 4];
                case 3:
                    error_5 = _a.sent();
                    console.error('DELETE MESSAGE ERROR:', error_5);
                    fail(res, 500, 'Failed to delete the message');
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
};
