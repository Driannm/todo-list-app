/// <reference types="vitest" />
import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts'],
      thresholds: {
        // Validators: 100%
        'src/state/validators.ts': {
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100,
        },
        // State Manager: ≥ 95%
        'src/state/manager.ts': {
          lines: 95,
          functions: 95,
          branches: 95,
          statements: 95,
        },
        // Storage Service: ≥ 90%
        'src/storage/storage.ts': {
          lines: 90,
          functions: 90,
          branches: 90,
          statements: 90,
        },
        // UI Render functions: ≥ 80%
        'src/ui/render.ts': {
          lines: 80,
          functions: 80,
          branches: 80,
          statements: 80,
        },
      },
    },
  },
});
