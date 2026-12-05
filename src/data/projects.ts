import { projectContent } from './project-content.mjs'
import { language } from '../i18n'
import type { TimelineEntry } from './portfolio'

export type ProjectSectionData = {
  id: string
  title: string
  websiteOrder?: number
  entries: TimelineEntry[]
}

export const projectSections = projectContent(language)
export const projectEntries = projectSections.flatMap((section) => section.entries)
