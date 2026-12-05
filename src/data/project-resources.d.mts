import type { TimelineEntry, LinkItem } from './portfolio'
export type ResourceItem = LinkItem & { subtitle?: string; format?: string }
export function projectResources(entry: TimelineEntry, lang?: string): {
  primary?: { href: string }
  links: ResourceItem[]
  awards: (ResourceItem & { sources: ResourceItem[] })[]
}
