import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@provenance/content-schema': new URL('../content-schema/src/index.ts', import.meta.url).pathname,
    },
  },
});
