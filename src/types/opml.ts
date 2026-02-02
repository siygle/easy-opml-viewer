export interface OPMLFeed {
  title: string
  xmlUrl: string
  htmlUrl?: string
  category?: string
  description?: string
}

export interface OPMLData {
  title: string
  feeds: OPMLFeed[]
}
