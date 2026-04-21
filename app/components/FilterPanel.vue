<script setup lang="ts">
import { useNewsStore } from '~/stores/useNewsStore'
import type { Category } from '~/types/news'

const emit = defineEmits<{ close: [] }>()
const store = useNewsStore()
</script>

<template>
  <div class="filter-panel" role="dialog" aria-label="Feed Filter">
    <!-- Header -->
    <div class="panel-header">
      <span class="text-label" style="color: var(--color-text-muted)">Active Parameters</span>
      <button class="reset-btn font-mono" @click="store.resetFilters(); emit('close')">
        Reset All
      </button>
    </div>

    <!-- Topic Grid -->
    <div class="topics-grid">
      <div
        v-for="topic in store.filters"
        :key="topic.id"
        class="topic-item"
      >
        <!-- Main Topic Row -->
        <label class="topic-label" :for="`topic-${topic.id}`">
          <input
            :id="`topic-${topic.id}`"
            type="checkbox"
            class="sr-only"
            :checked="topic.checked"
            @change="store.toggleTopic(topic.id as Category)"
          />
          <!-- Custom checkbox -->
          <span class="checkbox-main" :class="{ checked: topic.checked }" :style="{ '--cat-accent': topic.color }">
            <iconify-icon v-if="topic.checked" icon="solar:check-read-linear" width="12" />
          </span>
          <iconify-icon :icon="topic.icon" width="14" :style="{ color: topic.checked ? topic.color : 'var(--color-text-muted)' }" />
          <span class="topic-name" :style="{ color: topic.checked ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }">
            {{ topic.label }}
          </span>
        </label>

        <!-- Sub Topics -->
        <div v-if="topic.subTopics.length > 0" class="sub-topics">
          <label
            v-for="sub in topic.subTopics"
            :key="sub.id"
            class="sub-label"
            :for="`sub-${topic.id}-${sub.id}`"
          >
            <input
              :id="`sub-${topic.id}-${sub.id}`"
              type="checkbox"
              class="sr-only"
              :checked="sub.checked"
              @change="store.toggleSubTopic(topic.id as Category, sub.id)"
            />
            <span class="checkbox-sub" :class="{ checked: sub.checked }" :style="{ '--cat-accent': topic.color }">
              <span v-if="sub.checked" class="sub-dot" />
            </span>
            <span class="sub-name font-mono">{{ sub.label }}</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Apply Button -->
    <div class="panel-footer">
      <button class="apply-btn font-mono" @click="store.fetchArticles(); emit('close')">
        <iconify-icon icon="solar:play-linear" width="14" />
        Apply & Refresh Feed
      </button>
    </div>
  </div>
</template>

<style scoped>
.filter-panel {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 420px;
  max-width: calc(100vw - 32px);
  background: rgba(10, 13, 24, 0.97);
  border: 1px solid var(--color-border-hover);
  box-shadow: 0 16px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.08) inset;
  backdrop-filter: blur(20px);
  z-index: 100;
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

/* Header */
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.reset-btn {
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-accent);
  background: none;
  border: none;
  cursor: pointer;
  transition: color var(--duration-fast);
}
.reset-btn:hover { color: var(--color-text-primary); }

/* Topics grid — 2 columns */
.topics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-5) var(--space-6);
}

/* Topic row */
.topic-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  margin-bottom: var(--space-3);
}

.topic-name {
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  transition: color var(--duration-fast);
}

/* Main checkbox */
.checkbox-main {
  width: 16px;
  height: 16px;
  border: 1px solid rgba(59,130,246,0.3);
  background: rgba(59,130,246,0.04);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--duration-fast) var(--ease-out);
  color: transparent;
}
.checkbox-main.checked {
  background: rgba(59,130,246,0.2);
  border-color: var(--cat-accent, var(--color-accent));
  color: var(--cat-accent, var(--color-accent));
  box-shadow: 0 0 8px rgba(59,130,246,0.2);
}

/* Sub topics */
.sub-topics {
  padding-left: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.sub-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
}

.checkbox-sub {
  width: 12px;
  height: 12px;
  border: 1px solid rgba(59,130,246,0.25);
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--duration-fast) var(--ease-out);
}
.checkbox-sub.checked {
  border-color: var(--cat-accent, var(--color-accent));
}

.sub-dot {
  width: 6px;
  height: 6px;
  background: var(--cat-accent, var(--color-accent));
  box-shadow: 0 0 6px var(--cat-accent, var(--color-accent));
}

.sub-name {
  font-size: 0.6rem;
  color: var(--color-text-muted);
  letter-spacing: 0.08em;
  transition: color var(--duration-fast);
}
.sub-label:hover .sub-name { color: var(--color-text-primary); }

/* Screen reader only */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  white-space: nowrap;
}

/* Footer */
.panel-footer {
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.apply-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3);
  border: 1px solid var(--color-accent);
  background: var(--color-accent-dim);
  color: var(--color-accent);
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}
.apply-btn:hover {
  background: rgba(59,130,246,0.25);
  box-shadow: 0 0 16px rgba(59,130,246,0.2);
}
</style>
