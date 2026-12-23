import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The API tests share one database, so test files run one after another.
    fileParallelism: false,
    projects: [
      {
        extends: true,
        test: { name: 'server', environment: 'node', include: ['server/**/*.test.js'] },
      },
      {
        extends: true,
        plugins: [react()],
        test: { name: 'client', environment: 'jsdom', include: ['client/**/*.test.{js,jsx}'] },
      },
    ],
  },
});
