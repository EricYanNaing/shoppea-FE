import { useRef, type PointerEvent, type MouseEvent } from 'react'

// Touch and pen use native scrolling for momentum and vertical page gestures.
// Mouse dragging also works in narrow desktop windows and responsive previews.
export function useSliderDrag() {
  const start = useRef<{ id: number; x: number; y: number; left: number } | null>(null)
  const dragged = useRef(false)

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    dragged.current = false
    const rail = event.currentTarget
    if (event.pointerType !== 'mouse' || rail.scrollWidth <= rail.clientWidth) return
    start.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: rail.scrollLeft,
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const origin = start.current
    if (!origin || origin.id !== event.pointerId || !(event.buttons & 1)) return
    const rail = event.currentTarget
    const dx = event.clientX - origin.x
    if (!dragged.current) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - origin.y)) return
      dragged.current = true
      rail.setPointerCapture(event.pointerId)
      rail.dataset.dragging = 'true'
    }
    rail.scrollLeft = origin.left - dx
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    if (start.current?.id !== event.pointerId) return
    start.current = null
    delete event.currentTarget.dataset.dragging
  }

  function onClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (dragged.current && event.detail > 0) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    onClickCapture,
  }
}
