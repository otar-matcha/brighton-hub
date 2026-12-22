import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://otar-matcha.github.io/brighton-hub/, so assets live under /brighton-hub/.
export default defineConfig({
  plugins: [react()],
  base: '/brighton-hub/',
});
