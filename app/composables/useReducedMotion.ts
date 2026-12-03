export function useReducedMotion() {
  const prefersReduced = useState<boolean>('kalori-reduced-motion', () => false)

  onMounted(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    prefersReduced.value = mq.matches
    const onChange = (e: MediaQueryListEvent) => {
      prefersReduced.value = e.matches
    }
    mq.addEventListener('change', onChange)
    onBeforeUnmount(() => {
      mq.removeEventListener('change', onChange)
    })
  })

  return prefersReduced
}

