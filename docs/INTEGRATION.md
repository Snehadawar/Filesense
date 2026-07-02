# FileSense ZET Integration Guide

This document describes how the FileSense React UI integrates with the official Zoho Mail Extension Toolkit (ZET) scaffold.

## 1. Architecture Flow

The architecture follows a Clean Architecture approach where the UI never communicates directly with the Zoho SDK.

```mermaid
graph TD
    Z[Zoho Mail Client] --> |Loads eWidget| W[widget.html]
    W --> |Loads SDK| S[sigma-sdk.min.js]
    W --> |Mounts| R[React Application]
    S --> |Initializes| A[window.AppSDK]
    R --> E[EmailProvider]
    E --> |Abstracts| SA[SigmaAdapter]
    E --> |Fallback| SP[SimulationProvider]
    SA --> A
    E --> |Provides Context| C[React Components]
```

## 2. The Build Pipeline

We utilize an automated pipeline that compiles the React app and injects it into the ZET scaffold seamlessly.

1. **Vite Compilation**: Vite compiles the React code with static hashes (`vite.config.ts`) and outputs the assets into `zoho_test/app/react/assets/`. It also generates a `manifest.json`.
2. **Asset Injection**: The `scripts/prepare-zet.js` script reads the Vite manifest. It looks for `index.html` as the entry, extracts the generated JS/CSS hashes (e.g., `index-Bdq821Qy.js`), and automatically rewrites the `<!-- VITE_INJECT_START -->` block inside the ZET scaffold's `widget.html`.
3. **Execution**: You can run this full flow from `apps/frontend` using:
   ```bash
   npm run build:zet
   ```

## 3. The `SigmaAdapter` Layer

The FileSense React app does not contain hardcoded `window.AppSDK` calls within its components. Instead, it delegates all Zoho Mail context retrieval to the `SigmaAdapter`.

- **Responsibility**: Fetch raw context via `window.AppSDK.getMailContext()` and normalize it.
- **Normalization**: It converts raw Sigma SDK payload properties (e.g., `SUBJECT`, `SENDER`, `ATTACHMENTS`) into our strict `EmailContextData` interface.

## 4. `EmailProvider` Fallback Strategy

The `EmailProvider` is responsible for feeding the React application its state.
- **Check Availability**: It evaluates `SigmaAdapter.isAvailable()` to check if `window.AppSDK` exists on the window object.
- **Fallback**: If `SigmaAdapter` throws an error or `window.AppSDK` is undefined (such as when developing locally at `http://localhost:5173`), it gracefully falls back to the `SimulationProvider`.
- **Transparency**: The React components (`App.tsx`) remain entirely agnostic of which provider is active, ensuring pure separation of concerns.

## 5. Deployment & Marketplace Preparation

When preparing to publish to the Zoho Marketplace:
1. Run the build pipeline: `npm run build:zet`.
2. Navigate to your ZET scaffold: `cd /Users/snehadawar/Desktop/zoho-test/zoho_test`.
3. Validate the app with `zet validate`.
4. Package the extension with `zet pack`. This will generate a zip file inside `dist/` ready for upload.
