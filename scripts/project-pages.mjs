import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import render from './project-page.cjs'
import { projectContent } from '../src/data/project-content.mjs'
import { localize } from '../src/data/localization.mjs'
import { languages } from '../src/data/site.mjs'

export function projectPages() {
  const pages = new Map()
  for (const lang of languages) for (const project of projectContent(lang).flatMap(s => s.entries)) {
    const file = 'project-details/' + project.id + '.json'
    const cases = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : []
    pages.set((lang === 'en' ? 'en/' : '') + 'projects/' + project.id + '.html', render(project, localize(cases, lang), false, lang))
  }
  return pages
}
if (process.argv.includes('--build')) {
  for (const [file,html] of projectPages()) {
    mkdirSync(dirname('dist/' + file), {recursive:true})
    writeFileSync('dist/'+file,html)
  }
}
