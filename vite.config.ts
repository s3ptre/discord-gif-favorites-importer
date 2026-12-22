import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base works on GitHub Pages project sites AND custom domains
export default defineConfig({
  plugins: [react()],
  base: './',
});
