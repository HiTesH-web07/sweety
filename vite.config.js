import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '');

  return {
    root: 'client',
    plugins: [react()],
    build: { outDir: path.resolve(import.meta.dirname, 'dist'), emptyOutDir: true },
    server: {
      port: 5173,
      proxy: { '/api': `http://localhost:${env.PORT || 4000}` },
    },
  };
});
