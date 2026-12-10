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
exports.emailService = void 0;
var mail_1 = require("@sendgrid/mail");
var prisma_1 = require("../models/prisma");
mail_1.default.setApiKey(process.env.SENDGRID_API_KEY || '');
var branding = "\n  <div style=\"text-align: center; padding: 20px 0; border-bottom: 2px solid #2563EB; margin-bottom: 24px;\">\n    <span style=\"font-size: 24px; font-weight: bold; color: #2563EB;\">Future Scholars</span>\n  </div>\n";
var footer = "\n  <div style=\"margin-top: 32px; padding-top: 20px; border-top: 1px solid #E2E8F0; text-align: center;\">\n    <p style=\"color: #94A3B8; font-size: 12px; margin: 0 0 4px;\">Future Scholars \u2014 Learn, Grow, Succeed</p>\n    <p style=\"color: #94A3B8; font-size: 12px; margin: 0 0 4px;\">KG 11 Ave, Kigali, Rwanda</p>\n    <p style=\"color: #94A3B8; font-size: 12px; margin: 0;\">This email was sent because you have an account with Future Scholars.</p>\n  </div>\n";
exports.emailService = {
    sendWelcome: function (to, name) { return __awaiter(void 0, void 0, void 0, function () {
        var e_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'no-reply@fscholars.online', name: 'Future Scholars' },
                            subject: "Welcome to Future Scholars, ".concat(name, "! \uD83D\uDE80"),
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">Welcome, ").concat(name, "!</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 24px;\">Your Future Scholars account has been created successfully. You can now access digital courses, find opportunities, and request professional services.</p>\n            <div style=\"text-align: center; margin: 32px 0;\">\n              <a href=\"https://fscholars.online/login\" style=\"display: inline-block; padding: 14px 32px; background: #2563EB; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;\">Go to Your Dashboard</a>\n            </div>\n            <p style=\"color: #64748B; font-size: 14px;\">If you have any questions, reply to this email or contact us at <a href=\"mailto:no-reply@fscholars.online\" style=\"color: #2563EB;\">no-reply@fscholars.online</a>.</p>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_1 = _a.sent();
                    console.error('Welcome email failed:', e_1);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    sendPasswordReset: function (to, token) { return __awaiter(void 0, void 0, void 0, function () {
        var resetUrl, e_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    resetUrl = "https://fscholars.online/reset-password?token=".concat(token);
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'no-reply@fscholars.online', name: 'Future Scholars Security' },
                            subject: 'Reset Your Future Scholars Password',
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">Reset Your Password</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">You requested a password reset for your Future Scholars account. Click the button below to set a new password.</p>\n            <p style=\"color: #94A3B8; font-size: 14px; margin: 0 0 24px;\">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>\n            <div style=\"text-align: center; margin: 32px 0;\">\n              <a href=\"").concat(resetUrl, "\" style=\"display: inline-block; padding: 14px 32px; background: #2563EB; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;\">Reset Password</a>\n            </div>\n            <p style=\"color: #64748B; font-size: 14px;\">Or copy and paste this link into your browser:</p>\n            <p style=\"color: #2563EB; font-size: 12px; word-break: break-all; margin: 8px 0 0;\">").concat(resetUrl, "</p>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_2 = _a.sent();
                    console.error('Reset email failed:', e_2);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    sendEnrollmentConfirmation: function (to, name, courseName) { return __awaiter(void 0, void 0, void 0, function () {
        var e_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'no-reply@fscholars.online', name: 'Future Scholars Academy' },
                            subject: "You're Enrolled: ".concat(courseName),
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">Enrollment Confirmed!</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 8px;\">Hi ").concat(name, ",</p>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 24px;\">You've successfully enrolled in <strong style=\"color: #2563EB;\">").concat(courseName, "</strong>. Your instructor will share class details soon.</p>\n            <div style=\"text-align: center; margin: 32px 0;\">\n              <a href=\"https://fscholars.online/dashboard\" style=\"display: inline-block; padding: 14px 32px; background: #2563EB; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;\">View My Courses</a>\n            </div>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_3 = _a.sent();
                    console.error('Enrollment email failed:', e_3);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    sendServiceRequestConfirmation: function (to, name, serviceName, message) { return __awaiter(void 0, void 0, void 0, function () {
        var e_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'no-reply@fscholars.online', name: 'Future Scholars Services' },
                            subject: "Service Request Received: ".concat(serviceName),
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">Request Received!</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 8px;\">Hi ").concat(name, ",</p>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">We've received your request for <strong style=\"color: #2563EB;\">").concat(serviceName, "</strong>. Our team will review it and contact you within 24 hours.</p>\n            <div style=\"background: #F1F5F9; padding: 16px; border-radius: 8px; margin: 0 0 24px;\">\n              <p style=\"color: #1E293B; font-size: 14px; margin: 0 0 4px;\"><strong>Your Message:</strong></p>\n              <p style=\"color: #475569; font-size: 14px; margin: 0;\">").concat(message || 'No details provided', "</p>\n            </div>\n            <p style=\"color: #64748B; font-size: 14px; margin: 0 0 24px;\">If you have urgent questions, contact us at <a href=\"mailto:no-reply@fscholars.online\" style=\"color: #2563EB;\">no-reply@fscholars.online</a> or call <strong>+250 795 064 502</strong>.</p>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_4 = _a.sent();
                    console.error('Service request email failed:', e_4);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    sendApplicationStatus: function (to, name, status, opportunityTitle, adminNotes) { return __awaiter(void 0, void 0, void 0, function () {
        var isApproved, subject, bodyText, e_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    isApproved = status === 'APPROVED';
                    subject = isApproved
                        ? "Your application for \"".concat(opportunityTitle, "\" has been approved!")
                        : "Update on your application for \"".concat(opportunityTitle, "\"");
                    bodyText = isApproved
                        ? "Congratulations, ".concat(name, "! Your application for \"").concat(opportunityTitle, "\" has been approved. Our team will reach out to you with the next steps.")
                        : "Dear ".concat(name, ", after careful review, your application for \"").concat(opportunityTitle, "\" was not selected at this time. We encourage you to keep applying and building your profile.");
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'no-reply@fscholars.online', name: 'Future Scholars' },
                            subject: subject,
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">").concat(isApproved ? 'Application Approved!' : 'Application Status Update', "</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">").concat(bodyText, "</p>\n            <div style=\"background: #F1F5F9; padding: 16px; border-radius: 8px; margin: 0 0 24px;\">\n              <p style=\"color: #1E293B; font-size: 14px; margin: 0 0 4px;\"><strong>Admin Notes:</strong></p>\n              <p style=\"color: #475569; font-size: 14px; margin: 0;\">").concat(adminNotes || 'None', "</p>\n            </div>\n            <p style=\"color: #64748B; font-size: 14px;\">If you have any questions, contact us at <a href=\"mailto:no-reply@fscholars.online\" style=\"color: #2563EB;\">no-reply@fscholars.online</a>.</p>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_5 = _a.sent();
                    console.error('Application status email failed:', e_5);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    sendEnrollmentPaymentConfirmation: function (to, name, courseId, amountPaid, remainingBalance) { return __awaiter(void 0, void 0, void 0, function () {
        var course, courseName, e_6;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, prisma_1.prisma.course.findUnique({ where: { id: courseId }, select: { title: true } })];
                case 1:
                    course = _a.sent();
                    courseName = (course === null || course === void 0 ? void 0 : course.title) || 'your course';
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'no-reply@fscholars.online', name: 'Future Scholars Academy' },
                            subject: "Payment Received for ".concat(courseName),
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">Payment Received!</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">Hi ").concat(name, ",</p>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">Your payment of <strong>").concat(amountPaid.toLocaleString(), " RWF</strong> for <strong>").concat(courseName, "</strong> has been received.</p>\n            <div style=\"background: #F1F5F9; padding: 16px; border-radius: 8px; margin: 0 0 24px;\">\n              <p style=\"color: #1E293B; font-size: 14px; margin: 0 0 4px;\"><strong>Remaining Balance:</strong></p>\n              <p style=\"color: #2563EB; font-size: 24px; font-weight: bold; margin: 0;\">").concat(remainingBalance.toLocaleString(), " RWF</p>\n            </div>\n            <p style=\"color: #64748B; font-size: 14px;\">Continue your learning journey! If you have any questions, contact us at <a href=\"mailto:no-reply@fscholars.online\" style=\"color: #2563EB;\">no-reply@fscholars.online</a>.</p>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 2:
                    _a.sent();
                    return [3 /*break*/, 4];
                case 3:
                    e_6 = _a.sent();
                    console.error('Enrollment payment email failed:', e_6);
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); },
    sendPaymentReminder: function (to, name, courseName, amountPaid, remaining, total) { return __awaiter(void 0, void 0, void 0, function () {
        var e_7;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'no-reply@fscholars.online', name: 'Future Scholars Academy' },
                            subject: "Payment Reminder for ".concat(courseName),
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">Payment Reminder</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">Hi ").concat(name, ",</p>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">This is a friendly reminder that you have an outstanding balance for <strong>").concat(courseName, "</strong>.</p>\n            <div style=\"background: #F1F5F9; padding: 16px; border-radius: 8px; margin: 0 0 24px;\">\n              <p style=\"color: #1E293B; font-size: 14px; margin: 0 0 4px;\"><strong>Total Amount:</strong> ").concat(total.toLocaleString(), " RWF</p>\n              <p style=\"color: #1E293B; font-size: 14px; margin: 0 0 4px;\"><strong>Amount Paid:</strong> ").concat(amountPaid.toLocaleString(), " RWF</p>\n              <p style=\"color: #2563EB; font-size: 24px; font-weight: bold; margin: 0;\">Remaining: ").concat(remaining.toLocaleString(), " RWF</p>\n            </div>\n            <p style=\"color: #64748B; font-size: 14px;\">Please complete your payment to continue your learning journey. If you have already paid, please ignore this message.</p>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_7 = _a.sent();
                    console.error('Payment reminder email failed:', e_7);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
    sendProfileReminder: function (to, name, score) { return __awaiter(void 0, void 0, void 0, function () {
        var e_8;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, mail_1.default.send({
                            to: to,
                            from: { email: 'info@fscholars.online', name: 'Future Scholars' },
                            subject: "Complete your profile and unlock more opportunities",
                            html: "\n          <div style=\"font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; padding: 32px; border-radius: 12px;\">\n            ".concat(branding, "\n            <h2 style=\"color: #1E293B; margin: 0 0 12px;\">Hi ").concat(name, ",</h2>\n            <p style=\"color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 16px;\">\n              Your Future Scholars profile is currently <strong>").concat(score, "%</strong> complete.\n              A complete profile helps us match you with scholarships, jobs, and internships much faster.\n            </p>\n            <div style=\"background: #F1F5F9; padding: 16px; border-radius: 8px; margin: 0 0 24px;\">\n              <p style=\"color: #1E293B; font-size: 14px; margin: 0 0 8px;\"><strong>What to complete:</strong></p>\n              <p style=\"color: #475569; font-size: 14px; margin: 0;\">\n                \u2022 Headline<br/>\n                \u2022 Summary<br/>\n                \u2022 Education<br/>\n                \u2022 Experience<br/>\n                \u2022 Skills<br/>\n                \u2022 Documents (CV, National ID, certificates)\n              </p>\n            </div>\n            <div style=\"text-align: center; margin: 32px 0;\">\n              <a href=\"https://fscholars.online/dashboard/candidate\" style=\"display: inline-block; padding: 14px 32px; background: #2563EB; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;\">Complete My Profile</a>\n            </div>\n            <p style=\"color: #64748B; font-size: 14px;\">If you have any questions, contact us at <a href=\"mailto:info@fscholars.online\" style=\"color: #2563EB;\">info@fscholars.online</a> or call +250 795 064 502.</p>\n            ").concat(footer, "\n          </div>\n        "),
                        })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 3];
                case 2:
                    e_8 = _a.sent();
                    console.error('Profile reminder email failed:', e_8);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
};
