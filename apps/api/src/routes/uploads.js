"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var multer_1 = require("multer");
var uploads_1 = require("../controllers/uploads");
var upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
var router = (0, express_1.Router)();
router.post('/', upload.single('file'), uploads_1.uploadsController.upload);
exports.default = router;
