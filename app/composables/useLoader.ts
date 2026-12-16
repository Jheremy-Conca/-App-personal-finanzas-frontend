import { type Ref, ref } from 'vue'

/** Carga datos con estados de "cargando" y "error" listos para mostrar. */
export function useLoader<T>(fetcher: () => Promise<T>) {
  const data = ref(null) as Ref<T | null>
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      data.value = await fetcher()
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, load }
}
