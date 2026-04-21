<script setup lang="ts">
import { useNewsStore } from '~/stores/useNewsStore'

const store = useNewsStore()
const filterOpen = ref(false)
const filterRef = ref<HTMLElement | null>(null)

// Close filter on outside click
onClickOutside(filterRef, () => { filterOpen.value = false })

// Live clock — client-only to avoid SSR setInterval warning
const time = ref('')
function updateTime() {
  const now = new Date()
  let h = now.getHours()
  const m = now.getMinutes().toString().padStart(2, '0')
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  time.value = `${h}:${m} ${ampm}`
}
let clockInterval: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  updateTime()
  clockInterval = setInterval(updateTime, 30_000)
})
onUnmounted(() => { if (clockInterval) clearInterval(clockInterval) })
</script>

<template>
  <header class="navbar">
    <!-- Logo -->
    <div class="navbar-brand">
      <div class="brand-icon">
        <div class="brand-icon-pulse" />
        <iconify-icon icon="solar:cpu-linear" width="18" />
      </div>
      <div class="brand-text">
        <span class="brand-name">J.A.R.V.I.S.</span>
        <span class="brand-sub font-mono">Feed Protocol</span>
      </div>
    </div>

    <!-- Right Controls -->
    <div class="navbar-controls">
      <!-- Clock -->
      <div class="status-chip">
        <span class="text-label" style="color: var(--color-text-muted)">LOCAL</span>
        <span class="text-label" style="color: var(--color-text-primary)">{{ time }}</span>
      </div>

      <!-- Filter Button -->
      <div ref="filterRef" class="filter-wrapper">
        <button
          id="filter-toggle"
          class="filter-btn"
          :class="{ active: filterOpen }"
          @click="filterOpen = !filterOpen"
        >
          <iconify-icon icon="solar:filter-linear" width="16" />
          <span class="font-mono">Filter</span>
          <iconify-icon
            icon="solar:alt-arrow-down-linear"
            width="12"
            :style="{ transform: filterOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }"
          />
        </button>

        <!-- Filter Panel Dropdown -->
        <Transition name="filter-drop">
          <FilterPanel v-if="filterOpen" @close="filterOpen = false" />
        </Transition>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  height: 60px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-5);
  border-bottom: 1px solid var(--color-border);
  background: rgba(2, 4, 10, 0.85);
  backdrop-filter: blur(16px);
  position: sticky;
  top: 0;
  z-index: 50;
}

/* Brand */
.navbar-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.brand-icon {
  position: relative;
  width: 34px;
  height: 34px;
  border: 1px solid rgba(59,130,246,0.25);
  background: rgba(59,130,246,0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent);
  overflow: hidden;
}

.brand-icon-pulse {
  position: absolute;
  inset: 0;
  background: rgba(59,130,246,0.15);
  animation: pulseGlow 2.5s ease-in-out infinite;
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-family: var(--font-display);
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-text-primary);
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.brand-sub {
  font-size: 0.55rem;
  color: rgba(59,130,246,0.6);
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

/* Controls */
.navbar-controls {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.status-chip {
  display: none;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}
@media (min-width: 400px) { .status-chip { display: flex; } }

/* Filter Button */
.filter-wrapper {
  position: relative;
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 7px var(--space-3);
  border: 1px solid var(--color-border-hover);
  background: var(--color-accent-dim);
  color: var(--color-accent);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);
}
.filter-btn:hover,
.filter-btn.active {
  background: rgba(59,130,246,0.2);
  border-color: var(--color-accent);
  box-shadow: 0 0 10px rgba(59,130,246,0.15);
}

/* Dropdown transition */
.filter-drop-enter-active { animation: slideDownFade 0.2s var(--ease-spring); }
.filter-drop-leave-active { animation: slideDownFade 0.15s var(--ease-out) reverse; }
</style>
