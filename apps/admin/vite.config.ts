import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // 开发期把 /api 代理到 NestJS 后端，避免跨域
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
