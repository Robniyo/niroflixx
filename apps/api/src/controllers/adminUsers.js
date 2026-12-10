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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminUsersController = void 0;
var bcryptjs_1 = require("bcryptjs");
var prisma_1 = require("../models/prisma");
var config_1 = require("../config");
/*
  User management rules (all checked here on the server, so nobody can skip them):

  - Only ONE Super Admin exists. That account cannot be changed, suspended, removed or
    deleted by anyone, including the Super Admin.
  - Only the Super Admin can add users, make someone an Admin, or touch an Admin.
  - An Admin can manage Users and Content Managers only (role, suspend, remove).
  - Nobody can change their own account from this screen.
  - "Remove" closes an account and can be undone. "Delete permanently" is Super Admin only
    and only works on accounts that were removed first.
*/
var ASSIGNABLE_BY_ADMIN = ['USER', 'CANDIDATE', 'INSTRUCTOR', 'CONTENT_MANAGER'];
var ASSIGNABLE_BY_SUPER = __spreadArray(__spreadArray([], ASSIGNABLE_BY_ADMIN, true), ['ADMIN'], false);
var userFields = {
    id: true, firstName: true, lastName: true, email: true, phone: true,
    role: true, status: true, avatar: true, lastLogin: true, createdAt: true,
};
var fail = function (res, code, message) {
    return res.status(code).json({ status: 'error', message: message, code: code });
};
var isEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); };
// returns a reason when the actor may NOT manage the target, or null when allowed
function whyNotAllowed(actorId, actorRole, target) {
    if (target.role === 'SUPER_ADMIN')
        return 'The Super Admin account is protected and cannot be changed.';
    if (target.id === actorId)
        return 'You cannot change your own account here.';
    if (actorRole === 'SUPER_ADMIN')
        return null;
    if (actorRole === 'ADMIN') {
        return target.role === 'ADMIN' ? 'Admins cannot manage other Admins. Only the Super Admin can.' : null;
    }
    return 'You do not have permission to manage users.';
}
function findTarget(id) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            return [2 /*return*/, prisma_1.prisma.user.findUnique({ where: { id: id }, select: { id: true, role: true, status: true, email: true } })];
        });
    });
}
function endSessions(userId) {
    return __awaiter(this, void 0, void 0, function () {
        var e_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.session.deleteMany({ where: { userId: userId } })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_1 = _a.sent();
                    console.error('Could not end sessions for', userId, e_1);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
exports.adminUsersController = {
    list: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var actorRole, where, users, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    actorRole = req.userRole;
                    where = {};
                    // only the Super Admin can see the Super Admin account
                    if (actorRole !== 'SUPER_ADMIN')
                        where.role = { not: 'SUPER_ADMIN' };
                    return [4 /*yield*/, prisma_1.prisma.user.findMany({
                            where: where,
                            select: userFields,
                            orderBy: { createdAt: 'desc' },
                        })];
                case 1:
                    users = _a.sent();
                    res.json({ status: 'success', data: users });
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    console.error('LIST USERS ERROR:', error_1);
                    fail(res, 500, 'Failed to fetch users');
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    create: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var firstName, lastName, email, phone, password, role, existing, base, username, i, taken, hashed, user, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 8, , 9]);
                    firstName = String(req.body.firstName || '').trim();
                    lastName = String(req.body.lastName || '').trim();
                    email = String(req.body.email || '').trim().toLowerCase();
                    phone = String(req.body.phone || '').trim();
                    password = String(req.body.password || '');
                    role = String(req.body.role || 'USER');
                    if (!firstName || !lastName)
                        return [2 /*return*/, fail(res, 400, 'First and last name are required.')];
                    if (!isEmail(email))
                        return [2 /*return*/, fail(res, 400, 'Please enter a valid email address.')];
                    if (password.length < 8)
                        return [2 /*return*/, fail(res, 400, 'The password must be at least 8 characters long.')];
                    if (role === 'SUPER_ADMIN')
                        return [2 /*return*/, fail(res, 403, 'There can only be one Super Admin.')];
                    if (!ASSIGNABLE_BY_SUPER.includes(role))
                        return [2 /*return*/, fail(res, 400, 'Invalid role.')];
                    return [4 /*yield*/, prisma_1.prisma.user.findUnique({ where: { email: email } })];
                case 1:
                    existing = _a.sent();
                    if (existing)
                        return [2 /*return*/, fail(res, 409, 'A user with this email already exists.')];
                    base = email.split('@')[0].replace(/[^a-z0-9_]/g, '').slice(0, 20) || 'user';
                    username = "".concat(base, "_").concat(Math.floor(1000 + Math.random() * 9000));
                    i = 0;
                    _a.label = 2;
                case 2:
                    if (!(i < 5)) return [3 /*break*/, 5];
                    return [4 /*yield*/, prisma_1.prisma.user.findFirst({ where: { username: username }, select: { id: true } })];
                case 3:
                    taken = _a.sent();
                    if (!taken)
                        return [3 /*break*/, 5];
                    username = "".concat(base, "_").concat(Math.floor(1000 + Math.random() * 9000));
                    _a.label = 4;
                case 4:
                    i++;
                    return [3 /*break*/, 2];
                case 5: return [4 /*yield*/, bcryptjs_1.default.hash(password, config_1.config.bcryptRounds)];
                case 6:
                    hashed = _a.sent();
                    return [4 /*yield*/, prisma_1.prisma.user.create({
                            data: {
                                firstName: firstName,
                                lastName: lastName,
                                email: email,
                                username: username,
                                phone: phone || null,
                                password: hashed,
                                role: role,
                                status: 'ACTIVE',
                                emailVerified: true,
                                profile: { create: {} },
                            },
                            select: userFields,
                        })];
                case 7:
                    user = _a.sent();
                    res.status(201).json({ status: 'success', message: 'User created', data: user });
                    return [3 /*break*/, 9];
                case 8:
                    error_2 = _a.sent();
                    console.error('CREATE USER ERROR:', error_2);
                    fail(res, 500, 'Failed to create user');
                    return [3 /*break*/, 9];
                case 9: return [2 /*return*/];
            }
        });
    }); },
    updateRole: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var actorId, actorRole, role, target, why, allowed, user, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    actorId = req.userId;
                    actorRole = req.userRole;
                    role = String(req.body.role || '');
                    return [4 /*yield*/, findTarget(req.params.id)];
                case 1:
                    target = _a.sent();
                    if (!target)
                        return [2 /*return*/, fail(res, 404, 'User not found.')];
                    why = whyNotAllowed(actorId, actorRole, target);
                    if (why)
                        return [2 /*return*/, fail(res, 403, why)];
                    if (target.status === 'DELETED')
                        return [2 /*return*/, fail(res, 400, 'Restore this account before changing its role.')];
                    if (role === 'SUPER_ADMIN')
                        return [2 /*return*/, fail(res, 403, 'There can only be one Super Admin.')];
                    if (role === 'ADMIN' && actorRole !== 'SUPER_ADMIN')
                        return [2 /*return*/, fail(res, 403, 'Only the Super Admin can make someone an Admin.')];
                    allowed = actorRole === 'SUPER_ADMIN' ? ASSIGNABLE_BY_SUPER : ASSIGNABLE_BY_ADMIN;
                    if (!allowed.includes(role))
                        return [2 /*return*/, fail(res, 400, 'Invalid role.')];
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: target.id }, data: { role: role }, select: userFields })];
                case 2:
                    user = _a.sent();
                    res.json({ status: 'success', message: 'Role updated', data: user });
                    return [3 /*break*/, 4];
                case 3:
                    error_3 = _a.sent();
                    console.error('UPDATE ROLE ERROR:', error_3);
                    fail(res, 500, 'Failed to update role');
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    updateStatus: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var actorId, actorRole, status_1, target, why, user, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 5, , 6]);
                    actorId = req.userId;
                    actorRole = req.userRole;
                    status_1 = String(req.body.status || '');
                    if (!['ACTIVE', 'SUSPENDED'].includes(status_1))
                        return [2 /*return*/, fail(res, 400, 'Invalid status.')];
                    return [4 /*yield*/, findTarget(req.params.id)];
                case 1:
                    target = _a.sent();
                    if (!target)
                        return [2 /*return*/, fail(res, 404, 'User not found.')];
                    why = whyNotAllowed(actorId, actorRole, target);
                    if (why)
                        return [2 /*return*/, fail(res, 403, why)];
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: target.id }, data: { status: status_1 }, select: userFields })];
                case 2:
                    user = _a.sent();
                    if (!(status_1 === 'SUSPENDED')) return [3 /*break*/, 4];
                    return [4 /*yield*/, endSessions(target.id)];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    res.json({ status: 'success', message: status_1 === 'ACTIVE' ? 'User reactivated' : 'User suspended', data: user });
                    return [3 /*break*/, 6];
                case 5:
                    error_4 = _a.sent();
                    console.error('UPDATE STATUS ERROR:', error_4);
                    fail(res, 500, 'Failed to update status');
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); },
    // "Remove": closes the account but keeps the data, so it can be restored
    remove: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var actorId, actorRole, target, why, user, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 4, , 5]);
                    actorId = req.userId;
                    actorRole = req.userRole;
                    return [4 /*yield*/, findTarget(req.params.id)];
                case 1:
                    target = _a.sent();
                    if (!target)
                        return [2 /*return*/, fail(res, 404, 'User not found.')];
                    why = whyNotAllowed(actorId, actorRole, target);
                    if (why)
                        return [2 /*return*/, fail(res, 403, why)];
                    if (target.status === 'DELETED')
                        return [2 /*return*/, fail(res, 400, 'This account is already removed.')];
                    return [4 /*yield*/, prisma_1.prisma.user.update({ where: { id: target.id }, data: { status: 'DELETED' }, select: userFields })];
                case 2:
                    user = _a.sent();
                    return [4 /*yield*/, endSessions(target.id)];
                case 3:
                    _a.sent();
                    res.json({ status: 'success', message: 'User removed', data: user });
                    return [3 /*break*/, 5];
                case 4:
                    error_5 = _a.sent();
                    console.error('REMOVE USER ERROR:', error_5);
                    fail(res, 500, 'Failed to remove user');
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); },
    // Super Admin only, and only for accounts that were removed first
    deletePermanently: function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var actorId, actorRole, target, why, id_1, statements, error_6;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    actorId = req.userId;
                    actorRole = req.userRole;
                    if (actorRole !== 'SUPER_ADMIN')
                        return [2 /*return*/, fail(res, 403, 'Only the Super Admin can delete accounts permanently.')];
                    return [4 /*yield*/, findTarget(req.params.id)];
                case 1:
                    target = _a.sent();
                    if (!target)
                        return [2 /*return*/, fail(res, 404, 'User not found.')];
                    why = whyNotAllowed(actorId, actorRole, target);
                    if (why)
                        return [2 /*return*/, fail(res, 403, why)];
                    if (target.status !== 'DELETED')
                        return [2 /*return*/, fail(res, 400, 'Remove the account first, then you can delete it permanently.')];
                    id_1 = target.id;
                    statements = [
                        "DELETE FROM \"attendance\" WHERE \"userId\" = $1",
                        "DELETE FROM \"applications\" WHERE \"userId\" = $1",
                        "DELETE FROM \"bookmarks\" WHERE \"userId\" = $1",
                        "DELETE FROM \"downloads\" WHERE \"userId\" = $1",
                        "DELETE FROM \"enrollments\" WHERE \"userId\" = $1",
                        "DELETE FROM \"notifications\" WHERE \"userId\" = $1",
                        "DELETE FROM \"reviews\" WHERE \"userId\" = $1",
                        "DELETE FROM \"sessions\" WHERE \"userId\" = $1",
                        "DELETE FROM \"messages\" WHERE \"senderId\" = $1 OR \"receiverId\" = $1",
                        "DELETE FROM \"service_requests\" WHERE \"userId\" = $1",
                        "DELETE FROM \"support_tickets\" WHERE \"userId\" = $1",
                        "DELETE FROM \"audit_logs\" WHERE \"userId\" = $1",
                        "DELETE FROM \"candidate_documents\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)",
                        "DELETE FROM \"candidate_skills\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)",
                        "DELETE FROM \"candidate_certificates\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)",
                        "DELETE FROM \"education\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)",
                        "DELETE FROM \"experiences\" WHERE \"candidateId\" IN (SELECT id FROM \"candidates\" WHERE \"userId\" = $1)",
                        "DELETE FROM \"candidates\" WHERE \"userId\" = $1",
                        "DELETE FROM \"profiles\" WHERE \"userId\" = $1",
                        "DELETE FROM \"trainers\" WHERE \"userId\" = $1",
                        "DELETE FROM \"users\" WHERE \"id\" = $1",
                    ];
                    // one transaction: either everything is deleted or nothing is
                    return [4 /*yield*/, prisma_1.prisma.$transaction(statements.map(function (sql) { return prisma_1.prisma.$executeRawUnsafe(sql, id_1); }))];
                case 2:
                    // one transaction: either everything is deleted or nothing is
                    _a.sent();
                    res.json({ status: 'success', message: 'User and all their data were deleted permanently.' });
                    return [3 /*break*/, 4];
                case 3:
                    error_6 = _a.sent();
                    console.error('DELETE USER ERROR:', error_6);
                    fail(res, 500, 'Failed to delete the user. Nothing was deleted.');
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
};
