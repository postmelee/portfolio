import english from './locales/en.json' with { type: 'json' }

export function translate(text, lang = 'ko') {
  if (lang === 'ko') return text
  if (lang !== 'en') throw new Error(`Unsupported language: ${lang}`)
  if (Object.hasOwn(english, text)) return english[text]
  if (/[가-힣]/.test(text)) throw new Error(`Missing English translation: ${text}`)
  return text
}

export function localize(value, lang = 'ko', key = '') {
  // Identity, dates, evidence links and technology names are never rewritten.
  if (['id', 'href', 'url', 'period', 'stacks', 'highlightedStacks'].includes(key)) return value
  if (typeof value === 'string') return translate(value, lang)
  if (Array.isArray(value)) return value.map(item => localize(item, lang))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, lang, k)]))
  return value
}
