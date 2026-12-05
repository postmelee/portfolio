import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { openSync } from 'fontkit'
import { Resvg } from '@resvg/resvg-js'
import { projectContent } from '../src/data/project-content.mjs'
import { languages, siteText } from '../src/data/site.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const fontPath = resolve(root, 'scripts/assets/fonts/NotoSansKR.ttf')
const expectedFontHash = '194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252'
if (createHash('sha256').update(readFileSync(fontPath)).digest('hex') !== expectedFontHash) throw new Error('Social card font checksum mismatch')
const baseFont = openSync(fontPath)
const fonts = new Map()
const fontFor = weight => {
  if (!fonts.has(weight)) fonts.set(weight, baseFont.getVariation({ wght: weight }))
  return fonts.get(weight)
}
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))
const decode = value => value.replace(/&(amp|lt|gt|quot|apos);/g, (_, entity) => ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[entity]))
const n = value => Number(value.toFixed(4))
export const dimensions = { width: 1200, height: 627 }

// Measure and outline with the same pinned font. Neither SVG nor PNG depends on
// the host's font fallback, browser, device pixel ratio, or network connection.
export function outline(text, { x = 0, y = 0, size = 32, weight = 500, spacing = 0, fill = '#34445C' } = {}) {
  const font = fontFor(weight)
  const run = font.layout(text)
  const scale = size / font.unitsPerEm
  let pen = 0
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
  const paths = run.glyphs.map((glyph, i) => {
    if (glyph.id === 0) throw new Error(`Unsupported glyph in social card: ${text}`)
    const pos = run.positions[i]
    const gx = x + pen + pos.xOffset * scale
    const gy = y - pos.yOffset * scale
    if (glyph.path.commands.length) {
      const box = glyph.bbox
      left = Math.min(left, gx + box.minX * scale)
      right = Math.max(right, gx + box.maxX * scale)
      top = Math.min(top, gy - box.maxY * scale)
      bottom = Math.max(bottom, gy - box.minY * scale)
    }
    pen += pos.xAdvance * scale + (i < run.glyphs.length - 1 ? spacing : 0)
    return `<path transform="translate(${n(gx)} ${n(gy)}) scale(${n(scale)} ${n(-scale)})" d="${glyph.path.toSVG()}"/>`
  }).join('')
  return { svg: `<g aria-label="${escape(text)}" fill="${fill}">${paths}</g>`, width: Math.max(pen, right - x), box: { left, top, right, bottom } }
}

function assertInside(box, area, label) {
  if (box.left < area.left || box.top < area.top || box.right > area.right || box.bottom > area.bottom) {
    throw new Error(`${label} exceeds its social card region: ${JSON.stringify(box)}`)
  }
}
function fit(text, { size, minSize, weight, width, maxLines = 2 }) {
  if (typeof text !== 'string' || !text.trim() || text.length > 300 || /[\r\n\t]/.test(text)) throw new Error('Invalid social card text (1–300 characters, no control whitespace)')
  const measure = (s, fontSize) => outline(s, { size: fontSize, weight }).width
  for (let fontSize = size; fontSize >= minSize; fontSize -= 2) {
    if (measure(text, fontSize) <= width) return { lines: [text], size: fontSize }
  }
  // Prefer word boundaries, but allow a long Korean/Latin token to wrap safely.
  const lines = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word
    if (measure(candidate, minSize) <= width) { line = candidate; continue }
    if (line) { lines.push(line); line = '' }
    for (const char of Array.from(word)) {
      if (measure(line + char, minSize) > width) { lines.push(line); line = '' }
      line += char
    }
  }
  if (line) lines.push(line)
  if (lines.length > maxLines) throw new Error(`Social card text needs more than ${maxLines} lines: ${text}`)
  return { lines, size: minSize }
}

export function renderProjectCard(project, lang = 'ko') {
  const { role, description: summary, technologies } = project.socialCard || {}
  if (!/^[a-z0-9-]+$/.test(project.id)) throw new Error('Invalid social card project id')
  if (!Array.isArray(technologies) || technologies.length < 3 || technologies.length > 4) throw new Error('Social cards require 3–4 technologies')
  const left = 92
  const right = 1108
  const records = []
  let content = ''
  let bottom = 0

  function addLine(value, options, top, label, x = left) {
    const { box } = outline(value, options)
    const result = outline(value, { ...options, x: x - box.left, y: top - box.top })
    assertInside(result.box, { left: left - 0.001, right, top: 0, bottom: 627 }, value)
    records.push({ label, text: value, fill: options.fill, ...result.box })
    content += result.svg
    return result.box.bottom
  }

  function addBlock(value, style, gap, label) {
    const { lines, size } = fit(value, { ...style, width: right - left - 8 })
    bottom += gap
    lines.forEach((line, index) => {
      const lineGap = index ? 10 : 0
      bottom = addLine(line, { size, weight: style.weight, fill: style.fill }, bottom + lineGap, label)
    })
  }

  addBlock(project.title, { size: 68, minSize: 48, weight: 800, fill: '#111111' }, 0, 'title')
  addBlock(role, { size: 32, minSize: 28, weight: 650, fill: '#262626' }, 24, 'role')
  addBlock(summary, { size: 30, minSize: 26, weight: 450, fill: '#383838' }, 32, 'description')

  const separatorY = bottom + 30
  content += `<path d="M${left} ${n(separatorY)}H${right}" stroke="#BDBDBD" stroke-width="2"/>`
  const techStyle = { size: 23, weight: 600, fill: '#383838' }
  let x = left, y = separatorY + 22
  for (const technology of technologies) {
    if (typeof technology !== 'string' || !technology.trim() || technology.length > 40 || /[\r\n\t]/.test(technology)) throw new Error('Invalid technology label')
    const width = Math.ceil(outline(technology, techStyle).width) + 40
    if (width > right - left) throw new Error('Technology label is too wide')
    if (x + width > right) { x = left; y += 56 }
    content += `<rect x="${x}" y="${n(y)}" width="${width}" height="44" rx="12" fill="#EEEEEE"/>`
    addLine(technology, techStyle, y + 10, 'technology', x + 20)
    x += width + 14
  }

  const offset = (627 - (y + 44)) / 2
  if (offset < 40) throw new Error('Project card content is too tall; shorten the text or technology tags')
  for (const record of records) {
    record.top += offset
    record.bottom += offset
  }
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="627" viewBox="0 0 1200 627" role="img" lang="${lang}"><title>${escape(project.title)}</title><rect width="1200" height="627" fill="#FFFFFF"/><g transform="translate(0 ${n(offset)})">${content}</g></svg>`,
    records,
  }

}

export function renderMainCard(lang = 'ko', source = readFileSync(resolve(root, 'public/og-image.svg'), 'utf8')) {
  const records = []
  let svg = source.replace(/<text\s+([^>]+)>([^<]*)<\/text>/g, (_, attrs, value) => {
    const a = Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]))
    const copy = siteText[lang].mainCard
    const fields = { name: copy.name, statement0: copy.statement[0], statement1: copy.statement[1] }
    const text = fields[a['data-field']] || decode(value)
    const options = { y: +a.y, size: +a['font-size'], weight: +a['font-weight'], spacing: +(a['letter-spacing'] || 0), fill: a.fill }
    const { box } = outline(text, options)
    const result = outline(text, { ...options, x: +a.x - box.left })
    assertInside(result.box, { left: 88, top: 65, right: 1112, bottom: 565 }, text)
    records.push({ text, ...result.box })
    return result.svg
  })
  svg = svg.replace(/href="([^":]+\.(png|jpg))"/g, (_, path, extension) => `href="data:image/${extension === 'jpg' ? 'jpeg' : 'png'};base64,${readFileSync(resolve(root, 'public', path)).toString('base64')}"`)
  return { svg, records }
}

export function png(svg, width = 1200) {
  return new Resvg(svg, { font: { loadSystemFonts: false }, fitTo: { mode: 'width', value: width } }).render().asPng()
}

export function buildSocialImages(output = resolve(root, 'public')) {
  const cards = new Map()
  for (const lang of languages) {
    cards.set(`og-image${lang === 'en' ? '-en' : ''}`, renderMainCard(lang))
    for (const project of projectContent(lang).flatMap(s => s.entries)) cards.set(`social/${lang}/${project.id}`, renderProjectCard(project, lang))
  }
  // This directory contains only generated cards. Remove stale cards when data
  // is hidden or loses its socialCard field, after validating all current cards.
  rmSync(resolve(output, 'social'), { recursive: true, force: true })
  for (const [path, card] of cards) {
    mkdirSync(dirname(resolve(output, path)), { recursive: true })
    writeFileSync(resolve(output, `${path.startsWith('og-image') ? path + '-rendered' : path}.svg`), card.svg)
    writeFileSync(resolve(output, `${path}.png`), png(card.svg))
  }
  return cards
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) buildSocialImages()
