<script setup lang="ts">
const route = useRoute()

const navItems = [
  { to: '/',      icon: 'solar:home-2-linear',     iconActive: 'solar:home-2-bold',     label: 'Feed' },
  { to: '/saved', icon: 'solar:bookmark-linear',   iconActive: 'solar:bookmark-bold',   label: 'Saved' },
]
</script>

<template>
  <nav class="app-footer">
    <NuxtLink
      v-for="item in navItems"
      :key="item.to"
      :to="item.to"
      class="nav-item font-mono"
      :class="{ active: route.path === item.to }"
    >
      <iconify-icon
        :icon="route.path === item.to ? item.iconActive : item.icon"
        width="22"
        class="nav-icon"
      />
      <span class="nav-label">{{ item.label }}</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.app-footer {
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-around;
  border-top: 1px solid var(--color-border);
  background: rgba(2, 4, 10, 0.9);
  backdrop-filter: blur(16px);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--space-2) var(--space-8);
  text-decoration: none;
  color: var(--color-text-muted);
  transition: color var(--duration-fast) var(--ease-out);
}
.nav-item:hover { color: var(--color-text-secondary); }
.nav-item.active { color: var(--color-accent); }

.nav-icon {
  transition: transform var(--duration-fast) var(--ease-spring);
}
.nav-item.active .nav-icon { transform: scale(1.15); }

.nav-label {
  font-size: 0.55rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
</style>
