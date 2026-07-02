"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RulesEngine = void 0;
const shared_1 = require("@filesense/shared");
// In a real app, this comes from ConfigService / DB
const folderRules = {
    "Invoice": "Finance/Invoices",
    "Resume": "HR/Resumes",
    "Contract": "Legal",
    "Proposal": "Projects",
    "Receipt": "Finance/Receipts"
};
class RulesEngine {
    static determineFolder(metadata) {
        const docType = metadata.documentType;
        if (folderRules[docType]) {
            return folderRules[docType];
        }
        return "Inbox/Uncategorized";
    }
}
exports.RulesEngine = RulesEngine;
//# sourceMappingURL=RulesEngine.js.map