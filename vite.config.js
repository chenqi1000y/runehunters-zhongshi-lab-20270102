import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 18828, host: true },
  build: { target: 'es2020' }
});
