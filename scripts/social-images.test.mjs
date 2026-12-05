import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { renderProjectCard, renderMainCard, png } from './social-images.mjs'
import renderPage from './project-page.cjs'
import { projectContent } from '../src/data/project-content.mjs'
import { localize } from '../src/data/localization.mjs'
import { languages, basePath, origin, homePath, projectPath, imagePath } from '../src/data/site.mjs'

const projects = projectContent('ko').flatMap(s => s.entries)
const cards = projects
const dimensions = buffer => [buffer.readUInt32BE(16), buffer.readUInt32BE(20)]
const meta = (html, name) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]+)"`))?.[1]

test('all KO/EN homes and project pages have distinct canonical URLs, reciprocal alternates, and correct PNGs', () => {
  for (const lang of languages) for (const id of [null, ...projects.map(p => p.id)]) {
    const path = id ? projectPath(id, lang) : homePath(lang) + 'index.html'
    const html = readFileSync('dist/' + path.slice(basePath.length), 'utf8')
    const pageUrl = origin + (id ? projectPath(id, lang) : homePath(lang))
    assert.ok(html.includes(`<html lang="${lang}">`), path)
    assert.ok(html.includes(`<link rel="canonical" href="${pageUrl}"`), path)
    assert.equal(meta(html, 'og:url'), pageUrl)
    assert.equal(meta(html, 'og:locale'), lang === 'en' ? 'en_US' : 'ko_KR')
    for (const alt of ['ko', 'en', 'x-default']) {
      const altLang = alt === 'en' ? 'en' : 'ko'
      const target = origin + (id ? projectPath(id, altLang) : homePath(altLang))
      assert.ok(html.includes(`hreflang="${alt}" href="${target}"`), path + ' ' + alt)
    }
    const image = origin + imagePath(id, lang)
    for (const tag of ['og:image', 'og:image:secure_url', 'twitter:image']) assert.equal(meta(html, tag), image)
    assert.equal(meta(html, 'og:image:width'), '1200')
    assert.equal(meta(html, 'og:image:height'), '627')
    assert.equal(meta(html, 'twitter:card'), 'summary_large_image')
    const file = 'dist/' + imagePath(id, lang).slice(basePath.length)
    assert.ok(existsSync(file), file)
    assert.deepEqual(dimensions(readFileSync(file)), [1200, 627])
    if (id) {
      const other = lang === 'ko' ? 'en' : 'ko'
      assert.ok(html.includes(`href="${projectPath(id, other)}"`), 'same-project language switch')
      assert.ok(html.includes(`href="${homePath(lang)}#${id}"`), 'localized home link')
    } else {
      assert.match(html, /src="\/portfolio\/assets\/[^"]+\.js"/)
    }
  }
})

test('same inputs produce byte-identical SVG and PNG, without external fonts/images', () => {
  for (const lang of languages) for (const render of [() => renderMainCard(lang), ...projectContent(lang).flatMap(s => s.entries).map(p => () => renderProjectCard(p, lang))]) {
    const first = render(), second = render()
    assert.equal(first.svg, second.svg)
    assert.doesNotMatch(first.svg, /<text\b|href="https?:/)
    assert.deepEqual(png(first.svg), png(second.svg))
    assert.deepEqual(dimensions(png(first.svg)), [1200, 627])
  }
})

test('main card has the new role, enlarged contacts, no photo, and safe bounds', () => {
  const source = readFileSync('public/og-image.svg', 'utf8')
  assert.match(source, /Frontend Engineer/)
  assert.doesNotMatch(source, /Frontend Developer|linkedin-profile\.jpg|OpenToWork/i)
  assert.match(source, /font-size="28"[^>]*>meleeisdeveloping/)
  assert.doesNotMatch(source, /<image\b|portraitClip/)
  for (const [lang, filename] of [['ko', 'og-image.png'], ['en', 'og-image-en.png']]) {
    const rendered = renderMainCard(lang)
    assert.doesNotMatch(rendered.svg, /<image\b|data:image/)
    assert.deepEqual(png(rendered.svg), readFileSync('dist/' + filename))
    assert.equal(rendered.records[0].text, lang === 'ko' ? '이태규' : 'Taegyu Lee')
    assert.doesNotMatch(rendered.svg, /포트폴리오|Portfolio/)
    assert.doesNotMatch(rendered.svg, /강남대학교|Kangnam University/)
    const first = rendered.records[0]
    const last = rendered.records.at(-1)
    assert.ok(Math.abs(first.top - (627 - last.bottom)) < 10)
    for (const [index, record] of rendered.records.entries()) {
      assert.ok(Math.abs(record.left - 92) < 0.001)
      assert.ok(record.left >= 88 && record.right <= 1112)
      assert.ok(record.top >= 65 && record.bottom <= 565)
      if (index) assert.ok(record.top > rendered.records[index - 1].bottom)
    }
  }
})

test('long titles and summaries wrap without overlap; excessive text/tags fail clearly', () => {
  const project = structuredClone(cards[0])
  project.title = '프로젝트 이름이 길어져도 안전하게 두 줄로 표시되는 프로젝트'
  project.socialCard.description = '프론트엔드 개발 · 사용자 입력 흐름과 복잡한 성적 비교 시각화 기능을 구현하고 검증한 프로젝트의 설명'
  const card = renderProjectCard(project)
  const titles = card.records.filter(r => r.label === 'title')
  const summaries = card.records.filter(r => r.label === 'description')
  const tags = card.records.filter(r => r.label === 'technology')
  assert.equal(titles.length, 2)
  assert.equal(summaries.length, 2)
  assert.ok(Math.max(...titles.map(r => r.bottom)) < Math.min(...summaries.map(r => r.top)))
  assert.ok(Math.max(...summaries.map(r => r.bottom)) < Math.min(...tags.map(r => r.top)))
  assert.throws(() => renderProjectCard({ ...project, title: '매우긴이름'.repeat(60) }), /lines|Invalid/)
  project.socialCard.technologies.push('React', 'Vite')
  assert.throws(() => renderProjectCard(project), /3–4/)
  assert.throws(() => renderProjectCard({ ...cards[0], id: '../outside' }), /Invalid/)
  const fourTags = structuredClone(cards[0])
  fourTags.socialCard.technologies = ['React Native for Web', 'TypeScript Development', 'WebAssembly Components', 'Visual Regression Tests']
  const tagBounds = renderProjectCard(fourTags).records.filter(r => r.label === 'technology')
  assert.equal(tagBounds.length, 4)
  assert.ok(tagBounds[3].top > tagBounds[0].bottom, 'long tags use a second row')
  assert.ok(tagBounds.every(r => r.right <= 1104 && r.bottom <= 541))
})

test('text is escaped in SVG/metadata; inline editor preview retains its metadata-free behavior', () => {
  const p = structuredClone(cards[0])
  p.title = 'A & B <C>'
  p.socialCard.description = '개발 · "인용" & <태그> 처리'
  assert.match(renderProjectCard(p).svg, /A &amp; B &lt;C&gt;/)
  assert.match(renderPage(p), /&quot;인용&quot; &amp; &lt;태그&gt;/)
  assert.doesNotMatch(renderPage(p, [], true), /og:image|twitter:image/)
})

test('project card text meets 4.5:1 contrast against its background', () => {
  const luminance = hex => {
    const linear = hex.match(/[a-f\d]{2}/gi).map(c => parseInt(c, 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722
  }
  for (const { label, fill } of renderProjectCard(cards[0]).records) {
    const background = label === 'technology' ? 'EEEEEE' : 'FFFFFF'
    assert.ok((luminance(background) + .05) / (luminance(fill) + .05) >= 4.5, label)
  }
})

test('translation preserves dates, evidence URLs, roles, technologies, and numerical claims', () => {
  const ko = projectContent('ko'), en = projectContent('en')
  const numbers = text => (text.match(/\d+(?:[.,]\d+)*/g) || []).sort()
  function compare(a, b, key = '') {
    if (key === 'socialCard') return
    if (['id','period','href','url','role','stacks','highlightedStacks'].includes(key)) { assert.deepEqual(b, a, key); return }
    if (typeof a === 'string') { assert.deepEqual(numbers(b), numbers(a), a); return }
    if (Array.isArray(a)) assert.equal(a.length, b.length)
    if (a && typeof a === 'object') for (const k of Object.keys(a)) compare(a[k], b[k], k)
  }
  compare(ko, en)
  const cases = JSON.parse(readFileSync('project-details/rhwp.json', 'utf8'))
  compare(cases, localize(cases, 'en'))
  assert.throws(() => localize('아직 번역하지 않은 새 문장', 'en'), /Missing English/)
})

test('cards use the specified roles and names; missing cards fall back to a localized main image', () => {
  const roles = { rhwp: 'Collaborator', 'chika-chika': 'Frontend Developer (Early Team)', 'turtle-school': 'Frontend Developer' }
  for (const lang of languages) for (const project of projectContent(lang).flatMap(s => s.entries)) {
    const card = renderProjectCard(project, lang)
    assert.equal(card.records.find(r => r.label === 'role').text, roles[project.id] || project.socialCard.role)
    assert.equal(card.records[0].label, 'title')
    assert.doesNotMatch(card.svg, /이태규 포트폴리오|Taegyu Lee’s Portfolio/)
    for (const [, rgb] of card.svg.matchAll(/(?:fill|stroke)="#([a-fA-F0-9]{6})"/g)) {
      assert.equal(rgb.slice(0, 2), rgb.slice(2, 4))
      assert.equal(rgb.slice(2, 4), rgb.slice(4))
    }
    const { socialCard, ...withoutCard } = project
    assert.equal(meta(renderPage(withoutCard, [], false, lang), 'og:image'), origin + imagePath(null, lang))
  }
  const en = projectContent('en').flatMap(s => s.entries)
  assert.equal(en.find(p => p.id === 'chika-chika').title, 'ChikaChika')
  assert.equal(en.find(p => p.id === 'turtle-school').title, 'Turtle School')
})

test('long English names and roles wrap while keeping visual levels separate', () => {
  const project = structuredClone(projectContent('en').flatMap(s => s.entries)[0])
  project.title = 'Document Editing and Rendering Verification Toolkit'
  project.socialCard.role = 'Frontend Developer (Early Team) — Browser and Desktop Interface Integration and Verification Contributor'
  project.socialCard.description = 'Built and verified browser interfaces.'
  const records = renderProjectCard(project, 'en').records
  assert.equal(records.filter(r => r.label === 'title').length, 2)
  assert.equal(records.filter(r => r.label === 'role').length, 2)
  const levels = ['title','role','description','technology']
  for (let i = 1; i < levels.length; i++) {
    const before = records.filter(r => r.label === levels[i - 1])
    const after = records.filter(r => r.label === levels[i])
    assert.ok(Math.max(...before.map(r => r.bottom)) < Math.min(...after.map(r => r.top)))
  }
})
