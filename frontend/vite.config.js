import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/submit': 'http://localhost:8000',
      '/stats': 'http://localhost:8000',
      '/responses': 'http://localhost:8000',
    }
  }
})
