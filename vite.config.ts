import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Load .env so the proxy can read VITE_SLACK_BOT_TOKEN (Vite doesn't put .env into process.env for Node by default)
  const env = loadEnv(mode, process.cwd(), '')
  const SLACK_TOKEN = env.VITE_SLACK_BOT_TOKEN || env.SLACK_BOT_TOKEN || ''

  return {
  plugins: [
    react(),
    tailwindcss(),
    // Proxy Slack API from server to avoid CORS (browser cannot send Authorization to slack.com)
    {
      name: 'slack-api-proxy',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.method !== 'POST' || !req.url?.startsWith('/api/slack/')) {
            next()
            return
          }
          const path = req.url.replace('/api/slack/', '')
          if (path !== 'conversations.create' && path !== 'chat.postMessage' && path !== 'conversations.invite') {
            next()
            return
          }
          if (!SLACK_TOKEN) {
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Slack token not configured on server (VITE_SLACK_BOT_TOKEN or SLACK_BOT_TOKEN in .env)' }))
            return
          }
          let body = ''
          req.on('data', (chunk) => { body += chunk })
          req.on('end', async () => {
            try {
              const target = `https://slack.com/api/${path}`
              const proxyRes = await fetch(target, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${SLACK_TOKEN}`,
                },
                body: body || undefined,
              })
              const data = await proxyRes.json().catch(() => ({}))
              res.statusCode = proxyRes.status
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(data))
            } catch (e) {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: false, error: String(e) }))
            }
          })
        })
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  assetsInclude: ['**/*.svg', '**/*.csv'],
  }
})
