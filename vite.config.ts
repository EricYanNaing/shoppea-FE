import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        configure(proxy) {
          // Keep same-origin development requests working when Vite chooses another port.
          proxy.on('proxyReq', (outgoing, req) => {
            if (
              req.headers.origin &&
              req.headers.origin === 'http://' + req.headers.host &&
              /^((localhost)|(127\.0\.0\.1)):\d+$/.test(req.headers.host ?? '')
            ) {
              outgoing.setHeader('Origin', 'http://localhost:5173')
            }
          })
        },
      },
    },
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'jsdom' },
})
