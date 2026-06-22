import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Vite config with a tiny dev-only middleware that loads /api/chat.js
 * so `npm run dev` mirrors the Vercel /api routing in production.
 */
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          const mod = await server.ssrLoadModule('/api/chat.js')
          let body = ''
          req.setEncoding('utf8')
          req.on('data', (c) => (body += c))
          req.on('end', async () => {
            req.body = body ? JSON.parse(body) : {}
            const wrap = {
              statusCode: 200,
              _headers: {},
              setHeader(k, v) { this._headers[k] = v },
              status(code) { this.statusCode = code; return this },
              json(obj) {
                res.statusCode = this.statusCode
                res.setHeader('Content-Type', 'application/json')
                for (const [k, v] of Object.entries(this._headers)) res.setHeader(k, v)
                res.end(JSON.stringify(obj))
              },
            }
            await mod.default(req, wrap)
          })
        } catch (e) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: e.message }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localApi()],
})
