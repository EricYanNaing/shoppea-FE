import { useEffect, useRef, useState } from 'react'

// A single observation per mounted preview or page boundary.
export function useNearView<T extends HTMLElement>(horizontal = false) {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node || near) return
    if (typeof IntersectionObserver === 'undefined') {
      const parent = horizontal ? node.parentElement : null
      const target = parent ?? window
      function check() {
        const rect = node!.getBoundingClientRect()
        if (!rect.width && !rect.height) return
        const visible = parent
          ? rect.left <= parent.getBoundingClientRect().right + 360
          : rect.top <= window.innerHeight + 520
        if (visible) setNear(true)
      }
      check()
      target.addEventListener('scroll', check, { passive: true })
      window.addEventListener('resize', check)
      return () => {
        target.removeEventListener('scroll', check)
        window.removeEventListener('resize', check)
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          setNear(true)
        }
      },
      {
        root: horizontal ? node.parentElement : null,
        rootMargin: horizontal ? '0px 360px' : '0px 0px 520px',
      },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [horizontal, near])
  return { ref, near }
}
