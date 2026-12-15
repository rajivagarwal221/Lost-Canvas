import { recipient } from './recipient.js'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import handler from './api/sketchbook.js'

function localBook(server) {
  const filename = 'private/Sketchbook-password.txt'
  if (!process.env.SKETCHBOOK_LOCK && recipient && fs.existsSync(filename)) {
    const digest = createHash('sha256')
      .update(fs.readFileSync(filename, 'utf8').trim())
      .digest('hex')
    process.env.SKETCHBOOK_LOCK = JSON.stringify({ digest, name: recipient })
  }
  server.middlewares.use('/api/sketchbook', async (req, res) => {
    if (
      !/^127\.0\.0\.1(:\d+)?$/.test(req.headers.host) ||
      (req.headers.origin &&
        req.headers.origin !== 'http://' + req.headers.host)
    ) {
      res.writeHead(403).end()
      return
    }
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (body.length > 1024) {
        res.writeHead(413).end()
        return
      }
    }
    try {
      req.body = JSON.parse(body || '{}')
    } catch {
      res.writeHead(400).end()
      return
    }
    res.status = (code) => {
      res.statusCode = code
      return res
    }
    res.json = (value) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(value))
    }
    handler(req, res)
  })
}
// The public address used in the share card. On Vercel the production
// hostname is provided at build time; SITE_URL overrides it.
function siteUrl() {
  const raw =
    process.env.SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    'the-lost-canvas-eta.vercel.app'
  return (/^https?:\/\//.test(raw) ? raw : 'https://' + raw).replace(/\/+$/, '')
}
export default defineConfig(({ mode }) => {
  const birthday = mode === 'birthday'
  const memories =
    birthday && fs.existsSync('private/memories.json')
      ? JSON.parse(fs.readFileSync('private/memories.json', 'utf8')).map(
          (m) => ({
            ...m,
            photo: m.photo
              ? 'data:image/' +
                m.photo.split('.').pop() +
                ';base64,' +
                fs.readFileSync('private/' + m.photo, 'base64')
              : null,
          }),
        )
      : []
  return {
    build:
      birthday || mode === 'standalone'
        ? { rollupOptions: { input: 'legacy.html' } }
        : {},
    plugins: [
      react(),
      {
        name: 'local-sketchbook',
        apply: 'serve',
        configureServer(server) {
          localBook(server)
          if (birthday)
            server.middlewares.use((req, res, next) => {
              if (req.url === '/') req.url = '/legacy.html'
              next()
            })
        },
        configurePreviewServer: localBook,
      },
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl()),
      },
    ],
    base: './',
    server: {
      host: '127.0.0.1',
      fs: {
        deny: [
          '**/private/**',
          '**/private-build/**',
          '.env',
          '.env.*',
          '*.pem',
          '**/.git/**',
        ],
      },
    },
    define: {
      GIFT: JSON.stringify(birthday ? recipient || 'Friend' : ''),
      MEMORIES: JSON.stringify(memories),
    },
  }
})
