import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The Floci endpoint to proxy to (defaults to the standard local port 4566).
const FLOCI_ENDPOINT = process.env.FLOCI_ENDPOINT ?? 'http://localhost:4566'

// Vite dev-server proxy: the browser talks to the same origin (/aws) and Vite
// forwards to Floci. This sidesteps the fact that Floci's cognito-idp endpoint
// does not emit CORS headers, which would otherwise block a browser SPA.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/aws': {
        target: FLOCI_ENDPOINT,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/aws/, ''),
      },
    },
  },
})
