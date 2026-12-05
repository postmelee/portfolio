// This renderer is also used by the offline career-library editor.
(function (scope) {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  function link(text, href) {
    return /^https?:\/\//i.test(href || '') ? '<a href="'+escape(href)+'">'+escape(text)+'</a>' : escape(text)
  }
  function list(items) {
    return items?.length ? '<ul>'+items.map(b=>'<li>'+b.segments.map(s=>link(s.text,s.href)).join('')+list(b.children)+'</li>').join('')+'</ul>' : ''
  }
  function render(project, cases = [], preview = false, lang = 'ko') {
    if (!['ko', 'en'].includes(lang)) throw new Error('Unsupported page language')
    const isEnglish = lang === 'en'
    const siteName = isEnglish ? 'Taegyu Lee’s Portfolio' : '이태규 포트폴리오'
    const {id,title,role,period,description,bullets,stacks,links,awards,url} = project
    const sources = [...(url ? [{label:isEnglish ? 'Project website' : '프로젝트 사이트',href:url}] : []),...(links || []),...(awards || [])]
    const sections = cases.map(c=>'<section><h2>'+escape(c.title)+'</h2>'+c.paragraphs.map(p=>'<p>'+escape(p)+'</p>').join('')+'<p class="refs">'+c.sources.map(s=>link(s.label,s.href)).join(' · ')+'</p></section>').join('')
    const pageTitle = escape(title + ' · ' + (isEnglish ? 'Taegyu Lee' : '이태규'))
    const base = '/portfolio/'
    const pathFor = language => base + (language === 'en' ? 'en/' : '') + 'projects/' + encodeURIComponent(id) + '.html'
    const publicUrl = 'https://postmelee.github.io' + pathFor(lang)
    const alternates = ['ko','en','x-default'].map(language => '<link rel="alternate" hreflang="'+language+'" href="https://postmelee.github.io'+pathFor(language === 'en' ? 'en' : 'ko')+'">').join('')
    const socialDescription = escape(description)
    const imageUrl = 'https://postmelee.github.io/portfolio/' + (project.socialCard ? 'social/' + lang + '/' + encodeURIComponent(id) + '.png' : 'og-image' + (isEnglish ? '-en' : '') + '.png')
    const imageAlt = escape(project.socialCard ? title + ' · ' + project.socialCard.role + ' · ' + project.socialCard.description : siteName)
    const metadata = preview ? '' : alternates + '<meta property="og:locale" content="'+(isEnglish?'en_US':'ko_KR')+'"><meta property="og:locale:alternate" content="'+(isEnglish?'ko_KR':'en_US')+'"><link rel="canonical" href="'+publicUrl+'"><meta name="description" content="'+socialDescription+'"><meta property="og:type" content="website"><meta property="og:title" content="'+pageTitle+'"><meta property="og:description" content="'+socialDescription+'"><meta property="og:url" content="'+publicUrl+'"><meta property="og:site_name" content="'+escape(siteName)+'"><meta property="og:image" content="'+imageUrl+'"><meta property="og:image:secure_url" content="'+imageUrl+'"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="627"><meta property="og:image:alt" content="'+imageAlt+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+pageTitle+'"><meta name="twitter:description" content="'+socialDescription+'"><meta name="twitter:image" content="'+imageUrl+'"><meta name="twitter:image:alt" content="'+imageAlt+'">'
    return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+pageTitle+'</title>'+metadata+'<style>*{box-sizing:border-box}body{margin:0;background:white;color:#1e2428;font:17px/1.8 system-ui,"Apple SD Gothic Neo",sans-serif;word-break:keep-all;overflow-wrap:anywhere}main{max-width:800px;margin:auto;padding:38px clamp(20px,5vw,48px) 72px}h1,h2{line-height:1.3;letter-spacing:-.035em}h1{font-size:clamp(30px,6vw,48px);margin:40px 0 8px}h2{font-size:23px;margin:0 0 16px}p{margin:10px 0}section{border-top:1px solid #d8dfe1;margin-top:32px;padding-top:26px}.meta,.refs,nav{font-size:14px;color:#46555b}a{color:#16526d;text-underline-offset:.2em}ul{padding-left:1.25em}li+li{margin-top:.5em}li>ul{margin:.5em 0 1em}a:focus-visible{outline:2px solid currentColor}.page-nav{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}.language-switch{display:flex;gap:12px}.language-switch [aria-current=page]{font-weight:700;text-decoration-thickness:2px}@media print{main{max-width:none}nav{display:none}h2{break-after:avoid}}</style></head><body><main>'+
      (preview?'':'<nav class="page-nav"><a href="'+base+(isEnglish?'en/':'')+'#'+escape(encodeURIComponent(id))+'">← '+(isEnglish?'Portfolio':'포트폴리오')+'</a><span class="language-switch" role="navigation" aria-label="'+(isEnglish?'Language':'언어 선택')+'">'+['ko','en'].map(language=>'<a lang="'+language+'" hreflang="'+language+'"'+(language===lang?' aria-current="page"':'')+' href="'+pathFor(language)+'">'+(language==='en'?'English':'한국어')+'</a>').join(' ')+'</span></nav>')+
      '<h1>'+escape(title)+'</h1><p class="meta">'+[role,period].filter(Boolean).map(escape).join(' · ')+'</p><p>'+escape(description)+'</p>'+
      (stacks?.length?'<p class="meta">'+stacks.map(escape).join(' · ')+'</p>':'')+sections+
      (bullets?.length?'<section><h2>'+(isEnglish?'Implementation':'구현 내용')+'</h2>'+list(bullets)+'</section>':'')+
      (sources.length?'<section><h2>'+(isEnglish?'Related resources':'관련 자료')+'</h2><p>'+sources.map(s=>link(s.label,s.href)).join(' · ')+'</p></section>':'')+'</main></body></html>'
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = render
  else scope.renderProjectPage = render
})(globalThis)
