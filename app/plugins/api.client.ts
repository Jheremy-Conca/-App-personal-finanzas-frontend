import { client } from '~/api/client.gen'

/** Configura el cliente generado: URL de la API, cookies y token CSRF. */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  client.setConfig({ baseUrl: config.public.apiBase as string, credentials: 'include' })

  client.interceptors.request.use((request) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      const csrf = useState<{ csrfToken: string } | null>('session').value?.csrfToken
      if (csrf) request.headers.set('X-CSRF-Token', csrf)
    }
    return request
  })

  client.interceptors.response.use((response) => {
    // Sesión vencida en cualquier pantalla → volver al login (salvo en el propio login).
    if (response.status === 401 && !new URL(response.url).pathname.startsWith('/auth/')) {
      useState('session').value = null
      void navigateTo('/login')
    }
    return response
  })
})
