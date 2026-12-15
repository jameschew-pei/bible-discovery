import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { staticEntries } from './build/staticEntries';

export default defineConfig({
  base: '/bible-discovery/',
  plugins: [react(), tailwindcss(), staticEntries()],
  server: { port: 5174, strictPort: true },
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
