// Dev server for the React app. The proxy lets src/api/rooms.ts call
// fetch("/rooms") without hard-coding http://127.0.0.1:8000.
// Vite receives the request and forwards it to FastAPI (backend/app/main.py).

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/rooms': 'http://127.0.0.1:8000',
      '/health': 'http://127.0.0.1:8000',
    },
  },
})
