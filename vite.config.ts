import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const API_TARGET = 'http://localhost:8080'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    // Khớp với app.cors.allowed-origins + app.auth.frontend-base-url của backend
    port: 3000,
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
      '/oauth2': { target: API_TARGET, changeOrigin: true },
      '/login/oauth2': { target: API_TARGET, changeOrigin: true },
    },
  },
})
