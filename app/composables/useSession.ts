import { getSession, login, logout } from '~/api'
import { call } from '~/utils/api-error'

interface Session {
  username: string
  csrfToken: string
}

export function useSession() {
  const session = useState<Session | null>('session', () => null)
  const loaded = useState('session-loaded', () => false)

  async function loadSession(): Promise<void> {
    try {
      session.value = await call(getSession())
    } catch {
      session.value = null
    }
    loaded.value = true
  }

  async function signIn(username: string, password: string): Promise<void> {
    session.value = await call(login({ body: { username, password } }))
    loaded.value = true
  }

  async function signOut(): Promise<void> {
    try {
      await call(logout())
    } finally {
      session.value = null
      clearHomeCache()
    }
  }

  return { session, loaded, loadSession, signIn, signOut }
}
