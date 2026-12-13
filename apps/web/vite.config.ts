import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  // checklist Tauri: không clear màn hình (để còn thấy lỗi Rust), port cố định khớp devUrl
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    watch: {
      // không watch artifact Rust — file exe bị lock trên Windows làm crash watcher
      ignored: ['**/src-tauri/**'],
    },
  },
  resolve: {
    alias: {
      '@school': path.resolve(__dirname, '../../packages/school-profiles/src'),
      // taibu-core/liuyao import 'crypto' (node) để seed RNG — shim sha256 cho webview
      crypto: path.resolve(__dirname, './src/lib/crypto-shim.ts'),
    },
  },
});
