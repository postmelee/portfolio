import { language } from '../i18n'
import { homePath } from '../data/site.mjs'

export function LanguageSwitcher() {
  return <nav className="language-switch" aria-label={language === 'ko' ? '언어 선택' : 'Language'}>
    {(['ko', 'en'] as const).map(lang => <a key={lang} href={homePath(lang)} hrefLang={lang} lang={lang}
      aria-current={lang === language ? 'page' : undefined}
      onClick={event => { event.currentTarget.href = homePath(lang) + window.location.hash }}>
      {lang === 'ko' ? '한국어' : 'English'}
    </a>)}
  </nav>
}
