import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE || '/dervis-gif/',
  server: {
    port: 5120,
    strictPort: true,
  },
  preview: {
    port: 5120,
  },
  plugins: [react(), tailwindcss()],
});
