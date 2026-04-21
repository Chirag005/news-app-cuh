<script setup lang="ts">
const store = useNewsStore()

// Keyboard navigation
function onKey(e: KeyboardEvent) {
  if (['ArrowRight', 'ArrowUp'].includes(e.key)) handleSwipeRight()
  if (['ArrowLeft',  'ArrowDown'].includes(e.key)) handleSwipeLeft()
}
onMounted  (() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))

// Render top 3 cards with their stack position
const visibleCards = computed(() =>
  store.articles.slice(store.currentIndex, store.currentIndex + 3).map((a, i) => ({
    article: a,
    stackOffset: i,
    isTop: i === 0,
  })),
)

function handleSwipeLeft() {
  store.nextCard()
}

function handleSwipeRight() {
  store.nextCard()
}

// Progress: how far through the deck
const progress = computed(() => {
  if (!store.articles.length) return 0
  return Math.round(((store.currentIndex) / store.articles.length) * 100)
})
</script>

<template>
  <div class="deck-wrapper">
    <!-- Progress bar -->
    <div class="deck-progress">
      <div class="progress-fill" :style="{ width: progress + '%' }" />
    </div>

    <!-- Card count indicator -->
    <div class="deck-counter font-mono">
      <span>{{ store.currentIndex + 1 }}</span>
      <span style="opacity:0.4"> / {{ store.articles.length }}</span>
    </div>

    <!-- Card Stack -->
    <div class="card-stack">
      <!-- Loading Skeleton -->
      <template v-if="store.isLoading">
        <div class="skeleton-card">
          <div class="skel skel-hero" />
          <div class="skel-body">
            <div class="skel skel-badge" />
            <div class="skel skel-h1" />
            <div class="skel skel-h2" />
            <div class="skel skel-p" />
            <div class="skel skel-p" style="width:80%" />
            <div class="skel skel-p" style="width:60%" />
          </div>
        </div>
      </template>

      <!-- Error state -->
      <template v-else-if="store.error">
        <div class="state-card">
          <iconify-icon icon="solar:danger-triangle-linear" width="48" style="color: var(--color-rose); opacity:0.6" />
          <p class="font-mono" style="font-size:0.7rem; letter-spacing:0.1em; text-transform:uppercase; color:var(--color-text-muted)">
            Feed Error
          </p>
          <p style="font-size:0.8rem; text-align:center; color:var(--color-text-secondary)">{{ store.error }}</p>
          <button class="retry-btn font-mono" @click="store.fetchArticles()">
            <iconify-icon icon="solar:refresh-linear" width="14" /> Retry
          </button>
        </div>
      </template>

      <!-- End of feed -->
      <template v-else-if="store.isLastCard && store.articles.length">
        <div class="state-card">
          <iconify-icon icon="solar:check-circle-linear" width="48" style="color:var(--color-accent); opacity:0.6" />
          <p class="font-mono" style="font-size:0.7rem; letter-spacing:0.12em; text-transform:uppercase; color:var(--color-accent)">
            End of Briefing
          </p>
          <p style="font-size:0.8rem; text-align:center; color:var(--color-text-secondary)">
            You've reviewed all {{ store.articles.length }} updates.
          </p>
          <button class="retry-btn font-mono" @click="store.fetchArticles()">
            <iconify-icon icon="solar:refresh-linear" width="14" /> Refresh Feed
          </button>
        </div>
      </template>

      <!-- Cards -->
      <template v-else>
        <TransitionGroup name="card-t">
          <NewsCard
            v-for="item in visibleCards"
            :key="item.article.id"
            :article="item.article"
            :is-top="item.isTop"
            :stack-offset="item.stackOffset"
            @swipe-left="handleSwipeLeft"
            @swipe-right="handleSwipeRight"
          />
        </TransitionGroup>
      </template>
    </div>

    <!-- Swipe Instructions (first visit) -->
    <div class="swipe-hint-bar font-mono">
      <span><iconify-icon icon="solar:arrow-left-linear" width="12" /> Skip</span>
      <span style="opacity:0.3">·</span>
      <span>Save <iconify-icon icon="solar:arrow-right-linear" width="12" /></span>
    </div>
  </div>
</template>

<style scoped>
.deck-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

/* Progress bar */
.deck-progress {
  height: 2px;
  background: var(--color-border);
  flex-shrink: 0;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-accent), var(--color-indigo));
  transition: width 0.4s var(--ease-spring);
}

/* Counter */
.deck-counter {
  position: absolute;
  top: var(--space-3);
  right: var(--space-4);
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  color: var(--color-text-muted);
  z-index: 20;
}

/* Card stack container */
.card-stack {
  flex: 1;
  position: relative;
  margin: var(--space-4);
  margin-bottom: 0;
}

/* Skeleton loading */
.skeleton-card {
  position: absolute;
  inset: 0;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  overflow: hidden;
}
.skel {
  background: linear-gradient(90deg,
    rgba(59,130,246,0.04) 25%,
    rgba(59,130,246,0.08) 50%,
    rgba(59,130,246,0.04) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.8s ease-in-out infinite;
  border-radius: 2px;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.skel-hero { height: 160px; width: 100%; border-radius: 0; }
.skel-body { padding: var(--space-5); display: flex; flex-direction: column; gap: var(--space-4); }
.skel-badge { height: 18px; width: 90px; }
.skel-h1   { height: 28px; width: 100%; }
.skel-h2   { height: 22px; width: 75%; }
.skel-p    { height: 14px; width: 100%; }

/* State card (error / end) */
.state-card {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: var(--space-8);
}

.retry-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-5);
  border: 1px solid var(--color-accent);
  background: var(--color-accent-dim);
  color: var(--color-accent);
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all var(--duration-fast);
}
.retry-btn:hover { background: rgba(59,130,246,0.2); }

/* Swipe hint bar */
.swipe-hint-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-3);
  font-size: 0.58rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  flex-shrink: 0;
}

/* Card transition group */
.card-t-enter-active { animation: cardEntry 0.45s var(--ease-spring); }
.card-t-leave-active { position: absolute; inset: 0; }
</style>
