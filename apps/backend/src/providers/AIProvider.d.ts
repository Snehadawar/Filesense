import { AIOutput } from '@filesense/shared';
export interface AIProvider {
    analyze(emailContext: any, attachmentMetadata: any): Promise<AIOutput>;
}
export declare class GeminiProvider implements AIProvider {
    analyze(emailContext: any, attachmentMetadata: any): Promise<AIOutput>;
}
//# sourceMappingURL=AIProvider.d.ts.map