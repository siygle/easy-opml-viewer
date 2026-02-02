import { FeedCard } from './FeedCard'
import type { OPMLFeed } from '@/types/opml'

interface FeedGridProps {
  feeds: OPMLFeed[]
}

export function FeedGrid({ feeds }: FeedGridProps) {
  if (feeds.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No feeds found matching your criteria
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {feeds.map((feed, index) => (
        <FeedCard key={`${feed.xmlUrl}-${index}`} feed={feed} />
      ))}
    </div>
  )
}
