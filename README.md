# OPML Viewer

A simple web app to view and explore your RSS feed subscriptions from OPML files.

## Features

- **Upload OPML files** - Drag and drop or click to upload
- **Load from URL** - Fetch remote OPML files directly
- **Shareable links** - Share your feed list via URL
- **Browse feeds** - View all your subscriptions in a clean card layout
- **Search** - Find feeds by name or description
- **Filter by category** - Browse feeds organized by folder/category
- **Copy RSS URLs** - One-click copy feed URLs to clipboard

## Usage

### Upload a file
1. Export your OPML file from your RSS reader (Feedly, Inoreader, NetNewsWire, etc.)
2. Open the app and upload your `.opml` file
3. Browse, search, and filter your feeds

### Load from URL
Paste any publicly accessible OPML URL to load it directly.

### Share via link
Use the `opml` query parameter to share a direct link:

```
https://your-site.com/?opml=https://example.com/feeds.opml
```

## Development

```bash
npm install
npm run dev
```

## Deployment

Push to `master` branch to automatically deploy to GitHub Pages via GitHub Actions.

**Note:** Enable GitHub Pages in repository settings (Settings → Pages → Source: GitHub Actions).
