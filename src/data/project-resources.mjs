// Presentation only: original project data and evidence URLs remain unchanged.
export function projectResources(entry, lang = 'ko') {
  const en = lang === 'en'
  const formatLink = link => {
    const match = link.label.match(/\s*\((pptx?|docx)\)\s*$/i)
    return match ? { ...link, label: link.label.slice(0, match.index).trim(), format: match[1].toUpperCase() } : { ...link }
  }
  let links = (entry.links || []).map(formatLink)
  const awards = (entry.awards || []).map(link => ({ ...link, sources: [] }))
  // This university announcement and the award record describe the SAME award.
  // Match the known evidence URL, never merge unrelated awards by fuzzy title.
  if (entry.id === 'knu-lib' && awards.length === 1) {
    const announcement = links.find(link => link.href.startsWith('https://sae.kangnam.ac.kr/menu/board/info/e38fb5074d558dd5c570c62c9f36fdce.do?'))
    if (announcement) {
      links = links.filter(link => link !== announcement)
      awards[0].sources.push({ ...announcement, label: en ? 'University announcement' : '대학 공지' })
    }
    awards[0].label = en ? 'Computer Engineering Academic Festival — Top Excellence Award' : '컴퓨터공학부 학술제 최우수상'
    awards[0].subtitle = en ? 'Kangnam University · 2026 Semester 1' : '강남대학교 · 2026-1학기'
  }
  if (entry.id === 'chika-chika') {
    const copy = [
      [en ? 'University Student Convergence Technology Startup Support' : '대학생 융합기술 창업지원', en ? 'Seoul National University · Gyeonggi Province · Advanced Institute of Convergence Technology · 2021' : '서울대학교 · 경기도 · 차세대융합기술연구원 · 2021'],
      [en ? 'KVP Encouragement Award' : 'KVP 장려상', en ? 'Cohort 5' : '5기'],
      [en ? 'Convergence Content Startup Support' : '융합콘텐츠 창업지원', en ? 'Northern Gyeonggi Cultural Creation Hub · 2021' : '북부 경기문화창조허브 · 2021'],
    ]
    awards.forEach((award, i) => { if (copy[i]) [award.label, award.subtitle] = copy[i] })
  }
  // Only a repository or official product site receives the prominent button.
  const primary = entry.url && !entry.url.startsWith('https://bugzilla.mozilla.org/') ? { href: entry.url } : undefined
  if (entry.url && !primary && !links.some(link => link.href === entry.url)) links.unshift({ label: en ? 'Issue report' : '이슈 보고', href: entry.url })
  return { primary, links, awards }
}
