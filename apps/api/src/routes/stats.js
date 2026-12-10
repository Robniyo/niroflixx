"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var stats_1 = require("../controllers/stats");
var router = (0, express_1.Router)();
router.get('/public', stats_1.statsController.getPublic);
exports.default = router;
