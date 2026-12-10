"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var contact_1 = require("../controllers/contact");
var router = (0, express_1.Router)();
router.post('/', contact_1.contactController.send);
exports.default = router;
