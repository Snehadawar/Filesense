import { AIProvider, GeminiProvider } from '../providers/AIProvider';
import { NamingEngine } from '../engines/NamingEngine';
import { RulesEngine } from '../engines/RulesEngine';
import { AnalyzeRequest, AnalyzeResponse } from '@filesense/shared';
import pino from 'pino';

const logger = pino();

export class DocumentIntelligencePipeline {
  private aiProvider: AIProvider;

  constructor() {
    this.aiProvider = new GeminiProvider();
  }

  async processAnalyzeRequest(req: AnalyzeRequest): Promise<AnalyzeResponse> {
    logger.info('Starting Document Intelligence Pipeline');
    
    // 1. Metadata Extraction
    const metadata = await this.aiProvider.analyze(req.emailContext, req.attachmentMetadata);
    
    // 2. Naming Engine
    const generatedFilename = NamingEngine.generateFilename(metadata, req.attachmentMetadata.filename);
    
    // 3. Folder Rules Engine
    const generatedFolder = RulesEngine.determineFolder(metadata);
    
    // 4. Confidence Threshold Logic
    let action: 'auto-accept' | 'review' | 'manual-review' = 'review';
    if (metadata.confidence >= 0.90) {
      action = 'auto-accept';
    } else if (metadata.confidence >= 0.70) {
      action = 'review';
    } else {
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
