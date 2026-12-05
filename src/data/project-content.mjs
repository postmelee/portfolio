import projects from './projects.json' with { type: 'json' }
import cards from './social-cards.json' with { type: 'json' }
import { localize } from './localization.mjs'

export function projectContent(lang = 'ko') {
  return projects.sections.map(section => ({
    ...localize({ ...section, entries: [] }, lang),
    entries: section.entries.filter(p => p.websiteVisible !== false).map(project => {
      const card = cards[project.id]
      if (!card) throw new Error(`Missing social card: ${project.id}`)
      return { ...localize(project, lang), socialCard: {role: card.role, description: card[lang], technologies: card.technologies} }
    }).sort((a, b) => (a.websiteOrder ?? Number.MAX_SAFE_INTEGER) - (b.websiteOrder ?? Number.MAX_SAFE_INTEGER)),
  })).sort((a, b) => (a.websiteOrder ?? Number.MAX_SAFE_INTEGER) - (b.websiteOrder ?? Number.MAX_SAFE_INTEGER))
}
