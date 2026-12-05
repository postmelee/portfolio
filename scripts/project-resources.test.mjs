import test from 'node:test'
import assert from 'node:assert/strict'
import { projectContent } from '../src/data/project-content.mjs'
import { projectResources } from '../src/data/project-resources.mjs'

for (const lang of ['ko', 'en']) {
  const projects = projectContent(lang).flatMap(section => section.entries)
  test(`${lang}: resource layout preserves every destination and groups only the duplicate KNU award`, () => {
    for (const entry of projects) {
      const result = projectResources(entry, lang)
      const original = new Set([entry.url, ...(entry.links || []).map(l => l.href), ...(entry.awards || []).map(l => l.href)].filter(Boolean))
      const rendered = new Set([result.primary?.href, ...result.links.map(l => l.href), ...result.awards.flatMap(a => [a.href, ...a.sources.map(s => s.href)])].filter(Boolean))
      assert.deepEqual(rendered, original, entry.id)
      assert.equal(result.awards.length, (entry.awards || []).length, entry.id)
      if (entry.id !== 'knu-lib') assert.equal(result.awards.flatMap(a => a.sources).length, 0)
    }
    const knu = projectResources(projects.find(p => p.id === 'knu-lib'), lang)
    assert.equal(knu.links.length, 4)
    assert.equal(knu.awards.length, 1)
    assert.equal(knu.awards[0].sources.length, 1)
    assert.match(knu.awards[0].subtitle, /2026/)
    assert.deepEqual(knu.links.map(l => l.format).filter(Boolean), ['PPT', 'PPTX', 'DOCX'])
    assert.ok(knu.links.every(l => !/\((pptx?|docx)\)/i.test(l.label)))
    assert.equal(projectResources(projects.find(p => p.id === 'firefox'), lang).primary, undefined)
  })
}
