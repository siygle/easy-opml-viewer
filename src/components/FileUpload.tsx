import { useCallback, useState } from 'react'
import { Upload, Link, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fetchOPML } from '@/lib/fetch-opml'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface FileUploadProps {
  onFileContent: (content: string, sourceUrl?: string) => void
  isLoading?: boolean
}

export function FileUpload({ onFileContent, isLoading }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [urlInput, setUrlInput] = useState('')
  const [isFetching, setIsFetching] = useState(false)

  const handleFile = useCallback(
    (file: File) => {
      setError(null)
      if (!file.name.endsWith('.opml') && !file.name.endsWith('.xml')) {
        setError('Please upload an OPML or XML file')
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        onFileContent(content)
      }
      reader.onerror = () => {
        setError('Failed to read file')
      }
      reader.readAsText(file)
    },
    [onFileContent]
  )

  const handleUrlSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!urlInput.trim()) return

      setError(null)
      setIsFetching(true)

      try {
        const url = urlInput.trim()
        const content = await fetchOPML(url)
        onFileContent(content, url)
        setUrlInput('')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch OPML file')
      } finally {
        setIsFetching(false)
      }
    },
    [urlInput, onFileContent]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) {
        handleFile(file)
      }
    },
    [handleFile]
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        handleFile(file)
      }
    },
    [handleFile]
  )

  const loading = isLoading || isFetching

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      <label
        className={cn(
          'flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors',
          loading && 'pointer-events-none opacity-50',
          isDragOver
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {loading ? (
            <Loader2 className="w-10 h-10 mb-3 text-muted-foreground animate-spin" />
          ) : (
            <Upload
              className={cn(
                'w-10 h-10 mb-3 transition-colors',
                isDragOver ? 'text-primary' : 'text-muted-foreground'
              )}
            />
          )}
          <p className="mb-2 text-sm text-muted-foreground">
            <span className="font-semibold">Click to upload</span> or drag and
            drop
          </p>
          <p className="text-xs text-muted-foreground">.opml or .xml files</p>
        </div>
        <input
          type="file"
          className="hidden"
          accept=".opml,.xml"
          onChange={handleInputChange}
          disabled={loading}
        />
      </label>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or load from URL
          </span>
        </div>
      </div>

      <form onSubmit={handleUrlSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="https://example.com/feeds.opml"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="pl-9"
            disabled={loading}
          />
        </div>
        <Button type="submit" disabled={loading || !urlInput.trim()}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Load'}
        </Button>
      </form>

      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}
    </div>
  )
}
