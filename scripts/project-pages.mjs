import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import render from './project-page.cjs'

export function projectPages() {
  const data = JSON.parse(readFileSync('src/data/projects.json','utf8'))
  const pages = new Map()
  for (const project of data.sections.flatMap(s => s.entries).filter(p => p.websiteVisible !== false)) {
    const file = 'project-details/' + project.id + '.json'
    const cases = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : []
    pages.set('projects/' + project.id + '.html', render(project, cases))
  }
  return pages
}
if (process.argv.includes('--build')) {
  mkdirSync('dist/projects', {recursive:true})
  for (const [file,html] of projectPages()) writeFileSync('dist/'+file,html)
}
