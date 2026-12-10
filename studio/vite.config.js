import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  plugins: [react(), tailwindcss()],
  css: { postcss: { plugins: [] } },
  resolve: { alias: { '@': path.resolve(root, 'src') } },
  build: {
    outDir: '../assets/studio', emptyOutDir: true,
    lib: { entry: path.resolve(root, 'src/main.jsx'), name: 'StorageStudio', formats: ['iife'], fileName: () => 'studio.js', cssFileName: 'studio' },
    chunkSizeWarningLimit: 1100,
  },
});
