<script setup lang="ts">
import type { Article } from '~/types/news'

const props = defineProps<{ article: Article }>()

const sentimentConfig = computed(() => {
  switch (props.article.sentiment) {
    case 'positive': return { label: 'Positive', color: 'var(--color-emerald)', icon: 'solar:arrow-up-linear' }
    case 'negative': return { label: 'Alert', color: 'var(--color-rose)', icon: 'solar:arrow-down-linear' }
    default:         return { label: 'Neutral', color: 'var(--color-text-muted)', icon: 'solar:minus-circle-linear' }
  }
})

const scoreBar = computed(() => {
  // Map -1..1 to 0..100%
  return Math.round((props.article.sentimentScore + 1) / 2 * 100)
})
</script>

<template>
  <div class="sentiment-badge" :style="{ '--s-color': sentimentConfig.color }">
    <iconify-icon :icon="sentimentConfig.icon" width="11" />
    <span>{{ sentimentConfig.label }}</span>
    <!-- Thin score bar -->
    <div class="score-track">
      <div class="score-fill" :style="{ width: scoreBar + '%' }" />
    </div>
  </div>
</template>

<style scoped>
.sentiment-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-mono);
  font-size: 0.55rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--s-color);
  padding: 3px 8px;
  border: 1px solid currentColor;
  background: color-mix(in srgb, var(--s-color) 10%, transparent);
}

.score-track {
  width: 32px;
  height: 2px;
  background: rgba(255,255,255,0.08);
  border-radius: 2px;
  overflow: hidden;
}

.score-fill {
  height: 100%;
  background: var(--s-color);
  border-radius: 2px;
  transition: width 0.6s var(--ease-spring);
}
</style>
