import type { Category } from '../../app/types/news'

// Map each category (and sub-topic) to relevant RSS feed URLs
export const RSS_FEEDS: Record<Category, string[]> = {
  technology: [
    'https://feeds.feedburner.com/TechCrunch',
    'https://www.wired.com/feed/rss',
    'https://www.theverge.com/rss/index.xml',
  ],
  markets: [
    'https://feeds.a.dj.com/rss/RSSMarketsMain.xml',
    'https://www.cnbc.com/id/10000664/device/rss/rss.html',
    'https://feeds.bloomberg.com/markets/news.rss',
  ],
  geopolitics: [
    'https://feeds.bbci.co.uk/news/world/rss.xml',
    'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
    'https://www.theguardian.com/world/rss',
  ],
  science: [
    'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml',
    'https://www.sciencedaily.com/rss/all.xml',
    'https://www.nature.com/nature.rss',
  ],
  sports: [
    'https://feeds.bbci.co.uk/sport/rss.xml',
    'https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml',
    'https://www.espn.com/espn/rss/news',
  ],
  health: [
    'https://rss.nytimes.com/services/xml/rss/nyt/Health.xml',
    'https://feeds.webmd.com/rss/rss.aspx?RSSSource=RSS_PUBLIC',
    'https://www.who.int/rss-feeds/news-english.xml',
  ],
  entertainment: [
    'https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml',
    'https://variety.com/feed/',
    'https://deadline.com/feed/',
  ],
}

// Sub-category keyword mapping for tagging articles
export const SUB_CATEGORY_KEYWORDS: Record<string, string[]> = {
  'Artificial Intelligence': ['ai', 'artificial intelligence', 'machine learning', 'llm', 'gpt', 'gemini', 'openai', 'neural'],
  'Quantum Systems':         ['quantum', 'qubit', 'coherence', 'quantum computing'],
  'Cybersecurity':           ['cybersecurity', 'hack', 'breach', 'malware', 'ransomware', 'vulnerability'],
  'Space Tech':              ['space', 'nasa', 'spacex', 'rocket', 'satellite', 'orbit', 'mars'],
  'Equities':                ['stock', 'equity', 'shares', 'market', 'nasdaq', 's&p', 'dow'],
  'Crypto':                  ['crypto', 'bitcoin', 'ethereum', 'blockchain', 'defi', 'nft'],
  'Commodities':             ['oil', 'gold', 'commodity', 'crude', 'metals', 'wheat'],
  'North America':           ['us', 'usa', 'united states', 'canada', 'mexico', 'washington', 'pentagon'],
  'Europe & UK':             ['europe', 'uk', 'britain', 'eu', 'nato', 'brussels', 'parliament'],
  'Asia Pacific':            ['china', 'japan', 'india', 'korea', 'asia', 'pacific', 'beijing'],
  'Middle East':             ['middle east', 'iran', 'israel', 'saudi', 'gaza', 'iraq'],
  'Climate':                 ['climate', 'global warming', 'carbon', 'emissions', 'cop', 'fossil'],
  'Biology':                 ['biology', 'dna', 'gene', 'crispr', 'vaccine', 'virus', 'cell'],
  'Physics':                 ['physics', 'particle', 'cern', 'laser', 'fusion', 'plasma'],
  'Football':                ['football', 'nfl', 'premier league', 'soccer', 'fifa', 'champions'],
  'Cricket':                 ['cricket', 'ipl', 'test match', 'odi', 'bcci'],
  'F1':                      ['formula 1', 'f1', 'grand prix', 'ferrari', 'red bull racing', 'verstappen'],
}

export function detectSubCategory(text: string): string {
  const lower = text.toLowerCase()
  for (const [sub, keywords] of Object.entries(SUB_CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) return sub
  }
  return 'General'
}
