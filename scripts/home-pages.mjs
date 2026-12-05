import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { languages, siteText, origin, homePath, imagePath } from '../src/data/site.mjs'

const escape = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
export function homePage(source, lang) {
  const copy = siteText[lang]
  let html = source.replace(/<html lang="[^"]+">/, `<html lang="${lang}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${copy.title}</title>`)
    .replace(/<link rel="canonical" href="[^"]+"\s*\/?\s*>/, `<link rel="canonical" href="${origin + homePath(lang)}" />`)
    .replace(/\s*<link rel="alternate" hreflang="[^"]+"[^>]*>/g, '')
    .replace(/\s*<meta (?:property|name)="(?:og:locale:alternate|twitter:image:alt)"[^>]*>/g, '')
  const values = {
    description: copy.description,
    'og:title': copy.title, 'og:description': copy.description, 'og:site_name': copy.portfolio,
    'og:locale': copy.locale, 'og:url': origin + homePath(lang),
    'og:image': origin + imagePath(null, lang), 'og:image:secure_url': origin + imagePath(null, lang), 'og:image:alt': copy.portfolio,
    'twitter:title': copy.title, 'twitter:description': copy.description, 'twitter:image': origin + imagePath(null, lang),
  }
  for (const [key, value] of Object.entries(values)) html = html.replace(new RegExp(`(<meta\\s+(?:property|name)="${key}"\\s+content=")[^"]*("\\s*\\/?>)`), (_, before, after) => before + escape(value) + after)
  const alternates = ['ko','en','x-default'].map(language => `<link rel="alternate" hreflang="${language}" href="${origin + homePath(language === 'en' ? 'en' : 'ko')}" />`).join('\n    ')
  return html.replace('</head>', `    ${alternates}\n    <meta property="og:locale:alternate" content="${copy.alternateLocale}" />\n    <meta name="twitter:image:alt" content="${escape(copy.portfolio)}" />\n  </head>`)
}
if (process.argv.includes('--build')) {
  const source = readFileSync('dist/index.html', 'utf8')
  for (const lang of languages) {
    const dir = lang === 'en' ? 'dist/en' : 'dist'
    mkdirSync(dir, { recursive: true })
    writeFileSync(`${dir}/index.html`, homePage(source, lang))
  }
}
