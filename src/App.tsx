import { useState, useMemo, useEffect } from "react";
import { FileUpload } from "@/components/FileUpload";
import { FeedGrid } from "@/components/FeedGrid";
import { StatsBar } from "@/components/StatsBar";
import { SearchFilter } from "@/components/SearchFilter";
import { Button } from "@/components/ui/button";
import { parseOPML, getCategories } from "@/lib/opml-parser";
import { fetchOPML } from "@/lib/fetch-opml";
import type { OPMLData } from "@/types/opml";
import { Upload, Rss, Share2, Check, Github } from "lucide-react";

function App() {
  const [data, setData] = useState<OPMLData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Check for opml query parameter on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const opmlUrl = params.get("opml");

    if (opmlUrl) {
      loadFromUrl(opmlUrl);
    }
  }, []);

  const loadFromUrl = async (url: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const content = await fetchOPML(url);
      const parsed = parseOPML(content);
      setData(parsed);
      setSourceUrl(url);
      setSearchQuery("");
      setSelectedCategory("");

      // Update URL without reload
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.set("opml", url);
      window.history.replaceState({}, "", newUrl.toString());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load OPML file");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileContent = (content: string, url?: string) => {
    try {
      const parsed = parseOPML(content);
      setData(parsed);
      setError(null);
      setSearchQuery("");
      setSelectedCategory("");

      if (url) {
        setSourceUrl(url);
        // Update URL with opml parameter
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set("opml", url);
        window.history.replaceState({}, "", newUrl.toString());
      } else {
        setSourceUrl(null);
        // Clear opml parameter
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete("opml");
        window.history.replaceState({}, "", newUrl.toString());
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to parse OPML file");
      setData(null);
    }
  };

  const handleReset = () => {
    setData(null);
    setError(null);
    setSearchQuery("");
    setSelectedCategory("");
    setSourceUrl(null);

    // Clear opml parameter
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete("opml");
    window.history.replaceState({}, "", newUrl.toString());
  };

  const handleShare = async () => {
    if (!sourceUrl) return;

    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set("opml", sourceUrl);

    await navigator.clipboard.writeText(shareUrl.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const categories = useMemo(() => {
    return data ? getCategories(data.feeds) : [];
  }, [data]);

  const filteredFeeds = useMemo(() => {
    if (!data) return [];

    return data.feeds.filter((feed) => {
      const matchesSearch =
        !searchQuery ||
        feed.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feed.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        !selectedCategory ||
        selectedCategory === "all" ||
        feed.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [data, searchQuery, selectedCategory]);

  if (!data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 relative">
        <a
          href="https://github.com/siygle/easy-opml-viewer"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Github className="w-6 h-6" />
        </a>
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Rss className="w-10 h-10 text-primary" />
            <h1 className="text-4xl font-bold">OPML Viewer</h1>
          </div>
          <p className="text-muted-foreground max-w-md">
            Upload your OPML file or load from URL to view and explore your RSS
            feed subscriptions
          </p>
        </div>
        <FileUpload onFileContent={handleFileContent} isLoading={isLoading} />
        {error && (
          <p className="mt-4 text-sm text-destructive text-center">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{data.title}</h1>
            <StatsBar feeds={data.feeds} filteredCount={filteredFeeds.length} />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" asChild>
              <a
                href="https://github.com/siygle/easy-opml-viewer"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="w-4 h-4" />
              </a>
            </Button>
            {sourceUrl && (
              <Button variant="outline" onClick={handleShare}>
                {copied ? (
                  <Check className="w-4 h-4 mr-2 text-green-500" />
                ) : (
                  <Share2 className="w-4 h-4 mr-2" />
                )}
                {copied ? "Copied!" : "Share"}
              </Button>
            )}
            <Button variant="outline" onClick={handleReset}>
              <Upload className="w-4 h-4 mr-2" />
              Upload New File
            </Button>
          </div>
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
  );
}

export default App;
