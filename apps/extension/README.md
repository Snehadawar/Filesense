# FileSense Zoho Mail Extension

This directory contains the manifest required to load FileSense as a Zoho Mail Extension.

## Local Testing with ZET (Zoho Extension Toolkit)

To test the extension inside your live Zoho Mail account while developing locally:

1. Install ZET CLI globally:
   \`\`\`bash
   npm install -g zet-cli
   \`\`\`

2. Navigate to this extension directory:
   \`\`\`bash
   cd apps/extension
   \`\`\`

3. Run the ZET server:
   \`\`\`bash
   zet run
   \`\`\`
   *(Note: This runs on port 5000 by default and serves the plugin-manifest.json).*

4. Make sure your Frontend is running simultaneously:
   \`\`\`bash
   cd apps/frontend
   npm run dev
   \`\`\`

5. Open your Zoho Mail Developer Console.
6. Enable Developer Mode / Create a new Extension.
7. Point it to your ZET server URL.
8. The extension will appear in the right-hand panel of your Zoho Mail message view!
