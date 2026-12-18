import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The browser only talks to Vite (http://localhost:5173). Vite forwards every /api call to
// Spring Boot, so for the browser the API has the SAME origin as the page:
// cookies (accessToken, XSRF-TOKEN) are sent automatically and no CORS setup is needed.
const API_TARGET = process.env.API_TARGET ?? 'https://shift-assignment-management-system-ziid.onrender.com';

const apiProxy = {
  '/api': {
    target: API_TARGET,
    changeOrigin: true,
    secure: true,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: apiProxy,
  },
  preview: {
    port: 4173,
    proxy: apiProxy,
  },
});
