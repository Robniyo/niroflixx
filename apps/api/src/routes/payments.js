"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var payments_1 = require("../controllers/payments");
var router = (0, express_1.Router)();
router.post('/initiate', payments_1.paymentsController.initiatePayment);
router.post('/pawapay/callback', payments_1.paymentsController.handleCallback);
exports.default = router;
