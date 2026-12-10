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
exports.authController = void 0;
var prisma_1 = require("../models/prisma");
var bcryptjs_1 = require("bcryptjs");
var jsonwebtoken_1 = require("jsonwebtoken");
var config_1 = require("../config");
var email_1 = require("../services/email");
var generateTokens = function (userId) {
    var token = jsonwebtoken_1.default.sign({ userId: userId }, config_1.config.jwtSecret, { expiresIn: config_1.config.jwtExpiresIn });
    var refreshToken = jsonwebtoken_1.default.sign({ userId: userId }, config_1.config.jwtRefreshSecret, { expiresIn: config_1.config.jwtRefreshExpiresIn });
    return { token: token, refreshToken: refreshToken };
};
exports.authController = {
    register: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, firstName, lastName, username, email, password, existing, hashedPassword, user, _b, token, refreshToken, error_1;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 5, , 6]);
                    _a = req.body, firstName = _a.firstName, lastName = _a.lastName, username = _a.username, email = _a.email, password = _a.password;
                    return [4 /*yield*/, prisma_1.prisma.user.findFirst({ where: { OR: [{ email: email }, { username: username }] } })];
                case 1:
                    existing = _c.sent();
                    if (existing)
                        return [2 /*return*/, res.status(409).json({ status: 'error', message: 'Email or username already exists', code: 409 })];
                    return [4 /*yield*/, bcryptjs_1.default.hash(password, config_1.config.bcryptRounds)];
                case 2:
                    hashedPassword = _c.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.create({
                            data: { firstName: firstName, lastName: lastName, username: username, email: email, password: hashedPassword, role: 'USER', status: 'ACTIVE', profile: { create: {} } },
                        })];
                case 3:
                    user = _c.sent();
                    _b = generateTokens(user.id), token = _b.token, refreshToken = _b.refreshToken;
                    return [4 /*yield*/, prisma_1.prisma.session.create({ data: { userId: user.id, token: token, refreshToken: refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } })];
                case 4:
                    _c.sent();
                    res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'none', maxAge: 24 * 60 * 60 * 1000, path: '/' });
                    email_1.emailService.sendWelcome(email, firstName).catch(function (e) { return console.error('Email failed:', e); });
                    res.status(201).json({ status: 'success', message: 'Account created', data: { id: user.id, firstName: firstName, lastName: lastName, email: email, role: user.role } });
                    return [3 /*break*/, 6];
                case 5:
                    error_1 = _c.sent();
                    res.status(500).json({ status: 'error', message: 'Registration failed', code: 500 });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
    login: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, email, password, user, _b, _c, token, refreshToken, error_2;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    _d.trys.push([0, 6, , 7]);
                    _a = req.body, email = _a.email, password = _a.password;
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { email: email }, include: { profile: true } })];
                case 1:
                    user = _d.sent();
                    _b = !user;
                    if (_b) return [3 /*break*/, 3];
                    return [4 /*yield*/, bcryptjs_1.default.compare(password, user.password)];
                case 2:
                    _b = !(_d.sent());
                    _d.label = 3;
                case 3:
                    if (_b)
                        return [2 /*return*/, res.status(401).json({ status: 'error', message: 'Invalid email or password', code: 401 })];
                    if (user.status === 'SUSPENDED' || user.status === 'DELETED')
                        return [2 /*return*/, res.status(403).json({ status: 'error', message: 'Account suspended or deleted', code: 403 })];
                    _c = generateTokens(user.id), token = _c.token, refreshToken = _c.refreshToken;
                    return [4 /*yield*/, prisma_1.prisma.session.create({ data: { userId: user.id, token: token, refreshToken: refreshToken, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } })];
                case 4:
                    _d.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } })];
                case 5:
                    _d.sent();
                    res.cookie('token', token, { httpOnly: true, secure: true, sameSite: 'none', maxAge: 24 * 60 * 60 * 1000, path: '/' });
                    res.json({ status: 'success', message: 'Login successful', data: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role, profile: user.profile } });
                    return [3 /*break*/, 7];
                case 6:
                    error_2 = _d.sent();
                    res.status(500).json({ status: 'error', message: 'Login failed', code: 500 });
                    return [3 /*break*/, 7];
                case 7: return [2 /*return*/];
            }
        });
    }); },
    logout: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            res.clearCookie('token', { path: '/', secure: true, sameSite: 'none' });
            res.json({ status: 'success', message: 'Logged out' });
            return [2 /*return*/];
        });
    }); },
    forgotPassword: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var email, user, resetToken, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    email = req.body.email;
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { email: email } })];
                case 1:
                    user = _a.sent();
                    if (!user) {
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'No account found with this email address', code: 404 })];
                    }
                    resetToken = jsonwebtoken_1.default.sign({ userId: user.id }, config_1.config.jwtSecret, { expiresIn: '1h' });
                    email_1.emailService.sendPasswordReset(email, resetToken).catch(function (e) { return console.error('Email failed:', e); });
                    res.json({ status: 'success', message: 'Reset link sent to your email' });
                    return [3 /*break*/, 3];
                case 2:
                    error_3 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    resetPassword: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, token, password, decoded, hashedPassword, error_4;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 3, , 4]);
                    _a = req.body, token = _a.token, password = _a.password;
                    decoded = jsonwebtoken_1.default.verify(token, config_1.config.jwtSecret);
                    return [4 /*yield*/, bcryptjs_1.default.hash(password, config_1.config.bcryptRounds)];
                case 1:
                    hashedPassword = _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: decoded.userId }, data: { password: hashedPassword } })];
                case 2:
                    _b.sent();
                    res.json({ status: 'success', message: 'Password reset successful' });
                    return [3 /*break*/, 4];
                case 3:
                    error_4 = _b.sent();
                    res.status(400).json({ status: 'error', message: 'Invalid or expired token', code: 400 });
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    me: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, user, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    userId = req.userId;
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({
                            where: { id: userId },
                            select: { id: true, firstName: true, lastName: true, username: true, email: true, phone: true, role: true, status: true, avatar: true, lastLogin: true, createdAt: true, profile: true },
                        })];
                case 1:
                    user = _a.sent();
                    if (!user)
                        return [2 /*return*/, res.status(404).json({ status: 'error', message: 'User not found', code: 404 })];
                    res.json({ status: 'success', data: user });
                    return [3 /*break*/, 3];
                case 2:
                    error_5 = _a.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to get user', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    updateMe: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var userId, _a, firstName, lastName, phone, data, user, error_6;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    userId = req.userId;
                    _a = req.body, firstName = _a.firstName, lastName = _a.lastName, phone = _a.phone;
                    data = {};
                    if (firstName !== undefined)
                        data.firstName = firstName;
                    if (lastName !== undefined)
                        data.lastName = lastName;
                    if (phone !== undefined)
                        data.phone = phone;
                    return [4 /*yield*/, prisma_1.prisma.user.update({
                            where: { id: userId },
                            data: data,
                            select: { id: true, firstName: true, lastName: true, email: true, phone: true, role: true, status: true, avatar: true, lastLogin: true, createdAt: true, profile: true },
                        })];
                case 1:
                    user = _b.sent();
                    res.json({ status: 'success', data: user });
                    return [3 /*break*/, 3];
                case 2:
                    error_6 = _b.sent();
                    res.status(500).json({ status: 'error', message: 'Failed to update profile', code: 500 });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    googleLogin: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var idToken, OAuth2Client, client, ticket, payload, email, given_name, family_name, picture, googleId, user, username, _a, token, refreshToken, error_7;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 11, , 12]);
                    idToken = req.body.idToken;
                    return [4 /*yield*/, Promise.resolve().then(function () { return require('google-auth-library'); })];
                case 1:
                    OAuth2Client = (_b.sent()).OAuth2Client;
                    client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
                    return [4 /*yield*/, client.verifyIdToken({
                            idToken: idToken,
                            audience: process.env.GOOGLE_CLIENT_ID,
                        })];
                case 2:
                    ticket = _b.sent();
                    payload = ticket.getPayload();
                    if (!payload || !payload.email) {
                        return [2 /*return*/, res.status(400).json({ status: 'error', message: 'Invalid Google token', code: 400 })];
                    }
                    email = payload.email, given_name = payload.given_name, family_name = payload.family_name, picture = payload.picture, googleId = payload.sub;
                    return [4 /*yield*/, prisma_1.prisma.user.findFirst({
                            where: { OR: [{ googleId: googleId }, { email: email }] },
                        })];
                case 3:
                    user = _b.sent();
                    if (!user) return [3 /*break*/, 6];
                    if (!!user.googleId) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.user.update({
                            where: { id: user.id },
                            data: { googleId: googleId, avatar: picture || user.avatar, emailVerified: true },
                        })];
                case 4:
                    user = _b.sent();
                    _b.label = 5;
                case 5: return [3 /*break*/, 8];
                case 6:
                    username = email.split('@')[0] + '_' + Date.now().toString().slice(-4);
                    return [4 /*yield*/, prisma_1.prisma.user.create({
                            data: {
                                firstName: given_name || 'Google',
                                lastName: family_name || 'User',
                                username: username,
                                email: email,
                                googleId: googleId,
                                avatar: picture,
                                emailVerified: true,
                                password: null,
                                role: 'USER',
                                status: 'ACTIVE',
                                profile: { create: {} },
                            },
                        })];
                case 7:
                    user = _b.sent();
                    _b.label = 8;
                case 8:
                    _a = generateTokens(user.id), token = _a.token, refreshToken = _a.refreshToken;
                    return [4 /*yield*/, prisma_1.prisma.session.create({
                            data: {
                                userId: user.id,
                                token: token,
                                refreshToken: refreshToken,
                                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                            },
                        })];
                case 9:
                    _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } })];
                case 10:
                    _b.sent();
                    res.cookie('token', token, {
                        httpOnly: true,
                        secure: true,
                        sameSite: 'none',
                        maxAge: 24 * 60 * 60 * 1000,
                        path: '/',
                    });
                    res.json({
                        status: 'success',
                        message: 'Google login successful',
                        data: {
                            id: user.id,
                            firstName: user.firstName,
                            lastName: user.lastName,
                            email: user.email,
                            role: user.role,
                            avatar: user.avatar,
                        },
                    });
                    return [3 /*break*/, 12];
                case 11:
                    error_7 = _b.sent();
                    console.error('GOOGLE LOGIN ERROR:', error_7);
                    res.status(500).json({ status: 'error', message: 'Google login failed', code: 500 });
                    return [3 /*break*/, 12];
                case 12: return [2 /*return*/];
            }
        });
    }); },
    googleCallback: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var code, frontendUrl, OAuth2Client, backendUrl, client, tokens, ticket, payload, email, given_name, family_name, picture, googleId, user, username, _a, token, refreshToken, error_8;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 11, , 12]);
                    code = req.query.code;
                    frontendUrl = process.env.FRONTEND_URL || 'https://fscholars.online';
                    if (!code) {
                        return [2 /*return*/, res.redirect("".concat(frontendUrl, "/login?error=google_failed"))];
                    }
                    OAuth2Client = require('google-auth-library').OAuth2Client;
                    backendUrl = process.env.BACKEND_URL || 'https://niroflixx.onrender.com';
                    client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, "".concat(backendUrl, "/api/v1/auth/google/callback"));
                    return [4 /*yield*/, client.getToken(code)];
                case 1:
                    tokens = (_b.sent()).tokens;
                    return [4 /*yield*/, client.verifyIdToken({
                            idToken: tokens.id_token,
                            audience: process.env.GOOGLE_CLIENT_ID,
                        })];
                case 2:
                    ticket = _b.sent();
                    payload = ticket.getPayload();
                    if (!payload || !payload.email) {
                        return [2 /*return*/, res.redirect("".concat(frontendUrl, "/login?error=invalid_token"))];
                    }
                    email = payload.email, given_name = payload.given_name, family_name = payload.family_name, picture = payload.picture, googleId = payload.sub;
                    return [4 /*yield*/, prisma_1.prisma.user.findFirst({
                            where: { OR: [{ googleId: googleId }, { email: email }] },
                        })];
                case 3:
                    user = _b.sent();
                    if (!user) return [3 /*break*/, 6];
                    if (!!user.googleId) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.user.update({
                            where: { id: user.id },
                            data: { googleId: googleId, avatar: picture || user.avatar, emailVerified: true },
                        })];
                case 4:
                    user = _b.sent();
                    _b.label = 5;
                case 5: return [3 /*break*/, 8];
                case 6:
                    username = email.split('@')[0] + '_' + Date.now().toString().slice(-4);
                    return [4 /*yield*/, prisma_1.prisma.user.create({
                            data: {
                                firstName: given_name || 'Google',
                                lastName: family_name || 'User',
                                username: username,
                                email: email,
                                googleId: googleId,
                                avatar: picture,
                                emailVerified: true,
                                password: null,
                                role: 'USER',
                                status: 'ACTIVE',
                                profile: { create: {} },
                            },
                        })];
                case 7:
                    user = _b.sent();
                    _b.label = 8;
                case 8:
                    _a = generateTokens(user.id), token = _a.token, refreshToken = _a.refreshToken;
                    return [4 /*yield*/, prisma_1.prisma.session.create({
                            data: {
                                userId: user.id,
                                token: token,
                                refreshToken: refreshToken,
                                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                            },
                        })];
                case 9:
                    _b.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } })];
                case 10:
                    _b.sent();
                    res.cookie('token', token, {
                        httpOnly: true,
                        secure: true,
                        sameSite: 'none',
                        maxAge: 24 * 60 * 60 * 1000,
                        path: '/',
                    });
                    // Subiza kuri FRONTEND_URL gusa
                    return [2 /*return*/, res.redirect("".concat(frontendUrl))];
                case 11:
                    error_8 = _b.sent();
                    console.error('GOOGLE CALLBACK ERROR:', error_8);
                    return [2 /*return*/, res.redirect("".concat(process.env.FRONTEND_URL || 'https://fscholars.online', "/login?error=google_failed"))];
                case 12: return [2 /*return*/];
            }
        });
    }); },
};
