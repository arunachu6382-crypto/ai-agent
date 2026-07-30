import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      // ── NVIDIA NIM Reverse Proxy ─────────────────────────────────
      // Browser fetches /api/nvidia/* → Vite Node server forwards to
      // https://integrate.api.nvidia.com/v1/* (server-to-server, no CORS).
      '/api/nvidia': {
        target: 'https://integrate.api.nvidia.com',
        changeOrigin: true,
        secure: true,
        timeout: 120000,      // 2 minutes timeout for slow LLM generations
        proxyTimeout: 120000, // 2 minutes socket timeout
        rewrite: (path) => path.replace(/^\/api\/nvidia/, '/v1'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const auth = req.headers['authorization'];
            if (auth) {
              proxyReq.setHeader('Authorization', auth);
            }
            const contentType = req.headers['content-type'];
            if (contentType) {
              proxyReq.setHeader('Content-Type', contentType);
            }
            proxyReq.setHeader('Accept', 'application/json');
          });

          proxy.on('proxyRes', (proxyRes, req) => {
            if (proxyRes.statusCode >= 400) {
              let body = '';
              proxyRes.on('data', (chunk) => { body += chunk; });
              proxyRes.on('end', () => {
                console.warn(
                  `[Vite Proxy] NVIDIA ${proxyRes.statusCode} for ${req.method} ${req.url}:`,
                  body.slice(0, 300)
                );
              });
            }
          });

          proxy.on('error', (err, req, res) => {
            console.error(`[Vite Proxy] NVIDIA socket error on ${req?.url}:`, err.message);
            if (res && !res.headersSent && typeof res.writeHead === 'function') {
              res.writeHead(502, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ detail: `NVIDIA Proxy Error: ${err.message}` }));
            }
          });
        },
      },
    },
  },
})
