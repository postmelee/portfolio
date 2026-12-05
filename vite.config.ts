import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { projectPages } from './scripts/project-pages.mjs'
import { homePage } from './scripts/home-pages.mjs'
import { readFileSync } from 'node:fs'

export default defineConfig({
  base: '/portfolio/',
  plugins: [react(), {
    name: 'project-detail-preview',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url || '').split('?')[0].replace(/^\/portfolio\//, '/').slice(1)
        if (path === 'en/' || path === 'en/index.html' || path === '' || path === 'index.html') {
          try {
            const html = await server.transformIndexHtml(req.url || '/', homePage(readFileSync('index.html', 'utf8'), path.startsWith('en/') ? 'en' : 'ko'))
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(html)
          } catch (error) { next(error) }
          return
        }
        if (!path.startsWith('projects/') && !path.startsWith('en/projects/')) return next()
        const html = projectPages().get(path)
        if (!html) return next()
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(html)
      })
    },
  }],
})
