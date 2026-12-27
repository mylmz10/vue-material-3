import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'vue-material-3': path.resolve(__dirname, './src/main.js'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup/dialog.js'],
    include: ['tests/**/*.spec.{js,ts}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
});
