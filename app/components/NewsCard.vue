<script setup lang="ts">
import type { Article } from '~/types/news'

const props = defineProps<{
  article: Article
  isTop: boolean
  stackOffset: number // 0 = top, 1 = second, 2 = third
}>()

const emit = defineEmits<{
  swipeLeft:  []
  swipeRight: []
}>()

const store = useNewsStore()

// Category → icon map
const CAT_ICONS: Record<string, string> = {
  technology:    'solar:cpu-linear',
  markets:       'solar:chart-square-linear',
  geopolitics:   'solar:global-linear',
  science:       'solar:atom-linear',
  sports:        'solar:football-linear',
  health:        'solar:heart-pulse-linear',
  entertainment: 'solar:clapperboard-linear',
}

// Category → CSS class
const catClass = computed(() => `cat-${props.article.category}`)
const catIcon  = computed(() => CAT_ICONS[props.article.category] || 'solar:document-linear')

// Stack CSS transform for depth effect
const stackStyle = computed(() => {
  const off = props.stackOffset
  return {
    transform: `scale(${1 - off * 0.04}) translateY(${off * -12}px)`,
    zIndex: 10 - off,
    opacity: off >= 2 ? 0.6 : 1,
    pointerEvents: (props.isTop ? 'auto' : 'none') as 'auto' | 'none',
  }
})

// ─── Swipe Logic ───────────────────────────────────────────────────────
const cardRef = ref<HTMLElement | null>(null)
const dragX    = ref(0)
const isDragging = ref(false)
const swiping  = ref<'left' | 'right' | null>(null)

// Hints overlay
const showSaveHint    = computed(() => dragX.value > 60)
const showDismissHint = computed(() => dragX.value < -60)

const cardTransform = computed(() => {
  if (!props.isTop) return ''
  const rot = dragX.value * 0.08
  return `translateX(${dragX.value}px) rotate(${rot}deg)`
})

const cardOpacity = computed(() => {
  if (!props.isTop) return 1
  return Math.max(0.3, 1 - Math.abs(dragX.value) / 300)
})

// Pointer events
function onPointerDown(e: PointerEvent) {
  if (!props.isTop) return
  isDragging.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (!isDragging.value || !props.isTop) return
  dragX.value += e.movementX
}

function onPointerUp() {
  if (!props.isTop) return
  isDragging.value = false
  const threshold = window.innerWidth * 0.3

  if (dragX.value > threshold) {
    swiping.value = 'right'
    setTimeout(() => emit('swipeRight'), 350)
  } else if (dragX.value < -threshold) {
    swiping.value = 'left'
    setTimeout(() => emit('swipeLeft'), 350)
  } else {
    // Snap back
    dragX.value = 0
  }
}

// Programmatic swipe from buttons
function triggerSwipe(dir: 'left' | 'right') {
  swiping.value = dir
  setTimeout(() => (dir === 'left' ? emit('swipeLeft') : emit('swipeRight')), 350)
}

const swipeClass = computed(() => {
  if (swiping.value === 'left')  return 'swiping-left'
  if (swiping.value === 'right') return 'swiping-right'
  return ''
})

// Time ago
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60_000)
  if (m < 1)  return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}
</script>

<template>
  <article
    ref="cardRef"
    class="news-card hud-card"
    :class="[catClass, swipeClass]"
    :style="{
      ...stackStyle,
      transform: isTop ? (swipeClass ? '' : cardTransform) : stackStyle.transform,
      opacity: isTop ? cardOpacity : stackStyle.opacity,
    }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
  >
    <!-- Swipe Hint Overlays -->
    <Transition name="fade">
      <div v-if="showSaveHint" class="swipe-hint hint-save">
        <iconify-icon icon="solar:bookmark-bold" width="32" />
        <span class="font-mono">SAVE</span>
      </div>
    </Transition>
    <Transition name="fade">
      <div v-if="showDismissHint" class="swipe-hint hint-dismiss">
        <iconify-icon icon="solar:close-circle-bold" width="32" />
        <span class="font-mono">SKIP</span>
      </div>
    </Transition>

    <!-- Card Header — Category Icon Area -->
    <div class="card-hero" :class="catClass">
      <div class="hero-grid tech-grid" />
      <div class="hero-glow" />
      <iconify-icon :icon="catIcon" width="72" class="hero-icon" />

      <!-- Timestamp pill top-right -->
      <div class="time-pill font-mono">
        <iconify-icon icon="solar:clock-circle-linear" width="11" />
        {{ timeAgo(article.publishedAt) }}
      </div>
    </div>

    <!-- Card Body -->
    <div class="card-body">
      <!-- Category badges -->
      <div class="card-meta">
        <span class="badge cat-badge" :class="catClass">
          <iconify-icon :icon="catIcon" width="11" />
          {{ article.category }}
        </span>
        <span class="badge sub-badge">{{ article.subCategory }}</span>
        <SentimentBadge :article="article" />
      </div>

      <!-- Headline -->
      <h2 class="card-headline">{{ article.title }}</h2>

      <!-- AI Summary -->
      <p class="card-summary">{{ article.summary || article.rawExcerpt }}</p>

      <!-- Bullet Points -->
      <ul v-if="article.bullets?.length" class="card-bullets font-mono">
        <li v-for="(b, i) in article.bullets.slice(0, 3)" :key="i">
          <iconify-icon icon="solar:alt-arrow-right-linear" width="11" class="bullet-arrow" />
          {{ b }}
        </li>
      </ul>

      <!-- Footer -->
      <div class="card-footer">
        <div class="source-info">
          <iconify-icon icon="solar:link-circle-linear" width="13" />
          <span class="font-mono">{{ article.source }}</span>
          <span class="font-mono read-time">· {{ article.readTime }}m read</span>
        </div>

        <div class="card-actions">
          <!-- Dismiss -->
          <button
            class="btn-icon"
            title="Skip"
            style="--btn-c: var(--color-rose)"
            @click.stop="triggerSwipe('left')"
          >
            <iconify-icon icon="solar:close-circle-linear" width="20" />
          </button>
          <!-- Open article -->
          <a
            :href="article.url"
            target="_blank"
            rel="noopener"
            class="btn-icon"
            title="Read full article"
            style="--btn-c: var(--color-text-muted)"
            @click.stop
          >
            <iconify-icon icon="solar:square-top-down-linear" width="18" />
          </a>
          <!-- Save -->
          <button
            class="btn-icon"
            :class="{ active: store.isSaved(article.id) }"
            title="Save"
            style="--btn-c: var(--color-accent)"
            @click.stop="store.toggleSave(article); triggerSwipe('right')"
          >
            <iconify-icon
              :icon="store.isSaved(article.id) ? 'solar:bookmark-bold' : 'solar:bookmark-linear'"
              width="18"
            />
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
/* ─── Card Shell ──────────────────────────────── */
.news-card {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  cursor: grab;
  user-select: none;
  touch-action: pan-y;
  transition: transform 0.15s ease, opacity 0.15s ease;
  will-change: transform;
  border-radius: 2px;
}
.news-card:active { cursor: grabbing; }

/* Swipe exit animations */
.swiping-left  { animation: swipeLeft  0.35s var(--ease-out) forwards !important; }
.swiping-right { animation: swipeRight 0.35s var(--ease-out) forwards !important; }

/* ─── Hint Overlays ───────────────────────────── */
.swipe-hint {
  position: absolute;
  top: var(--space-6);
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  font-size: 0.55rem;
  letter-spacing: 0.15em;
  font-weight: 600;
  text-transform: uppercase;
  padding: var(--space-3) var(--space-4);
  border: 2px solid;
  backdrop-filter: blur(8px);
}
.hint-save {
  right: var(--space-6);
  color: var(--color-emerald);
  border-color: var(--color-emerald);
  background: rgba(16,185,129,0.15);
}
.hint-dismiss {
  left: var(--space-6);
  color: var(--color-rose);
  border-color: var(--color-rose);
  background: rgba(244,63,94,0.15);
}

/* ─── Hero ───────────────────────────────────── */
.card-hero {
  position: relative;
  height: 160px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: rgba(59,130,246,0.05);
  border-bottom: 1px solid var(--color-border);
}

/* Per-category hero tint using CSS var */
.cat-technology    .card-hero,
.news-card.cat-technology .card-hero  { background: rgba(59,130,246,0.08); }
.news-card.cat-markets    .card-hero  { background: rgba(99,102,241,0.08); }
.news-card.cat-geopolitics .card-hero { background: rgba(16,185,129,0.08); }
.news-card.cat-science    .card-hero  { background: rgba(6,182,212,0.08); }
.news-card.cat-sports     .card-hero  { background: rgba(245,158,11,0.08); }
.news-card.cat-health     .card-hero  { background: rgba(244,63,94,0.08); }
.news-card.cat-entertainment .card-hero { background: rgba(139,92,246,0.08); }

.hero-grid {
  position: absolute;
  inset: 0;
  opacity: 0.4;
}

.hero-glow {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, var(--color-surface) 0%, transparent 60%);
}

.hero-icon {
  position: relative;
  z-index: 1;
  color: var(--cat-accent, var(--color-accent));
  opacity: 0.25;
}

.time-pill {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.55rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  background: rgba(10,13,24,0.7);
  border: 1px solid var(--color-border);
  padding: 3px 7px;
  backdrop-filter: blur(6px);
}

/* ─── Body ───────────────────────────────────── */
.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-5) var(--space-4);
  overflow-y: auto;
}

/* Meta badges */
.card-meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.cat-badge {
  font-size: 0.55rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--cat-color, var(--color-accent));
  border-color: currentColor;
  background: color-mix(in srgb, currentColor 12%, transparent);
}

.sub-badge {
  font-family: var(--font-mono);
  font-size: 0.55rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  border-color: rgba(148,163,184,0.25);
  padding: 3px 7px;
}

/* Headline */
.card-headline {
  font-size: clamp(1.1rem, 4vw, 1.4rem);
  font-weight: 500;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--color-text-primary);
}

/* Summary */
.card-summary {
  font-size: 0.82rem;
  line-height: 1.65;
  color: var(--color-text-secondary);
  font-weight: 300;
}

/* Bullets */
.card-bullets {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  background: rgba(59,130,246,0.04);
  border-left: 2px solid var(--cat-color, var(--color-accent));
}

.card-bullets li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  font-size: 0.65rem;
  letter-spacing: 0.04em;
  line-height: 1.5;
  color: #BFDBFE;
}

.bullet-arrow {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--cat-color, var(--color-accent));
}

/* ─── Footer ─────────────────────────────────── */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
  margin-top: auto;
}

.source-info {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.6rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.read-time { opacity: 0.6; }

.card-actions {
  display: flex;
  gap: var(--space-2);
}

.btn-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--btn-c, var(--color-accent));
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
  text-decoration: none;
}
.btn-icon:hover {
  border-color: var(--btn-c, var(--color-accent));
  background: color-mix(in srgb, var(--btn-c, var(--color-accent)) 12%, transparent);
  box-shadow: 0 0 10px color-mix(in srgb, var(--btn-c, var(--color-accent)) 25%, transparent);
}
.btn-icon.active {
  background: color-mix(in srgb, var(--btn-c, var(--color-accent)) 20%, transparent);
  border-color: var(--btn-c, var(--color-accent));
}

/* Fade transition for hints */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
