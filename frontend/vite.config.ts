import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiUrl = process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:2001'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 2000,
    strictPort: true,
    proxy: {
      '/api': {
        target: apiUrl,
        changeOrigin: true,
      },
    },
  },
})
