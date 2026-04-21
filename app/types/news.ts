// Article returned from RSS feed + AI enrichment
export interface Article {
  id: string
  title: string
  summary: string       // AI-generated concise summary
  rawExcerpt: string    // Original article excerpt fallback
  bullets: string[]     // AI-generated key bullet points
  sentiment: 'positive' | 'negative' | 'neutral'
  sentimentScore: number // -1 to 1
  category: Category
  subCategory: string
  source: string
  url: string
  imageUrl?: string
  publishedAt: string
  readTime: number      // estimated minutes
}

export type Category =
  | 'technology'
  | 'markets'
  | 'geopolitics'
  | 'science'
  | 'sports'
  | 'health'
  | 'entertainment'

export interface SubTopic {
  id: string
  label: string
}

export interface TopicFilter {
  id: Category
  label: string
  icon: string
  color: string
  checked: boolean
  subTopics: (SubTopic & { checked: boolean })[]
}

export interface FilterState {
  topics: TopicFilter[]
}

export interface FeedResponse {
  articles: Article[]
  total: number
  fetchedAt: string
}
