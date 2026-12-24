/// <reference types="vitest/config" />
import path from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // The router plugin runs before React so it can code-split route files first.
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      generatedRouteTree: './src/route-tree.gen.ts',
    }),
    react(),
    tailwindcss(),
  ],
  server: {
    // Development requests to /api go to your backend on port 8080.
    proxy: { '/api': { target: 'http://localhost:8080', changeOrigin: true } },
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/integrations/test-setup.ts'],
    css: false,
    // A backend set in .env must not reach the tests.
    env: { VITE_API_URL: '' },
    // Whole routes render here, which a busy machine or a small CI runner does slowly.
    testTimeout: 30_000,
  },
})
