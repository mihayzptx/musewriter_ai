
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY || ''),
    // Provide a fallback for process.env to prevent "process is not defined" errors in browser
    'process.env': {}
  },
  build: {
    target: 'esnext'
  }
});
