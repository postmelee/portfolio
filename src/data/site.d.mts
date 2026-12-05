export const languages: ('ko' | 'en')[]
export const basePath: string
export const origin: string
export function homePath(lang: 'ko' | 'en'): string
export function projectPath(id: string, lang: 'ko' | 'en'): string
export function imagePath(id: string | null, lang: 'ko' | 'en'): string
export const siteText: Record<'ko' | 'en', {name: string; portfolio: string; title: string; description: string; locale: string; alternateLocale: string; mainCard: {name: string; statement: string[]}}>
