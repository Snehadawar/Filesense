import { AIOutput } from '@filesense/shared';

// In a real app, this comes from ConfigService / DB
const folderRules: Record<string, string> = {
  "Invoice": "Finance/Invoices",
  "Resume": "HR/Resumes",
  "Contract": "Legal",
  "Proposal": "Projects",
  "Receipt": "Finance/Receipts"
};

export class RulesEngine {
  static determineFolder(metadata: AIOutput): string {
    const docType = metadata.documentType;
    if (folderRules[docType]) {
      return folderRules[docType];
    }
    return "Inbox/Uncategorized";
  }
}
