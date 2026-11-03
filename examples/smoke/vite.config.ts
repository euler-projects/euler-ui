import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Mirrors the real consumer setup for the source-distributed @euler packages:
// exclude them from esbuild dep pre-bundling so their JSX goes through the
// React plugin, and dedupe React to a single instance.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    exclude: ['@euler/ui-core', '@euler/ui-nova', '@euler/ui-luma', '@euler/console-kit'],
  },
  server: { port: 5179, host: '0.0.0.0' },
  build: { outDir: 'dist', sourcemap: false },
});
