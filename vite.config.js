import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// outDir = dist-new : folder yang disajikan nginx (root watch.godenpg.dev).
// Dev proxy: /api/* → api.godenpg.dev/v1/* (Bearer inject via env).
// Prod: nginx handles proxy + Bearer server-side.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist-new', emptyOutDir: true },
  server: {
    proxy: {
      '/api': {
        target: 'https://api.godenpg.dev',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/v1'),
        headers: process.env.GODENPG_KEY
          ? { Authorization: `Bearer ${process.env.GODENPG_KEY}` }
          : {},
      },
    },
  },
})
