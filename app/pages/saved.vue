<script setup lang="ts">
useHead({ title: 'Saved Briefings — J.A.R.V.I.S.' })
const store = useNewsStore()
</script>

<template>
  <AppNavbar />

  <div class="saved-page">
    <!-- Header -->
    <div class="saved-header">
      <h1 class="saved-title">
        <iconify-icon icon="solar:bookmark-bold" width="22" style="color:var(--color-accent)" />
        Saved Briefings
      </h1>
      <p class="text-label" style="color:var(--color-text-muted)">
        {{ store.savedArticles.length }} article{{ store.savedArticles.length !== 1 ? 's' : '' }} saved
      </p>
    </div>

    <!-- Empty state -->
    <div v-if="!store.savedArticles.length" class="empty-state">
      <iconify-icon icon="solar:bookmark-linear" width="56" style="color:var(--color-border-hover); opacity:0.5" />
      <p class="font-mono" style="font-size:0.7rem; letter-spacing:0.12em; text-transform:uppercase; color:var(--color-text-muted)">
        No saved articles yet
      </p>
      <p style="font-size:0.8rem; color:var(--color-text-muted); text-align:center;">
        Swipe right on any card to bookmark it here.
      </p>
      <NuxtLink to="/" class="go-home-btn font-mono">
        <iconify-icon icon="solar:home-2-linear" width="14" /> Back to Feed
      </NuxtLink>
    </div>

    <!-- Saved grid -->
    <div v-else class="saved-grid">
      <article
        v-for="article in store.savedArticles"
        :key="article.id"
        class="saved-card hud-card"
        :class="`cat-${article.category}`"
      >
        <!-- Category stripe -->
        <div class="saved-stripe" />

        <div class="saved-card-body">
          <div class="saved-meta">
            <span class="badge cat-badge" :class="`cat-${article.category}`">
              {{ article.category }}
            </span>
            <SentimentBadge :article="article" />
          </div>

          <h2 class="saved-headline">{{ article.title }}</h2>
          <p class="saved-summary">{{ article.summary || article.rawExcerpt }}</p>

          <div class="saved-footer">
            <span class="font-mono" style="font-size:0.58rem; color:var(--color-text-muted); letter-spacing:0.08em; text-transform:uppercase;">
              {{ article.source }}
            </span>
            <div style="display:flex; gap:var(--space-2)">
              <a :href="article.url" target="_blank" rel="noopener" class="saved-action-btn">
                <iconify-icon icon="solar:square-top-down-linear" width="16" />
              </a>
              <button class="saved-action-btn remove-btn" @click="store.toggleSave(article)">
                <iconify-icon icon="solar:trash-bin-2-linear" width="16" />
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  </div>

  <AppFooter />
</template>

<style scoped>
.saved-page {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.saved-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.saved-title {
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-5);
  padding: var(--space-10);
}

.go-home-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-5);
  border: 1px solid var(--color-accent);
  background: var(--color-accent-dim);
  color: var(--color-accent);
  text-decoration: none;
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  transition: all var(--duration-fast);
}
.go-home-btn:hover { background: rgba(59,130,246,0.2); }

/* Grid */
.saved-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.saved-card {
  position: relative;
  display: flex;
  overflow: hidden;
}

.saved-stripe {
  width: 3px;
  flex-shrink: 0;
  background: var(--cat-color, var(--color-accent));
}

.saved-card-body {
  flex: 1;
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.saved-meta {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.cat-badge {
  font-size: 0.55rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--cat-color, var(--color-accent));
  border-color: currentColor;
  background: color-mix(in srgb, currentColor 12%, transparent);
  padding: 2px 7px;
  border: 1px solid;
  font-family: var(--font-mono);
}

.saved-headline {
  font-size: 0.95rem;
  line-height: 1.3;
  font-weight: 500;
}

.saved-summary {
  font-size: 0.78rem;
  line-height: 1.6;
  color: var(--color-text-secondary);
  font-weight: 300;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.saved-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
  margin-top: auto;
}

.saved-action-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
  text-decoration: none;
  transition: all var(--duration-fast);
}
.saved-action-btn:hover { border-color: var(--color-accent); color: var(--color-accent); }
.remove-btn:hover { border-color: var(--color-rose) !important; color: var(--color-rose) !important; }
</style>
