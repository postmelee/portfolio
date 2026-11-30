import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { projectPages } from './scripts/project-pages.mjs'

export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'project-detail-preview',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url || '').split('?')[0].slice(1)
        if (!path.startsWith('projects/')) return next()
        const html = projectPages().get(path)
        if (!html) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(html)
      })
    },
  }],
})
