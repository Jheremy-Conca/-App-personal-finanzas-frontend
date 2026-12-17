import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: false, // app privada y pensada como PWA: se renderiza en el navegador
  modules: ['@nuxt/eslint', '@vite-pwa/nuxt'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  runtimeConfig: {
    public: {
      // URL de la API (finanzas-api). Se define en .env como NUXT_PUBLIC_API_BASE
      apiBase: 'http://localhost:3000',
    },
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Finanzas',
      short_name: 'Finanzas',
      description: 'Mis finanzas personales en soles',
      lang: 'es',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      orientation: 'portrait',
      theme_color: '#0f172a',
      background_color: '#f8fafc',
      icons: [
        { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    generateSW: {
      // La página '/' es el "cascarón" de toda la app (SPA): se guarda para poder abrirla sin conexión.
      // @ts-expect-error la opción funciona en tiempo de ejecución pero los tipos de generateSW no la declaran
      additionalManifestEntries: [{ url: '/', revision: String(Date.now()) }],
      // Solo el "cascarón" de la app (HTML, JS, CSS, íconos). NUNCA se guardan datos
      // financieros ni sesiones: las llamadas a la API no se cachean ni se reintentan offline.
      globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
      navigateFallback: '/',
      // La API comparte origen en producción: nunca se sirve la cáscara en esas rutas
      navigateFallbackDenylist: [/^\/(auth|health|funds|categories|movements|loan|summary|plans|reports|export|import|docs|openapi\.json)(\/|$)/],
      cleanupOutdatedCaches: true,
      runtimeCaching: [{ urlPattern: ({ url }) => url.origin !== self.location.origin, handler: 'NetworkOnly' }],
    },
    client: { installPrompt: false },
    devOptions: { enabled: false },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'Finanzas',
      // Aplica el tema guardado ANTES de pintar (evita el parpadeo claro→oscuro)
      script: [
        {
          innerHTML:
            "try{var t=localStorage.getItem('theme');if(t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
        },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#0f172a' },
      ],
      link: [{ rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    },
  },
})
