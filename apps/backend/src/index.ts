import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pino from 'pino';
import { DocumentIntelligencePipeline } from './services/DocumentIntelligencePipeline';
import { AnalyzeRequestSchema } from '@filesense/shared';
import { PrismaClient } from '@prisma/client';
const app = express();
const logger = pino();
const prisma = new PrismaClient();
const pipeline = new DocumentIntelligencePipeline();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

app.post('/analyze', async (req, res) => {
  try {
    const validatedReq = AnalyzeRequestSchema.parse(req.body);
    const result = await pipeline.processAnalyzeRequest(validatedReq);
    res.json(result);
  } catch (error: any) {
    logger.error(error);
    res.status(400).json({ error: error.message });
  }
});

app.post('/upload', async (req, res) => {
  try {
    // In a real app we'd handle multipart form data or base64. For simulation, we'll just record it.
    const { metadata, finalFilename, finalFolder } = req.body;

    // Save to DB
    const upload = await prisma.upload.create({
      data: {
        emailId: "sim-email-001",
        sender: "sim@sender.com",
        subject: "Simulated Subject",
        oldFilename: "original.pdf",
        newFilename: finalFilename,
        documentType: metadata.documentType,
        company: metadata.company,
        department: metadata.department,
        project: metadata.project,
        folder: finalFolder,
        confidence: metadata.confidence,
        reasoning: metadata.reasoning,
        status: "Completed",
        storageUrl: `local://${finalFolder}/${finalFilename}`,
        metadata: {
          create: {
            normalizedCompany: metadata.company?.toLowerCase(),
          }
        },
        activityLogs: {
          create: [
            { action: "Analyzed" },
            { action: "Filename Generated" },
            { action: "Upload Completed" }
          ]
        }
      }
    });

    res.json({ success: true, upload });
  } catch (error: any) {
    logger.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/history', async (req, res) => {
  try {
    const uploads = await prisma.upload.findMany({
      orderBy: { createdAt: 'desc' },
      include: { activityLogs: true }
    });
    res.json(uploads);
  } catch (error: any) {
    logger.error(error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
