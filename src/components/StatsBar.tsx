import { Rss, FolderOpen } from 'lucide-react'
import type { OPMLFeed } from '@/types/opml'
import { getCategories } from '@/lib/opml-parser'

interface StatsBarProps {
  feeds: OPMLFeed[]
  filteredCount?: number
}

export function StatsBar({ feeds, filteredCount }: StatsBarProps) {
  const categories = getCategories(feeds)
  const showFiltered = filteredCount !== undefined && filteredCount !== feeds.length

  return (
    <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        <Rss className="w-4 h-4" />
        <span>
          {showFiltered ? (
            <>
              <span className="font-medium text-foreground">{filteredCount}</span>
              {' / '}
            </>
          ) : null}
          <span className={showFiltered ? '' : 'font-medium text-foreground'}>
            {feeds.length}
          </span>
          {' feeds'}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <FolderOpen className="w-4 h-4" />
        <span>
          <span className="font-medium text-foreground">{categories.length}</span>
          {' categories'}
        </span>
      </div>
    </div>
  )
}
