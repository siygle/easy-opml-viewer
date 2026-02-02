import type { OPMLData, OPMLFeed } from '@/types/opml'

export function parseOPML(xmlString: string): OPMLData {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlString, 'text/xml')

  const parserError = doc.querySelector('parsererror')
  if (parserError) {
    throw new Error('Invalid OPML file: ' + parserError.textContent)
  }

  const title = doc.querySelector('head > title')?.textContent || 'Untitled'
  const feeds: OPMLFeed[] = []

  function processOutline(outline: Element, parentCategory?: string) {
    const xmlUrl = outline.getAttribute('xmlUrl')
    const text = outline.getAttribute('text') || outline.getAttribute('title') || ''

    if (xmlUrl) {
      feeds.push({
        title: text,
        xmlUrl,
        htmlUrl: outline.getAttribute('htmlUrl') || undefined,
        category: parentCategory,
        description: outline.getAttribute('description') || undefined,
      })
    } else {
      const category = text || parentCategory
      const children = outline.querySelectorAll(':scope > outline')
      children.forEach((child) => processOutline(child, category))
    }
  }

  const body = doc.querySelector('body')
  if (body) {
    const topLevelOutlines = body.querySelectorAll(':scope > outline')
    topLevelOutlines.forEach((outline) => processOutline(outline))
  }

  return { title, feeds }
}

export function getCategories(feeds: OPMLFeed[]): string[] {
  const categories = new Set<string>()
  feeds.forEach((feed) => {
    if (feed.category) {
      categories.add(feed.category)
    }
  })
  return Array.from(categories).sort()
}
