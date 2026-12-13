import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base so `dist/` can be hosted from any path (GitHub Pages, S3, a subfolder).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
