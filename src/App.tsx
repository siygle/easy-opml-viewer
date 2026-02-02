import { useState, useMemo } from 'react'
import { FileUpload } from '@/components/FileUpload'
import { FeedGrid } from '@/components/FeedGrid'
import { StatsBar } from '@/components/StatsBar'
import { SearchFilter } from '@/components/SearchFilter'
import { Button } from '@/components/ui/button'
import { parseOPML, getCategories } from '@/lib/opml-parser'
import type { OPMLData } from '@/types/opml'
import { Upload, Rss } from 'lucide-react'

function App() {
  const [data, setData] = useState<OPMLData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  const handleFileContent = (content: string) => {
    try {
      const parsed = parseOPML(content)
      setData(parsed)
      setError(null)
      setSearchQuery('')
      setSelectedCategory('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse OPML file')
      setData(null)
    }
  }

  const handleReset = () => {
    setData(null)
    setError(null)
    setSearchQuery('')
    setSelectedCategory('')
  }

  const categories = useMemo(() => {
    return data ? getCategories(data.feeds) : []
  }, [data])

  const filteredFeeds = useMemo(() => {
    if (!data) return []

    return data.feeds.filter((feed) => {
      const matchesSearch =
        !searchQuery ||
        feed.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feed.description?.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesCategory =
        !selectedCategory ||
        selectedCategory === 'all' ||
        feed.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [data, searchQuery, selectedCategory])

  if (!data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Rss className="w-10 h-10 text-primary" />
            <h1 className="text-4xl font-bold">OPML Viewer</h1>
          </div>
          <p className="text-muted-foreground max-w-md">
            Upload your OPML file to view and explore your RSS feed subscriptions
          </p>
        </div>
        <FileUpload onFileContent={handleFileContent} />
        {error && (
          <p className="mt-4 text-sm text-destructive text-center">{error}</p>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{data.title}</h1>
            <StatsBar feeds={data.feeds} filteredCount={filteredFeeds.length} />
          </div>
          <Button variant="outline" onClick={handleReset}>
            <Upload className="w-4 h-4 mr-2" />
            Upload New File
          </Button>
        </header>

        <SearchFilter
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        <FeedGrid feeds={filteredFeeds} />
      </div>
    </div>
  )
}

export default App
