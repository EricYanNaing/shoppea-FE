import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { merchantUrl } from '@/views/directory/constants/directory'
import { useMerchantAction } from '@/views/directory/queries/useMerchantAction'
import s from './HeroSlider.module.scss'

const slides = [
  ['title', 'accent', 'browse', '/products', 'market'],
  ['findShops', 'shopAccent', 'exploreShops', '/shops', 'store'],
  ['openShop', 'merchantAccent', 'becomeMerchant', merchantUrl, 'merchant'],
] as const

export function HeroSlider() {
  const { t } = useTranslation()
  const merchantAction = useMerchantAction()
  const [index, select] = useState(0)
  const [paused, pause] = useState(
    () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  )
  const [focused, focus] = useState(false)
  const start = useRef<number | null>(null)
  const swiped = useRef(false)
  const [title, accent, action, url, image] = slides[index]
  useEffect(() => {
    if (paused || focused) return
    const timer = window.setTimeout(() => select((index + 1) % slides.length), 5000)
    return () => window.clearTimeout(timer)
  }, [index, paused, focused])
  return (
    <section className={s.hero} data-slide={image} aria-label={t('highlights')}>
      <Link
        to={url}
        className={s.slide}
        draggable={false}
        aria-label={t(action)}
        onFocus={(e) => focus(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => focus(false)}
        onPointerDown={(e) => {
          if (e.isPrimary) {
            start.current = e.clientX
            swiped.current = false
            e.currentTarget.setPointerCapture?.(e.pointerId)
          }
        }}
        onPointerCancel={() => {
          start.current = null
        }}
        onPointerUp={(e) => {
          if (start.current === null) return
          const dx = e.clientX - start.current
          start.current = null
          if (Math.abs(dx) > 40) {
            swiped.current = true
            select((index + (dx < 0 ? 1 : -1) + slides.length) % slides.length)
          }
        }}
        onClick={(e) => {
          if (swiped.current && e.detail) {
            e.preventDefault()
            return
          }
          if (url === merchantUrl) merchantAction(e)
        }}
      >
        <div key={title}>
          <h1>
            {t(title)}
            <br />
            <em>{t(accent)}</em>
          </h1>
          <span className="primary">
            {t(action)}
            <ArrowRight size={18} />
          </span>
        </div>
        <img key={image} src={'/' + image + '.svg'} alt="" />
      </Link>
      <div className={s.controls}>
        {slides.map((slide, i) => (
          <button
            key={slide[4]}
            aria-label={t('slide', { number: i + 1 })}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            <span />
          </button>
        ))}
        <button
          aria-label={t(paused ? 'playSlides' : 'pauseSlides')}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </section>
  )
}
