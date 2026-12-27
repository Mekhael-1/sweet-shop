import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

// Override with API_URL=http://127.0.0.1:5000 npm run dev:web if you change PORT in backend/.env
const apiTarget = process.env.API_URL ?? 'http://127.0.0.1:4000';

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwind()],
  resolve: { alias: { '@shared': fileURLToPath(new URL('../shared/src', import.meta.url)) } },
  server: { proxy: { '/api': apiTarget } },
});
