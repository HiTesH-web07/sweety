import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['server/tests/**/*.test.js'],
    // The API tests share one database, so test files run one after another.
    fileParallelism: false,
  },
});
