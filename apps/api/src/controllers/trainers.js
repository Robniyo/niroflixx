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
exports.trainersController = void 0;
var prisma_1 = require("../models/prisma");
exports.trainersController = {
    getAll: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var trainers, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.trainer.findMany({
                            include: { user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } } },
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    trainers = _a.sent();
                    res.json({ status: 'success', data: trainers });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    create: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, firstName, lastName, email, phone, bio, skills, experience, bcrypt, password, user, trainer, error_2;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 4, , 5]);
                    _a = req.body, firstName = _a.firstName, lastName = _a.lastName, email = _a.email, phone = _a.phone, bio = _a.bio, skills = _a.skills, experience = _a.experience;
                    bcrypt = require('bcryptjs');
                    return [4 /*yield*/, bcrypt.hash('trainer123', 12)];
                case 1:
                    password = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.create({
                            data: {
                                firstName: firstName,
                                lastName: lastName,
                                email: email,
                                phone: phone || '',
                                username: email.split('@')[0],
                                password: password,
                                role: 'INSTRUCTOR',
                                status: 'ACTIVE',
                                emailVerified: true,
                                profile: { create: {} },
                            },
                        })];
                case 2:
                    user = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.trainer.create({
                            data: { userId: user.id, bio: bio, skills: skills, experience: experience },
                            include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
                        })];
                case 3:
                    trainer = _b.sent();
                    res.status(201).json({ status: 'success', message: 'Trainer created', data: trainer });
                    return [3 /*break*/, 5];
                case 4:
                    error_2 = _b.sent();
                    console.error(error_2);
                    res.status(500).json({ status: 'error', message: 'Failed to create trainer', code: 500 });
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
    update: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, bio, skills, experience, status_1, trainer, error_3;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    _a = req.body, bio = _a.bio, skills = _a.skills, experience = _a.experience, status_1 = _a.status;
                    return [4 /*yield*/, prisma_1.prisma.trainer.update({
                            where: { id: req.params.id },
                            data: { bio: bio, skills: skills, experience: experience, status: status_1 },
                            include: { user: { select: { firstName: true, lastName: true, email: true } } },
                        })];
                case 1:
                    trainer = _b.sent();
                    res.json({ status: 'success', data: trainer });
                    return [3 /*break*/, 3];
                case 2:
                    error_3 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    delete: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.trainer.update({ where: { id: req.params.id }, data: { status: 'INACTIVE' } })];
                case 1:
                    _a.sent();
                    res.json({ status: 'success', message: 'Trainer deactivated' });
                    return [3 /*break*/, 3];
                case 2:
                    error_4 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
};
