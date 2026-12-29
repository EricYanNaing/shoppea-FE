import { useRef } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useCardEntrance } from './useCardEntrance'

function Card() {
  const ref = useRef<HTMLElement>(null)
  useCardEntrance(ref)
  return <article ref={ref} />
}
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('card entrances stagger once per visible batch and cap the delay', () => {
  const observed = new Set<Element>()
  let enter: () => void
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        expect(options?.rootMargin).toBe('64px 0px')
        enter = () =>
          callback(
            [...observed].map(
              (target) => ({ target, isIntersecting: true }) as IntersectionObserverEntry,
            ),
            this as unknown as IntersectionObserver,
          )
      }
      observe(el: Element) {
        observed.add(el)
      }
      unobserve(el: Element) {
        observed.delete(el)
      }
    },
  )
  const cards = (count: number) => (
    <div>
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} />
      ))}
    </div>
  )
  const view = render(cards(7))
  enter!()
  const delays = () =>
    view.getAllByRole('article').map((card) => card.style.getPropertyValue('--entrance-delay'))
  expect(delays()).toEqual(['0ms', '40ms', '80ms', '120ms', '160ms', '160ms', '160ms'])
  expect(observed.size).toBe(0)
  view.rerender(cards(9))
  expect(observed.size).toBe(2)
  enter!()
  expect(delays().slice(-2)).toEqual(['0ms', '40ms'])
})
