export default defineNuxtRouteMiddleware(async (to) => {
  const { session, loaded, loadSession } = useSession()
  if (!loaded.value) await loadSession()
  if (!session.value && to.path !== '/login') return navigateTo('/login')
  if (session.value && to.path === '/login') return navigateTo('/')
})
