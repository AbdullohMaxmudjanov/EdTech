import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Loopback by default. Browsers abort in-flight requests with ERR_NETWORK_CHANGED
// when Wi-Fi/VPN switches while the page uses a LAN address. Set DEV_HOST=0.0.0.0
// only when the dev server must be reachable from another device.
const host = process.env.DEV_HOST || '127.0.0.1';
const apiTarget = 'http://127.0.0.1:5000';

export default defineConfig({
  plugins: [react()],
  server: {
    host,
    port: 5173,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
      '/uploads': { target: apiTarget, changeOrigin: true },
    },
  },
  preview: { host, port: 4173 },
  build: { outDir: 'dist', sourcemap: false },
});
