export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxt/icon',
    'nuxt-auth-utils',
  ],

  css: [
    '@fontsource-variable/plus-jakarta-sans',
    '~/assets/css/main.css',
  ],

  typescript: {
    strict: true,
    typeCheck: false,
  },

  icon: {
    mode: 'svg',
    clientBundle: {
      scan: true,
      includeCustomCollections: false,
    },
  },

  app: {
    head: {
      title: 'Kalori — Pencatat Kalori Harian',
      htmlAttrs: {
        lang: 'id',
      },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0A2416' },
        { name: 'description', content: 'Catat makanan harian dan pantau target kalori dengan cepat dan jelas.' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
        { rel: 'apple-touch-icon', href: '/icon.svg' },
      ],
    },
    pageTransition: {
      name: 'page',
      mode: 'out-in',
    },
  },

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || 'file:./data/kalori.db',
    databaseAuthToken: process.env.DATABASE_AUTH_TOKEN || '',
    appSecret: process.env.NUXT_APP_SECRET || 'kalori-app-local-dev-app-secret-32chars-minimum',
  },
})
