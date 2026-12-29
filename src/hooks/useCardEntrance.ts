import { useLayoutEffect, type RefObject } from 'react'

let observer: IntersectionObserver | undefined

function reveal(entries: IntersectionObserverEntry[], source: IntersectionObserver) {
  // Start each visible row or batch promptly, even far down an infinite feed.
  const positions = new Map<Element, number>()
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    const card = entry.target as HTMLElement
    source.unobserve(card)
    const group = card.parentElement
    if (!group) continue
    const index = positions.get(group) ?? 0
    positions.set(group, index + 1)
    card.style.setProperty('--entrance-delay', Math.min(index * 40, 160) + 'ms')
    card.dataset.entrance = 'visible'
  }
}

export function useCardEntrance(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const card = ref.current
    if (
      !card ||
      !window.IntersectionObserver ||
      !window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
    )
      return
    observer ??= new IntersectionObserver(reveal, { rootMargin: '64px 0px' })
    card.dataset.entrance = 'waiting'
    observer.observe(card)
    return () => {
      observer?.unobserve(card)
      delete card.dataset.entrance
      card.style.removeProperty('--entrance-delay')
    }
  }, [ref])
}
