import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // Express serves the API on :4000; proxying keeps cookies same-origin in dev
    proxy: { '/api': 'http://localhost:4000' }
  }
});
