<template>
  <!-- Ambient Background Layer -->
  <div class="ambient-bg">
    <div class="ambient-grid tech-grid" style="opacity:0.5" />
    <div class="ambient-scanline scanline" style="opacity:0.25; position:absolute; inset:0;" />
    <div class="blob blob-1" />
    <div class="blob blob-2" />
  </div>

  <!-- App Shell -->
  <div class="app-layout">
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </div>
</template>

<style>
.ambient-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background: var(--color-bg);
}
.ambient-grid {
  position: absolute;
  inset: 0;
}
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  pointer-events: none;
}
.blob-1 {
  top: -20%;
  left: 50%;
  transform: translateX(-50%);
  width: 80%;
  height: 60%;
  background: rgba(59,130,246,0.07);
  animation: float 22s ease-in-out infinite;
}
.blob-2 {
  bottom: -15%;
  right: -10%;
  width: 50%;
  height: 50%;
  background: rgba(99,102,241,0.06);
  animation: float 18s ease-in-out infinite reverse;
}
</style>
