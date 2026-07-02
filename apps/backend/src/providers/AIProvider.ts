import { GoogleGenAI, Type, Schema } from '@google/genai';
import { AIOutput } from '@filesense/shared';
import pino from 'pino';

const logger = pino();
// ai instance will be created lazily when needed

export interface AIProvider {
  analyze(emailContext: any, attachmentMetadata: any): Promise<AIOutput>;
}

export class GeminiProvider implements AIProvider {
  async analyze(emailContext: any, attachmentMetadata: any): Promise<AIOutput> {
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

    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        documentType: { type: Type.STRING },
        company: { type: Type.STRING, nullable: true },
        department: { type: Type.STRING, nullable: true },
        project: { type: Type.STRING, nullable: true },
        documentDate: { type: Type.STRING, nullable: true },
        summary: { type: Type.STRING },
        keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        tags: { type: Type.ARRAY, items: { type: Type.STRING } },
        confidence: { type: Type.NUMBER },
        reasoning: { type: Type.STRING },
        storageRecommendation: { type: Type.STRING },
        requiresManualReview: { type: Type.BOOLEAN }
      },
      required: ["documentType", "summary", "keywords", "tags", "confidence", "reasoning", "storageRecommendation", "requiresManualReview"]
    };

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("API key should be set when using the Gemini API. fix it asap");
      }
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: responseSchema,
        }
      });
      
      const text = response.text;
      if (!text) throw new Error("Empty response from Gemini");
      
      return JSON.parse(text) as AIOutput;
    } catch (error) {
      logger.error({ err: error }, 'Gemini API failed');
      throw error;
    }
  }
}
