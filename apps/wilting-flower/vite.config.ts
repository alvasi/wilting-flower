// Dev: empty VITE_API_BASE → Vite proxies /rooms to FastAPI.
// Production: .env.production sets Pages base path + Render API origin.

import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = env.VITE_BASE_PATH || (mode === 'production' ? '/wilting-flower/' : '/')

  if (mode === 'production' && !env.VITE_API_BASE?.trim()) {
    throw new Error(
      'VITE_API_BASE is required for production builds (see .env.production).',
    )
  }

  return {
    plugins: [react()],
    base,
    server: {
      proxy: {
        '/rooms': 'http://127.0.0.1:8000',
        '/health': 'http://127.0.0.1:8000',
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    },
  }
})
