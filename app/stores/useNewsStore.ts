import { defineStore } from 'pinia'
import type { Article, Category, FilterState, TopicFilter } from '~/types/news'

const DEFAULT_FILTERS: TopicFilter[] = [
  {
    id: 'technology',
    label: 'Technology',
    icon: 'solar:cpu-linear',
    color: 'var(--color-accent)',
    checked: true,
    subTopics: [
      { id: 'ai', label: 'Artificial Intelligence', checked: true },
      { id: 'quantum', label: 'Quantum Systems', checked: true },
      { id: 'cyber', label: 'Cybersecurity', checked: false },
      { id: 'space', label: 'Space Tech', checked: false },
    ],
  },
  {
    id: 'markets',
    label: 'Global Markets',
    icon: 'solar:chart-square-linear',
    color: 'var(--color-indigo)',
    checked: true,
    subTopics: [
      { id: 'equities', label: 'Equities', checked: true },
      { id: 'crypto', label: 'Crypto', checked: false },
      { id: 'commodities', label: 'Commodities', checked: false },
    ],
  },
  {
    id: 'geopolitics',
    label: 'Geopolitics',
    icon: 'solar:global-linear',
    color: 'var(--color-emerald)',
    checked: true,
    subTopics: [
      { id: 'na', label: 'North America', checked: true },
      { id: 'eu', label: 'Europe & UK', checked: false },
      { id: 'ap', label: 'Asia Pacific', checked: false },
      { id: 'me', label: 'Middle East', checked: false },
    ],
  },
  {
    id: 'science',
    label: 'Science',
    icon: 'solar:atom-linear',
    color: 'var(--color-cyan)',
    checked: false,
    subTopics: [
      { id: 'climate', label: 'Climate', checked: false },
      { id: 'biology', label: 'Biology', checked: false },
      { id: 'physics', label: 'Physics', checked: false },
    ],
  },
  {
    id: 'sports',
    label: 'Sports',
    icon: 'solar:football-linear',
    color: 'var(--color-amber)',
    checked: false,
    subTopics: [
      { id: 'football', label: 'Football', checked: false },
      { id: 'cricket', label: 'Cricket', checked: false },
      { id: 'f1', label: 'Formula 1', checked: false },
    ],
  },
  {
    id: 'health',
    label: 'Health',
    icon: 'solar:heart-pulse-linear',
    color: 'var(--color-rose)',
    checked: false,
    subTopics: [],
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    icon: 'solar:clapperboard-linear',
    color: 'var(--color-violet)',
    checked: false,
    subTopics: [],
  },
]

export const useNewsStore = defineStore('news', () => {
  // ─── State ────────────────────────────────────
  const articles      = ref<Article[]>([])
  const savedArticles = ref<Article[]>([])
  const currentIndex  = ref(0)
  const isLoading     = ref(false)
  const error         = ref<string | null>(null)
  const filters       = ref<TopicFilter[]>(JSON.parse(JSON.stringify(DEFAULT_FILTERS)))

  // ─── Getters ──────────────────────────────────
  const activeCategories = computed<Category[]>(() =>
    filters.value.filter(f => f.checked).map(f => f.id),
  )

  const currentCard = computed(() => articles.value[currentIndex.value] ?? null)

  const isLastCard = computed(() => currentIndex.value >= articles.value.length - 1)

  const isSaved = (id: string) => savedArticles.value.some(a => a.id === id)

  // ─── Actions ──────────────────────────────────
  async function fetchArticles() {
    if (isLoading.value) return
    isLoading.value = true
    error.value = null
    try {
      const cats = activeCategories.value.join(',')
      const data = await $fetch<{ articles: Article[] }>(`/api/news?categories=${cats}&limit=30`)
      articles.value = data.articles
      currentIndex.value = 0
    } catch (e) {
      error.value = 'Failed to load feed. Please try again.'
      console.error(e)
    } finally {
      isLoading.value = false
    }
  }

  function nextCard() {
    if (!isLastCard.value) currentIndex.value++
  }

  function prevCard() {
    if (currentIndex.value > 0) currentIndex.value--
  }

  function toggleSave(article: Article) {
    const idx = savedArticles.value.findIndex(a => a.id === article.id)
    if (idx === -1) savedArticles.value.push(article)
    else savedArticles.value.splice(idx, 1)
  }

  function toggleTopic(topicId: Category) {
    const topic = filters.value.find(f => f.id === topicId)
    if (topic) topic.checked = !topic.checked
  }

  function toggleSubTopic(topicId: Category, subId: string) {
    const topic = filters.value.find(f => f.id === topicId)
    if (!topic) return
    const sub = topic.subTopics.find(s => s.id === subId)
    if (sub) sub.checked = !sub.checked
    // Auto-check parent if any sub is checked
    topic.checked = topic.subTopics.some(s => s.checked) || topic.checked
  }

  function resetFilters() {
    filters.value = JSON.parse(JSON.stringify(DEFAULT_FILTERS))
  }

  return {
    articles,
    savedArticles,
    currentIndex,
    isLoading,
    error,
    filters,
    activeCategories,
    currentCard,
    isLastCard,
    isSaved,
    fetchArticles,
    nextCard,
    prevCard,
    toggleSave,
    toggleTopic,
    toggleSubTopic,
    resetFilters,
  }
})
