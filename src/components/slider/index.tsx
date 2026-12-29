import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSliderDrag } from './useSliderDrag'
import s from './Slider.module.scss'

// Native scroll snapping keeps touch, trackpad and keyboard browsing in sync.
export function Slider({
  label,
  children,
  compact = false,
  headerControls = false,
}: {
  label: string
  children: ReactNode
  compact?: boolean
  headerControls?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useSliderDrag()
  const { t } = useTranslation()
  const [edges, setEdges] = useState({ start: true, end: true })
  useEffect(() => {
    const rail = ref.current!
    function update() {
      const start = rail.scrollLeft < 2
      const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2
      setEdges((old) => (old.start === start && old.end === end ? old : { start, end }))
    }
    update()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    observer?.observe(rail)
    for (const item of rail.children) observer?.observe(item)
    rail.addEventListener('scroll', update, { passive: true })
    return () => {
      observer?.disconnect()
      rail.removeEventListener('scroll', update)
    }
  }, [children])
  function move(direction: number) {
    const rail = ref.current!
    const step =
      rail.children.length > 1
        ? rail.children[1].getBoundingClientRect().left -
          rail.children[0].getBoundingClientRect().left
        : rail.clientWidth
    rail.scrollBy({ left: direction * Math.max(step, rail.clientWidth * 0.8) })
  }
  return (
    <div className={s.slider} data-compact={compact} data-header={headerControls}>
      <div
        className={s.track}
        role="group"
        aria-label={label}
        ref={ref}
        {...drag}
        onDragStart={(event) => event.preventDefault()}
      >
        {children}
      </div>
      {(!edges.start || (headerControls && !edges.end)) && (
        <button
          type="button"
          className={s.prev}
          disabled={edges.start}
          aria-label={t('previous') + ' · ' + label}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={19} />
        </button>
      )}
      {(!edges.end || (headerControls && !edges.start)) && (
        <button
          type="button"
          className={s.next}
          disabled={edges.end}
          aria-label={t('next') + ' · ' + label}
          onClick={() => move(1)}
        >
          <ChevronRight size={19} />
        </button>
      )}
    </div>
  )
}
