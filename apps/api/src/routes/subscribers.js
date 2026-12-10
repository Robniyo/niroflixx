"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var subscribers_1 = require("../controllers/subscribers");
var auth_1 = require("../middlewares/auth");
var router = (0, express_1.Router)();
router.post('/', subscribers_1.subscribersController.subscribe);
router.get('/', auth_1.authenticate, (0, auth_1.authorize)('ADMIN', 'SUPER_ADMIN'), subscribers_1.subscribersController.getAll);
exports.default = router;
