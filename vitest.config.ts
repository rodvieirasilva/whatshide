import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify('3.0.0'),
    __GIT_COMMIT_SHORT__: JSON.stringify('abc1234'),
    __GIT_COMMIT_FULL__: JSON.stringify('abc1234567890abcdef1234567890abcdef12345'),
    __BUILD_TIMESTAMP__: JSON.stringify('2026-12-04T17:40:00.000Z'),
    __REPO_URL__: JSON.stringify('https://github.com/rodvieirasilva/whatshide'),
    __INCLUDE_TEST_IDS__: JSON.stringify(true),
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    include: ['tests/unit/**/*.test.ts', 'tests/integration/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'json-summary'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.d.ts'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
});
