import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Plain React consumer: no Tailwind, no euler plugin, and no optimizeDeps exclusions.
export default defineConfig({ plugins: [react()] });
