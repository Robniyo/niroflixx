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
exports.contactController = void 0;
var prisma_1 = require("../models/prisma");
var clean = function (v, max) { return String(v !== null && v !== void 0 ? v : '').trim().slice(0, max); };
var isEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); };
exports.contactController = {
    send: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var name_1, email, phone, subject, message, recent, error_1;
        var _a, _b, _c, _d, _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    _f.trys.push([0, 4, , 5]);
                    name_1 = clean((_a = req.body) === null || _a === void 0 ? void 0 : _a.name, 100);
                    email = clean((_b = req.body) === null || _b === void 0 ? void 0 : _b.email, 150).toLowerCase();
                    phone = clean((_c = req.body) === null || _c === void 0 ? void 0 : _c.phone, 30);
                    subject = clean((_d = req.body) === null || _d === void 0 ? void 0 : _d.subject, 120) || 'General question';
                    message = clean((_e = req.body) === null || _e === void 0 ? void 0 : _e.message, 5000);
                    if (name_1.length < 2)
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Please enter your name.', code: 400 })];
                    if (!isEmail(email))
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Please enter a valid email address.', code: 400 })];
                    if (message.length < 10)
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Please write a little more in your message.', code: 400 })];
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.findFirst({
                            where: { email: email, message: message, createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) } },
                            select: { id: true },
                        })];
                case 1:
                    recent = _f.sent();
                    if (!!recent) return [3 /*break*/, 3];
                    return [4 /*yield*/, prisma_1.prisma.contactMessage.create({
                            data: { name: name_1, email: email, phone: phone || null, subject: subject, message: message },
                        })];
                case 2:
                    _f.sent();
                    _f.label = 3;
                case 3:
                    res.status(201).json({ status: 'success', message: 'Message sent' });
                    return [3 /*break*/, 5];
                case 4:
                    error_1 = _f.sent();
                    console.error('CONTACT SEND ERROR:', error_1);
                    res.status(500).json({ status: 'error', message: 'We could not send your message. Please try again.', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
};
