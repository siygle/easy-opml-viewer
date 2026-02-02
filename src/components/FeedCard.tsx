import { useState } from 'react'
import { Copy, Check, ExternalLink, Rss } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { OPMLFeed } from '@/types/opml'

interface FeedCardProps {
  feed: OPMLFeed
}

export function FeedCard({ feed }: FeedCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopyRss = async () => {
    await navigator.clipboard.writeText(feed.xmlUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg leading-tight line-clamp-2">
            {feed.title || 'Untitled Feed'}
          </CardTitle>
          {feed.category && (
            <Badge variant="secondary" className="shrink-0">
              {feed.category}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3">
        {feed.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {feed.description}
          </p>
        )}
        <div className="mt-auto space-y-2">
          {feed.htmlUrl && (
            <a
              href={feed.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="truncate">{new URL(feed.htmlUrl).hostname}</span>
            </a>
          )}
          <div className="flex items-center gap-2">
            <Rss className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="text-sm text-muted-foreground truncate flex-1">
              {feed.xmlUrl}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={handleCopyRss}
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
