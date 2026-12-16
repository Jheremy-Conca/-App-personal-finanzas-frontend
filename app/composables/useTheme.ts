export type ThemePreference = 'system' | 'light' | 'dark'
const ORDER: ThemePreference[] = ['system', 'light', 'dark']
const LABEL: Record<ThemePreference, string> = { system: 'Automático', light: 'Claro', dark: 'Oscuro' }

export function applyTheme(pref: ThemePreference): void {
  const dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}

export function useTheme() {
  const preference = useState<ThemePreference>('theme', () => 'system')

  function init(): void {
    const saved = localStorage.getItem('theme') as ThemePreference | null
    preference.value = saved && ORDER.includes(saved) ? saved : 'system'
    applyTheme(preference.value)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(preference.value))
  }

  function cycle(): void {
    preference.value = ORDER[(ORDER.indexOf(preference.value) + 1) % ORDER.length]!
    localStorage.setItem('theme', preference.value)
    applyTheme(preference.value)
  }

  return { preference, label: computed(() => LABEL[preference.value]), init, cycle }
}
