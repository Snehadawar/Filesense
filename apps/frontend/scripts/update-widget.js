import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths relative to this script (apps/frontend/scripts)
const zetAppPath = path.resolve(__dirname, '../../../../zoho-test/zoho_test/app');
const manifestPath = path.join(zetAppPath, 'react', '.vite', 'manifest.json');
const widgetHtmlPath = path.join(zetAppPath, 'widget.html');

console.log('[ZET Integration] Starting automatic widget.html update...');

// 1. Verify Manifest
if (!fs.existsSync(manifestPath)) {
  console.error(`[ZET Error] Vite manifest not found at: ${manifestPath}`);
  console.error('Make sure Vite has successfully built the project.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const entry = manifest['index.html'];

if (!entry) {
  console.error('[ZET Error] "index.html" entry missing in Vite manifest.');
  process.exit(1);
}

// 2. Extract relative paths for the browser
const jsFileRel = `./react/${entry.file}`;
const cssFileRel = entry.css && entry.css.length > 0 ? `./react/${entry.css[0]}` : null;

// 3. Extract absolute paths to verify they exist on disk
const jsFileAbs = path.join(zetAppPath, 'react', entry.file);
const cssFileAbs = cssFileRel ? path.join(zetAppPath, 'react', entry.css[0]) : null;

// 4. Validate existence
if (!fs.existsSync(jsFileAbs)) {
  console.error(`[ZET Error] Generated JS file not found on disk: ${jsFileAbs}`);
  process.exit(1);
}

if (cssFileAbs && !fs.existsSync(cssFileAbs)) {
  console.error(`[ZET Error] Generated CSS file not found on disk: ${cssFileAbs}`);
  process.exit(1);
}

console.log(`[ZET Integration] Verified JS asset: ${jsFileRel}`);
if (cssFileRel) {
  console.log(`[ZET Integration] Verified CSS asset: ${cssFileRel}`);
}

// 5. Read widget.html
if (!fs.existsSync(widgetHtmlPath)) {
  console.error(`[ZET Error] widget.html not found at: ${widgetHtmlPath}`);
  process.exit(1);
}

let widgetHtml = fs.readFileSync(widgetHtmlPath, 'utf8');

const injectStart = '<!-- VITE_INJECT_START -->';
const injectEnd = '<!-- VITE_INJECT_END -->';

const startIndex = widgetHtml.indexOf(injectStart);
const endIndex = widgetHtml.indexOf(injectEnd);

if (startIndex === -1 || endIndex === -1) {
  console.error('[ZET Error] Injection placeholders not found in widget.html.');
  console.error(`Ensure both ${injectStart} and ${injectEnd} exist.`);
  process.exit(1);
}

if (startIndex >= endIndex) {
  console.error('[ZET Error] VITE_INJECT_START occurs after VITE_INJECT_END in widget.html. Please fix the HTML structure.');
  process.exit(1);
}

// 6. Generate the safe injection content
let injectionContent = `\n  <div id="root"></div>\n  <script type="module" src="${jsFileRel}"></script>\n`;
if (cssFileRel) {
  injectionContent += `  <link rel="stylesheet" href="${cssFileRel}">\n`;
}

// 7. Inject and write
const newWidgetHtml = widgetHtml.substring(0, startIndex + injectStart.length) + 
                      injectionContent + 
                      widgetHtml.substring(endIndex);

fs.writeFileSync(widgetHtmlPath, newWidgetHtml, 'utf8');
console.log('[ZET Integration] Successfully updated widget.html with latest React assets.');
