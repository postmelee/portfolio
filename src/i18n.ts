import { translate, localize } from './data/localization.mjs'
export const language: 'ko' | 'en' = typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en' : 'ko'
export const t = (text: string) => translate(text, language)
export const localized = <T,>(value: T): T => localize(value, language)
