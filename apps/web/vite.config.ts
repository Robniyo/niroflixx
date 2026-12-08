import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // When you run the site on your computer, forward API calls to the live server
      '/api': {
        target: 'https://niroflixx.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})