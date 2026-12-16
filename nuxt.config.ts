import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  ssr: false, // app privada y pensada como PWA: se renderiza en el navegador
  modules: ['@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  runtimeConfig: {
    public: {
      // URL de la API (finanzas-api). Se define en .env como NUXT_PUBLIC_API_BASE
      apiBase: 'http://localhost:3000',
    },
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
    },
  },
})
