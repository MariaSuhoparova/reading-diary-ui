import { defineConfig } from 'vite';

export default defineConfig({
  base: '/reading-diary-ui/',
  test: {
    environment: 'jsdom'
  }
});
