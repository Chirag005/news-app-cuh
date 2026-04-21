import Parser from 'rss-parser'
import { RSS_FEEDS, detectSubCategory } from '../utils/rssFeeds'
import { summarizeArticle } from '../utils/summarize'
import type { Article, Category, FeedResponse } from '../../app/types/news'
import { nanoid } from 'nanoid'

const parser = new Parser({
  timeout: 8000,
  headers: { 'User-Agent': 'JARVIS-News/1.0' },
})

// Simple in-memory feed cache (refresh every 10 min)
let feedCache: { data: Article[]; ts: number } | null = null
const CACHE_TTL = 10 * 60 * 1000

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query  = getQuery(event)

  // Parse requested categories from query (?categories=technology,science)
  const requestedCats = query.categories
    ? String(query.categories).split(',').filter(Boolean) as Category[]
    : Object.keys(RSS_FEEDS) as Category[]

  const limit = Math.min(Number(query.limit) || 20, 50)

  // Return cache if fresh
  if (feedCache && Date.now() - feedCache.ts < CACHE_TTL) {
    const filtered = feedCache.data.filter(a => requestedCats.includes(a.category))
    return {
      articles: filtered.slice(0, limit),
      total: filtered.length,
      fetchedAt: new Date(feedCache.ts).toISOString(),
    } satisfies FeedResponse
  }

  // Fetch fresh RSS
  const articles: Article[] = []
  const fetchPromises = requestedCats.flatMap(cat =>
    RSS_FEEDS[cat].map(url => fetchFeed(url, cat, config.geminiApiKey)),
  )

  const results = await Promise.allSettled(fetchPromises)
  for (const r of results) {
    if (r.status === 'fulfilled') articles.push(...r.value)
  }

  // Sort by published date descending
  articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())

  // Deduplicate by URL
  const seen = new Set<string>()
  const unique = articles.filter(a => {
    if (seen.has(a.url)) return false
    seen.add(a.url)
    return true
  })

  feedCache = { data: unique, ts: Date.now() }

  const filtered = unique.filter(a => requestedCats.includes(a.category))
  return {
    articles: filtered.slice(0, limit),
    total: filtered.length,
    fetchedAt: new Date().toISOString(),
  } satisfies FeedResponse
})

async function fetchFeed(feedUrl: string, category: Category, apiKey: string): Promise<Article[]> {
  try {
    const feed = await parser.parseURL(feedUrl)
    const items = (feed.items || []).slice(0, 5)

    const enriched = await Promise.all(
      items.map(async (item) => {
        const rawExcerpt = stripHtml(
          item.contentSnippet || item.summary || item.content || '',
        ).slice(0, 800)

        const ai = await summarizeArticle(
          item.title || '',
          rawExcerpt,
          item.link || '',
          apiKey,
        )

        const imageUrl = extractImage(item)
        const subCategory = detectSubCategory(
          (item.title || '') + ' ' + rawExcerpt,
        )
        const readTime = Math.max(1, Math.round(rawExcerpt.split(' ').length / 200))

        return {
          id: nanoid(),
          title: item.title || 'Untitled',
          summary: ai.summary,
          rawExcerpt,
          bullets: ai.bullets,
          sentiment: ai.sentiment,
          sentimentScore: ai.sentimentScore,
          category,
          subCategory,
          source: feed.title || new URL(feedUrl).hostname,
          url: item.link || feedUrl,
          imageUrl,
          publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
          readTime,
        } satisfies Article
      }),
    )
    return enriched
  } catch {
    return []
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

function extractImage(item: Parser.Item & Record<string, unknown>): string | undefined {
  // Try mediaContent, enclosure, or og:image in content
  const media = item['media:content'] as { $?: { url?: string } } | undefined
  if (media?.$?.url) return media.$.url
  const enclosure = item.enclosure as { url?: string } | undefined
  if (enclosure?.url && /\.(jpg|jpeg|png|webp)/.test(enclosure.url)) return enclosure.url
  const contentStr = String(item.content || '')
  const match = contentStr.match(/<img[^>]+src="([^"]+)"/)
  if (match) return match[1]
  return undefined
}
