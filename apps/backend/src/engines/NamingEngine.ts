import { AIOutput } from '@filesense/shared';

export class NamingEngine {
  static generateFilename(metadata: AIOutput, originalFilename: string): string {
    const company = metadata.company ? metadata.company.replace(/[^a-zA-Z0-9]/g, '') : 'UnknownCompany';
    const docType = metadata.documentType ? metadata.documentType.replace(/[^a-zA-Z0-9]/g, '') : 'Document';
    const date = metadata.documentDate || new Date().toISOString().split('T')[0];
    
    const extension = originalFilename.split('.').pop() || 'pdf';
    return `${company}_${docType}_${date}.${extension}`;
  }
}
