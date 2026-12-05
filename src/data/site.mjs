export const languages = ['ko', 'en']
export const basePath = '/portfolio/'
export const origin = 'https://postmelee.github.io'
export const homePath = lang => `${basePath}${lang === 'en' ? 'en/' : ''}`
export const projectPath = (id, lang) => `${homePath(lang)}projects/${encodeURIComponent(id)}.html`
export const imagePath = (id, lang) => `${basePath}${id ? `social/${lang}/${encodeURIComponent(id)}.png` : `og-image${lang === 'en' ? '-en' : ''}.png`}`
export const siteText = {
  ko: {
    name: '이태규', portfolio: '이태규 포트폴리오',
    title: '이태규 | Frontend Engineer',
    description: '제품과 오픈소스를 만드는 프론트엔드 개발자 이태규의 포트폴리오입니다. React, TypeScript, SwiftUI, Rust/WASM 기반 제품과 프로젝트를 소개합니다.',
    locale: 'ko_KR', alternateLocale: 'en_US',
    mainCard: { name: '이태규', statement: ['개인의 경험을 모두의 공감으로 확장하고,', '소프트웨어로 문제를 해결합니다.'] },
  },
  en: {
    name: 'Taegyu Lee', portfolio: 'Taegyu Lee’s Portfolio',
    title: 'Taegyu Lee | Frontend Engineer',
    description: 'Taegyu Lee’s portfolio of products and open-source work built with React, TypeScript, SwiftUI, and Rust/WASM.',
    locale: 'en_US', alternateLocale: 'ko_KR',
    mainCard: { name: 'Taegyu Lee', statement: ['Turning personal experience into', 'shared insight through software.'] },
  },
}
