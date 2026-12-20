import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { clearSafeRouter } from 'clear-safe-router/vite';

export default defineConfig({
  plugins: [react(), clearSafeRouter()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
  },
});
