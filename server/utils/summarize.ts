import { generateText } from 'ai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'

export interface SummarizationResult {
  summary: string
  bullets: string[]
  sentiment: 'positive' | 'negative' | 'neutral'
  sentimentScore: number
}

// In-memory cache keyed by article URL to avoid re-summarizing
const cache = new Map<string, SummarizationResult>()

export async function summarizeArticle(
  title: string,
  excerpt: string,
  url: string,
  apiKey: string,
): Promise<SummarizationResult> {
  if (cache.has(url)) return cache.get(url)!

  // Graceful fallback if no API key
  if (!apiKey) {
    return fallback(excerpt)
  }

  try {
    const google = createGoogleGenerativeAI({ apiKey })
    const model = google('gemini-1.5-flash')

    const prompt = `You are a concise news editor. Given the article title and excerpt below, output ONLY a valid JSON object (no markdown, no code blocks) with exactly these fields:
{
  "summary": "<2-3 sentence plain-English summary under 80 words>",
  "bullets": ["<key fact 1>", "<key fact 2>", "<key fact 3>"],
  "sentiment": "<positive|negative|neutral>",
  "sentimentScore": <float between -1.0 and 1.0>
}

Title: ${title}
Excerpt: ${excerpt.slice(0, 800)}`

    const { text } = await generateText({ model, prompt, maxTokens: 350 })

    // Strip potential markdown fences Gemini sometimes adds
    const clean = text.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean) as SummarizationResult
    cache.set(url, parsed)
    return parsed
  } catch {
    return fallback(excerpt)
  }
}

function fallback(excerpt: string): SummarizationResult {
  const sentences = excerpt
    .split(/(?<=[.!?])\s+/)
    .filter(s => s.length > 20)
    .slice(0, 3)

  return {
    summary: sentences.join(' ').slice(0, 300),
    bullets: sentences.slice(0, 2).map(s => s.slice(0, 100)),
    sentiment: 'neutral',
    sentimentScore: 0,
  }
}
