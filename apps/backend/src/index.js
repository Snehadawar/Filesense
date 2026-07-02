"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const pino_1 = __importDefault(require("pino"));
const DocumentIntelligencePipeline_1 = require("./services/DocumentIntelligencePipeline");
const shared_1 = require("@filesense/shared");
const client_1 = require("@prisma/client");
const app = (0, express_1.default)();
const logger = (0, pino_1.default)();
const prisma = new client_1.PrismaClient();
const pipeline = new DocumentIntelligencePipeline_1.DocumentIntelligencePipeline();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get('/health', (req, res) => {
    res.json({ status: 'ok', version: '1.0.0' });
});
app.post('/analyze', async (req, res) => {
    try {
        const validatedReq = shared_1.AnalyzeRequestSchema.parse(req.body);
        const result = await pipeline.processAnalyzeRequest(validatedReq);
        res.json(result);
    }
    catch (error) {
        logger.error(error);
        res.status(400).json({ error: error.message });
    }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map