// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Nuxt 4 future compatibility
  future: {
    compatibilityVersion: 4,
  },

  // Tell Vue that iconify-icon is a native web component, not a Vue component
  vue: {
    compilerOptions: {
      isCustomElement: (tag: string) => tag === 'iconify-icon',
    },
  },

  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/image',
  ],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'J.A.R.V.I.S. News — AI-Powered Daily Briefing',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'A next-gen AI-powered news reader. Swipe through AI-summarized headlines curated to your interests.',
        },
        { name: 'theme-color', content: '#02040A' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap',
        },
      ],
      script: [
        { src: 'https://code.iconify.design/iconify-icon/1.0.7/iconify-icon.min.js', defer: true },
      ],
    },
  },

  runtimeConfig: {
    // Server-only (not exposed to client)
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    // Public (exposed to client)
    public: {},
  },

  image: {
    quality: 80,
    format: ['webp', 'jpeg'],
  },
})
