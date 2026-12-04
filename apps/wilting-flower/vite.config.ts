// Dev server for the React app. The proxy lets src/api/rooms.ts call
// fetch("/rooms") without hard-coding http://127.0.0.1:8000 when
// VITE_API_BASE is unset. Production builds use base /wilting-flower/
// for GitHub Pages (alvasi.github.io/wilting-flower).

import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = env.VITE_BASE_PATH || (mode === 'production' ? '/wilting-flower/' : '/')

  return {
    plugins: [react()],
    base,
    server: {
      proxy: {
        '/rooms': 'http://127.0.0.1:8000',
        '/health': 'http://127.0.0.1:8000',
      },
    },
  }
})
