import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { png, outline } from './social-images.mjs'
import { projectContent } from '../src/data/project-content.mjs'
import { languages } from '../src/data/site.mjs'

const dir = '.preview/social'
mkdirSync(dir, { recursive: true })
const cards = [
  ['main-before', '기존 메인', 'public/og-image-20260902.png'],
  ...languages.flatMap(lang => [
    [`main-${lang}`, `Main · ${lang.toUpperCase()}`, `dist/og-image${lang === 'en' ? '-en' : ''}.png`],
    ...projectContent(lang).flatMap(s => s.entries).map(p => [`${p.id}-${lang}`, `${p.title} · ${lang.toUpperCase()}`, `dist/social/${lang}/${p.id}.png`]),
  ]),
]
for (const [id, , file] of cards) {
  copyFileSync(file, `${dir}/${id}.png`)
  if (id !== 'main-before') copyFileSync(file.replace('.png', id.startsWith('main-') ? '-rendered.svg' : '.svg'), `${dir}/${id}.svg`)
}
const img = (id, x, y, width) => `<image href="data:image/png;base64,${readFileSync(`${dir}/${id}.png`).toString('base64')}" x="${x}" y="${y}" width="${width}" height="${width * 627 / 1200}"/>`
const label = (text, x, y) => outline(text, { x, y, size: 20, weight: 650, fill: '#19283F' }).svg
function sheet(name, width, height, body) {
  writeFileSync(`${dir}/${name}.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#FFFFFF"/>${body}</svg>`, width))
}
sheet('main-comparison', 1248, 385, label('이전', 16, 34) + label('한국어 초안', 640, 34) + img('main-before', 12, 56, 600) + img('main-ko', 636, 56, 600))
sheet('bilingual-main', 1248, 385, languages.map((lang, i) => label(lang.toUpperCase(), 16 + i * 624, 34) + img(`main-${lang}`, 12 + i * 624, 56, 600)).join(''))
const featured = ['rhwp','chika-chika','turtle-school']
sheet('project-cards', 1248, 1140, featured.flatMap((id, row) => languages.map((lang, col) => label(`${id} · ${lang.toUpperCase()}`, 16 + col * 624, 28 + row * 380) + img(`${id}-${lang}`, 12 + col * 624, 48 + row * 380, 600))).join(''))
sheet('mobile-thumbnails', 776, 1000, ['main',...featured].flatMap((id, row) => languages.map((lang, col) => label(`${id} · ${lang.toUpperCase()} · 360px`, 16 + col * 388, 28 + row * 250) + img(`${id}-${lang}`, 16 + col * 388, 46 + row * 250, 360))).join(''))
for (const lang of languages) {
  const entries = cards.filter(c => c[0].endsWith(`-${lang}`) && !c[0].startsWith('main-'))
  sheet(`all-projects-${lang}`, 1176, Math.ceil(entries.length / 3) * 250, entries.map(([id], i) => label(id, 16 + i % 3 * 392, 28 + Math.floor(i / 3) * 250) + img(id, 16 + i % 3 * 392, 46 + Math.floor(i / 3) * 250, 360)).join(''))
}
const escape = text => text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
const figure = ([id, name], mobile = false) => `<figure><figcaption>${escape(name)} · <a href="${id}.png">PNG</a>${id === 'main-before' ? '' : ` · <a href="${id}.svg">SVG</a>`}</figcaption><img src="${id}.png" width="${mobile ? 360 : 1200}" height="${mobile ? 188 : 627}" alt="${escape(name)}"></figure>`
writeFileSync(`${dir}/index.html`, `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KO/EN 공유 이미지 검토</title><style>body{margin:0;padding:32px;background:#f2f5f9;color:#19283f;font:16px/1.6 system-ui,sans-serif}main{max-width:1248px;margin:auto}h1{font-size:28px}h2{font-size:20px}img{display:block;max-width:100%;height:auto}a{color:#30537f}figure{margin:0 0 32px}section{padding:24px;background:white;border-radius:20px;margin:24px 0}.comparison{display:grid;grid-template-columns:1fr 1fr;gap:24px}.mobile img{width:360px}.mobile{display:flex;flex-wrap:wrap;gap:24px}@media(max-width:700px){body{padding:16px}.comparison{grid-template-columns:1fr}section{padding:16px}}</style><main><h1>KO/EN 공유 이미지 검토</h1><p>1200 × 627 · 공개 배포 전 로컬 초안 · 메인 2종 + 프로젝트 36종</p><p>한·영 메인 카드는 텍스트로 구성했습니다.</p><p><a href="http://127.0.0.1:4176/portfolio/">한국어 홈</a> · <a href="http://127.0.0.1:4176/portfolio/en/">English home</a> · <a href="http://127.0.0.1:4176/portfolio/en/projects/rhwp.html">English rhwp detail</a></p><section><h2>메인: 한국어 / English</h2><div class="comparison">${languages.map(lang => figure(cards.find(c => c[0] === `main-${lang}`))).join('')}</div><a href="main-comparison.png">기존 이미지와 비교</a></section><section><h2>프로젝트: 한국어 / English</h2>${projectContent('ko').flatMap(s=>s.entries).map(p => `<div class="comparison">${languages.map(lang=>figure(cards.find(c=>c[0]===`${p.id}-${lang}`))).join('')}</div>`).join('')}</section><section><h2>모바일 썸네일 · 360px</h2><div class="mobile">${['main',...featured].flatMap(id=>languages.map(lang=>figure(cards.find(c=>c[0]===`${id}-${lang}`),true))).join('')}</div></section></main></html>`)
console.log(`Review gallery: ${dir}/index.html`)
