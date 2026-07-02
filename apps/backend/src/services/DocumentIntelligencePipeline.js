"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentIntelligencePipeline = void 0;
const AIProvider_1 = require("../providers/AIProvider");
const NamingEngine_1 = require("../engines/NamingEngine");
const RulesEngine_1 = require("../engines/RulesEngine");
const shared_1 = require("@filesense/shared");
const pino_1 = __importDefault(require("pino"));
const logger = (0, pino_1.default)();
class DocumentIntelligencePipeline {
    aiProvider;
    constructor() {
        this.aiProvider = new AIProvider_1.GeminiProvider();
    }
    async processAnalyzeRequest(req) {
        logger.info('Starting Document Intelligence Pipeline');
        // 1. Metadata Extraction
        const metadata = await this.aiProvider.analyze(req.emailContext, req.attachmentMetadata);
        // 2. Naming Engine
        const generatedFilename = NamingEngine_1.NamingEngine.generateFilename(metadata, req.attachmentMetadata.filename);
        // 3. Folder Rules Engine
        const generatedFolder = RulesEngine_1.RulesEngine.determineFolder(metadata);
        // 4. Confidence Threshold Logic
        let action = 'review';
        if (metadata.confidence >= 0.90) {
            action = 'auto-accept';
        }
        else if (metadata.confidence >= 0.70) {
            action = 'review';
        }
        else {
            action = 'manual-review';
        }
        return {
            metadata,
            generatedFilename,
            generatedFolder,
            action
        };
    }
}
exports.DocumentIntelligencePipeline = DocumentIntelligencePipeline;
//# sourceMappingURL=DocumentIntelligencePipeline.js.map