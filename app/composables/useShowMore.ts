import { type Ref, computed, ref } from 'vue'
import { initialVisible } from '../utils/paging'

/** Muestra una lista de a poco: una página al inicio y un botón "Ver más" para el resto. */
export function useShowMore<T>(items: Ref<T[] | null | undefined>, pageSize: number, focusIndex?: Ref<number>) {
  const extra = ref(0)
  const all = computed(() => items.value ?? [])
  const count = computed(() => Math.min(all.value.length, initialVisible(all.value.length, pageSize, focusIndex?.value ?? null) + extra.value))
  const visible = computed(() => all.value.slice(0, count.value))
  const remaining = computed(() => all.value.length - count.value)
  function more(): void {
    extra.value += pageSize
  }
  /** Muestra todo (por ejemplo, para que se vea lo que la persona acaba de agregar). */
  function showAll(): void {
    extra.value = all.value.length
  }
  return { visible, remaining, more, showAll }
}
