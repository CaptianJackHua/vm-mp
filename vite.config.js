import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 相对路径 base：同一份构建产物可同时部署在根路径与 GitHub Pages 子路径（/vm-mp/）
  base: './',
  server: {
    port: 5180,
    strictPort: true,
    host: '0.0.0.0',
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 2000
  }
});
