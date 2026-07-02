import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Build output into the ZET scaffold
    outDir: path.resolve(__dirname, '../../../zoho-test/zoho_test/app/react'),
    emptyOutDir: true,
    // Generate manifest for our preparation script
    manifest: true,
    rollupOptions: {
      output: {
        // Keep hashes to avoid browser caching issues (as requested by user)
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    }
  }
});
