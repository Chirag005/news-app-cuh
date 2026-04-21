<script setup lang="ts">
useHead({
  title: 'J.A.R.V.I.S. News — Daily Briefing',
  meta: [{ name: 'description', content: 'AI-curated news briefing. Swipe through headlines summarized by Gemini.' }],
})

const store = useNewsStore()

// Fetch articles on mount
onMounted(() => {
  if (!store.articles.length) store.fetchArticles()
})
</script>

<template>
  <AppNavbar />
  <SwipeDeck />
  <AppFooter />
</template>
