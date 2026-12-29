import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { merchantUrl } from '@/views/directory/constants/directory'
import { useMerchantAction } from '@/views/directory/queries/useMerchantAction'
import s from './HeroSlider.module.scss'

const slides = [
  ['title', 'accent', 'browse', '/products', 'market'],
  ['findShops', 'shopAccent', 'browseShops', '/shops', 'store'],
  ['openShop', 'merchantAccent', 'becomeMerchant', merchantUrl, 'merchant'],
] as const

export function HeroSlider() {
  const { t } = useTranslation()
  const merchantAction = useMerchantAction()
  const [index, select] = useState(0)
  const [focused, focus] = useState(false)
  const start = useRef<number | null>(null)
  const swiped = useRef(false)
  const [, , action, url] = slides[index]
  useEffect(() => {
    if (focused) return
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let timer: number | undefined
    function schedule() {
      window.clearTimeout(timer)
      if (!motion?.matches)
        timer = window.setTimeout(() => select((index + 1) % slides.length), 5000)
    }
    schedule()
    motion?.addEventListener('change', schedule)
    return () => {
      window.clearTimeout(timer)
      motion?.removeEventListener('change', schedule)
    }
  }, [index, focused])
  return (
    <section className={s.hero} aria-label={t('highlights')}>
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
        {slides.map(([title, accent, cta, , image], i) => (
          <div className={s.panel} key={image} data-slide={image} aria-hidden={i !== index}>
            <div className={s.copy}>
              <b>{t(image + 'Edit')}</b>
              <h1>
                {t(title)}
                <br />
                <em>{t(accent)}</em>
              </h1>
              <span className={s.action}>
                {t(cta)}
                <ArrowRight size={18} />
              </span>
            </div>
            <img
              fetchPriority={i === 0 ? 'high' : 'low'}
              src={'/images/campaign/' + image + '.webp'}
              alt=""
            />
          </div>
        ))}
      </Link>
      <div className={s.controls}>
        <span aria-hidden="true">0{index + 1}</span>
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
        <span aria-hidden="true">0{slides.length}</span>
      </div>
    </section>
  )
}
