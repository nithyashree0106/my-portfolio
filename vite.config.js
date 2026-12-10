
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const saveContent = () => ({
  name: 'save-content',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__save', (req, res) => {
      const ip = req.socket.remoteAddress || ''
      const local = /^(::1|127.0.0.1|::ffff:127.0.0.1)$/.test(ip)
      if (req.method !== 'POST' || !local) {
        res.statusCode = 403
        return res.end('forbidden')
      }
      let body = ''
      req.on('data', c => (body += c))
      req.on('end', () => {
        try {
          JSON.parse(body)
          const file = new URL('./src/content.json', import.meta.url)
          if (existsSync(file)) {
            copyFileSync(file, new URL('./src/content.backup.json', import.meta.url))
          }
          writeFileSync(file, body)
          res.end('ok')
        } catch {
          res.statusCode = 400
          res.end('bad')
        }
      })
    })
  },
})

export default defineConfig({
  plugins: [react(), saveContent()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
})
