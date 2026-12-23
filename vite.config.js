import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The key is read here, on the computer, and never reaches the browser.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/ia': {
          target: env.FREELLMAPI_URL || 'http://127.0.0.1:3001',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/ia/, '/v1'),
          headers: { Authorization: `Bearer ${env.FREELLMAPI_KEY}` },
        },
      },
    },
  }
})
