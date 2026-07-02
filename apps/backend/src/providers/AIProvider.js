"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiProvider = void 0;
const genai_1 = require("@google/genai");
const shared_1 = require("@filesense/shared");
const pino_1 = __importDefault(require("pino"));
const logger = (0, pino_1.default)();
const ai = new genai_1.GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
class GeminiProvider {
    async analyze(emailContext, attachmentMetadata) {
        logger.info('Calling Gemini API for analysis');
        // In Simulation mode if GEMINI_API_KEY is not set or mock, return mock data
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'mock-for-now') {
            logger.info('Using MOCK Gemini Response');
            return {
                documentType: 'Invoice',
                company: 'TechCorp',
                department: 'Finance',
                project: null,
                documentDate: '2026-06-30',
                summary: 'Invoice for software services',
                keywords: ['invoice', 'software', 'services'],
                tags: ['finance', 'techcorp', 'invoice'],
                confidence: 0.95,
                reasoning: 'Detected invoice because subject contains "Invoice", sender domain belongs to TechCorp and PDF contains invoice keywords.',
                storageRecommendation: 'Finance/Invoices',
                requiresManualReview: false
            };
        }
        const prompt = `You are an enterprise document intelligence engine.
Analyze email context and attachment metadata.
Determine: Document Type, Company, Department, Project, Document Date, Summary, Keywords, Tags, Confidence, Reasoning, Storage Recommendation, and Requires Manual Review.

Email Subject: ${emailContext.subject}
Email Sender: ${emailContext.sender}
Email Recipients: ${emailContext.recipients.join(', ')}
Email Body: ${emailContext.body}
Attachment: ${attachmentMetadata.filename} (${attachmentMetadata.mimeType}, ${attachmentMetadata.sizeBytes} bytes)`;
        const responseSchema = {
            type: genai_1.Type.OBJECT,
            properties: {
                documentType: { type: genai_1.Type.STRING },
                company: { type: genai_1.Type.STRING, nullable: true },
                department: { type: genai_1.Type.STRING, nullable: true },
                project: { type: genai_1.Type.STRING, nullable: true },
                documentDate: { type: genai_1.Type.STRING, nullable: true },
                summary: { type: genai_1.Type.STRING },
                keywords: { type: genai_1.Type.ARRAY, items: { type: genai_1.Type.STRING } },
                tags: { type: genai_1.Type.ARRAY, items: { type: genai_1.Type.STRING } },
                confidence: { type: genai_1.Type.NUMBER },
                reasoning: { type: genai_1.Type.STRING },
                storageRecommendation: { type: genai_1.Type.STRING },
                requiresManualReview: { type: genai_1.Type.BOOLEAN }
            },
            required: ["documentType", "summary", "keywords", "tags", "confidence", "reasoning", "storageRecommendation", "requiresManualReview"]
        };
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: 'application/json',
                    responseSchema: responseSchema,
                }
            });
            const text = response.text();
            if (!text)
                throw new Error("Empty response from Gemini");
            return JSON.parse(text);
        }
        catch (error) {
            logger.error({ err: error }, 'Gemini API failed');
            throw error;
        }
    }
}
exports.GeminiProvider = GeminiProvider;
//# sourceMappingURL=AIProvider.js.map