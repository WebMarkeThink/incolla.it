import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        guida: resolve(__dirname, 'guida/index.html'),
        phishing: resolve(__dirname, 'phishing/index.html'),
        apiMcp: resolve(__dirname, 'api-mcp/index.html'),
      },
    },
  },
});
