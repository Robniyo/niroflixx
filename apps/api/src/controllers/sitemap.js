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
exports.sitemapController = void 0;
var prisma_1 = require("../models/prisma");
var BASE_URL = 'https://fscholars.online';
function urlEntry(loc, lastmod, changefreq, priority) {
    if (changefreq === void 0) { changefreq = 'weekly'; }
    if (priority === void 0) { priority = '0.7'; }
    var lastmodTag = lastmod ? "    <lastmod>".concat(lastmod.toISOString().split('T')[0], "</lastmod>\n") : '';
    return "  <url>\n    <loc>".concat(loc, "</loc>\n").concat(lastmodTag, "    <changefreq>").concat(changefreq, "</changefreq>\n    <priority>").concat(priority, "</priority>\n  </url>\n");
}
exports.sitemapController = {
    get: function (_req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var opportunities, xml_1, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, prisma_1.prisma.opportunity.findMany({
                            where: { status: 'PUBLISHED' },
                            select: { id: true, updatedAt: true },
                            orderBy: { updatedAt: 'desc' },
                        })];
                case 1:
                    opportunities = _a.sent();
                    xml_1 = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
                    // Pages that exist on the website
                    xml_1 += urlEntry("".concat(BASE_URL, "/"), null, 'daily', '1.0');
                    xml_1 += urlEntry("".concat(BASE_URL, "/opportunities"), null, 'daily', '0.9');
                    xml_1 += urlEntry("".concat(BASE_URL, "/about"), null, 'monthly', '0.5');
                    xml_1 += urlEntry("".concat(BASE_URL, "/contact"), null, 'monthly', '0.5');
                    xml_1 += urlEntry("".concat(BASE_URL, "/privacy"), null, 'yearly', '0.3');
                    xml_1 += urlEntry("".concat(BASE_URL, "/terms"), null, 'yearly', '0.3');
                    // One page per published opportunity
                    opportunities.forEach(function (o) {
                        xml_1 += urlEntry("".concat(BASE_URL, "/opportunities/").concat(o.id), o.updatedAt, 'weekly', '0.8');
                    });
                    xml_1 += "</urlset>";
                    res.setHeader('Content-Type', 'application/xml');
                    res.setHeader('Cache-Control', 'public, max-age=3600');
                    res.send(xml_1);
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _a.sent();
                    console.error('SITEMAP ERROR:', error_1);
                    res.status(500).send('Error generating sitemap');
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); },
};
