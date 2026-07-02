"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NamingEngine = void 0;
const shared_1 = require("@filesense/shared");
class NamingEngine {
    static generateFilename(metadata, originalFilename) {
        const company = metadata.company ? metadata.company.replace(/[^a-zA-Z0-9]/g, '') : 'UnknownCompany';
        const docType = metadata.documentType ? metadata.documentType.replace(/[^a-zA-Z0-9]/g, '') : 'Document';
        const date = metadata.documentDate || new Date().toISOString().split('T')[0];
        const extension = originalFilename.split('.').pop() || 'pdf';
        return `${company}_${docType}_${date}.${extension}`;
    }
}
exports.NamingEngine = NamingEngine;
//# sourceMappingURL=NamingEngine.js.map