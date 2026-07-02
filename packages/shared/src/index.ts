import { z } from 'zod';

export const AIOutputSchema = z.object({
  documentType: z.string().describe("The type of document, e.g., Invoice, Resume, Contract"),
  company: z.string().nullable().describe("The company associated with the document"),
  department: z.string().nullable().describe("The relevant department, e.g., Finance, HR"),
  project: z.string().nullable().describe("The relevant project name, if applicable"),
  documentDate: z.string().nullable().describe("Date of the document in YYYY-MM-DD format"),
  summary: z.string().describe("Brief summary of what the document contains"),
  keywords: z.array(z.string()).describe("List of relevant keywords extracted from the document"),
  tags: z.array(z.string()).describe("Broader categories or tags"),
  confidence: z.number().min(0).max(1).describe("Confidence score between 0 and 1"),
  reasoning: z.string().describe("Detailed explanation of WHY this classification was chosen"),
  storageRecommendation: z.string().describe("Recommended generic storage folder path"),
  requiresManualReview: z.boolean().describe("True if the confidence is low or something is anomalous")
});

export type AIOutput = z.infer<typeof AIOutputSchema>;

export const AnalyzeRequestSchema = z.object({
  emailContext: z.object({
    subject: z.string(),
    sender: z.string(),
    recipients: z.array(z.string()),
    body: z.string().optional(), // kept for backward compatibility
    bodyText: z.string().optional(),
    bodyHtml: z.string().optional(),
    messageId: z.string().optional(),
    threadId: z.string().optional(),
    receivedTime: z.string().optional(),
  }),
  attachmentMetadata: z.object({
    filename: z.string(),
    mimeType: z.string(),
    sizeBytes: z.number(),
  })
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export const AnalyzeResponseSchema = z.object({
  metadata: AIOutputSchema,
  generatedFilename: z.string(),
  generatedFolder: z.string(),
  action: z.enum(['auto-accept', 'review', 'manual-review'])
});

export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;

export const UploadRequestSchema = z.object({
  analyzeResponseId: z.string().optional(),
  metadata: AIOutputSchema,
  finalFilename: z.string(),
  finalFolder: z.string(),
  fileHash: z.string(),
  emailContext: AnalyzeRequestSchema.shape.emailContext
});

export type UploadRequest = z.infer<typeof UploadRequestSchema>;
