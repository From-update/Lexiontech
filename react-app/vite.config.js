import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, '/')
          if (!normalizedId.includes('/node_modules/')) return undefined
          if (normalizedId.includes('/node_modules/three/')) return 'three'
          if (normalizedId.includes('/node_modules/gsap/')) return 'gsap'
          if (/\/node_modules\/(motion|motion-dom|motion-utils)\//.test(normalizedId)) return 'motion'
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(normalizedId)) return 'react'
          if (/\/node_modules\/(react-router|react-router-dom|@remix-run)\//.test(normalizedId)) return 'router'
          return undefined
        },
      },
    },
  },
})
