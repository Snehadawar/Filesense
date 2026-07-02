# 📁 FileSense

> Enterprise Document Intelligence Engine for Zoho Mail

FileSense is an AI-powered Zoho Mail extension that intelligently analyzes email attachments, extracts meaningful metadata, generates standardized filenames, classifies documents, and prepares them for organized cloud storage.

Instead of leaving files buried inside long email threads with generic names like `scan001.pdf`, FileSense transforms them into searchable, structured business documents.

---

## 🚀 Features

### 📄 Intelligent Document Analysis
- AI-powered document classification
- Company and document type extraction
- Metadata generation
- Confidence scoring
- Explainable AI reasoning

### 🏷 Smart Filename Generation
Generates deterministic filenames such as:

```
TechCorp_Invoice_2026-06-30.pdf
```

instead of

```
scan001.pdf
```

---

### 📂 Automatic Folder Classification

Examples:

| Document Type | Suggested Folder |
|---------------|------------------|
| Invoice | Finance/Invoices |
| Resume | HR/Recruitment |
| Proposal | Sales/Proposals |
| Contract | Legal/Contracts |

---

### 🧠 Explainable AI

Instead of only returning a prediction, FileSense explains **why** it classified a document.

Example:

> Invoice detected because the subject contains "Invoice", sender belongs to TechCorp, and the attachment contains invoice-related keywords.

---

### 📊 Document Intelligence Center

The dashboard provides:

- AI Confidence
- Suggested Filename
- Company
- Document Type
- Storage Location
- Processing Status
- Activity Timeline

---

### 🔌 Zoho Mail Integration

FileSense is designed as a **Zoho Mail Extension** using the Zoho Extension Toolkit (ZET).

Current support includes:

- Email Context Adapter
- Simulation Provider
- Sigma SDK integration scaffold
- Local ZET development workflow

---

## 🏗 Architecture

```
Email
   │
   ▼
Attachment Extraction
   │
   ▼
AI Metadata Extraction
   │
   ▼
Metadata Validation
   │
   ▼
Naming Engine
   │
   ▼
Folder Rules Engine
   │
   ▼
Storage Provider
   │
   ▼
Activity Logger
```

---

## 🛠 Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- TailwindCSS
- Framer Motion

### Backend

- Node.js
- Express
- Prisma ORM
- SQLite
- Zod
- Pino Logger

### AI

- Google Gemini API

### Integration

- Zoho Mail Extension Toolkit (ZET)
- Sigma SDK

---

## 📁 Project Structure

```
filesense/
│
├── apps/
│   ├── backend/
│   ├── frontend/
│   └── extension/
│
├── packages/
│   └── shared/
│
├── docs/
│
└── scripts/
```

---

## ⚙ Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/FileSense.git
cd FileSense
```

---

### Backend

```bash
cd apps/backend
npm install
npm run dev
```

Runs on:

```
http://localhost:3000
```

---

### Frontend

```bash
cd apps/frontend
npm install
npm run dev
```

Runs on:

```
http://localhost:5173
```

---

## 🔑 Environment Variables

Create an `.env` file inside `apps/backend`.

Example:

```env
GEMINI_API_KEY=YOUR_API_KEY
DATABASE_URL="file:./dev.db"
```

---

## 🧪 Development Modes

### Simulation Mode

Uses mocked email data for rapid frontend development without requiring Zoho Mail.

### Zoho Mode

Uses the Zoho Mail SDK to consume real email context inside the extension.

---

## 📌 Current MVP

- ✅ AI document analysis
- ✅ Smart filename generation
- ✅ Explainability panel
- ✅ Document Intelligence Center
- ✅ Activity Timeline
- ✅ Simulation Provider
- ✅ Shared TypeScript models
- ✅ Clean Architecture
- ✅ Zoho Extension scaffold

---

## 🚧 Roadmap

### Milestone 2

- Duplicate Detection
- Document Fingerprinting
- Confidence Workflows
- Audit Logs
- Local Storage Provider
- AWS S3 Integration

### Milestone 3

- Complete Zoho Mail integration
- Marketplace packaging
- WorkDrive support
- Enterprise deployment

---

## 📸 Screenshots

Add screenshots of:

- Document Intelligence Center
- AI Analysis Panel
- Activity Timeline
- Zoho Mail Extension

---

## 👩‍💻 Author

**Sneha Dawar**

B.Tech Computer Science Engineering

AI Engineer Intern

---

## 📄 License

This project was developed as part of an internship project and is intended for educational and demonstration purposes.
