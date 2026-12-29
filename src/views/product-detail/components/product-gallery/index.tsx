import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Images, ZoomIn, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSliderDrag } from '@/components/slider/useSliderDrag'
import type { Product, ProductVariant } from '../../types'
import s from './ProductGallery.module.scss'

export function ProductGallery({
  product,
  variant,
}: {
  product: Product
  variant?: ProductVariant
}) {
  const { t } = useTranslation()
  const urls = [
    ...new Set(
      [variant?.imageUrl, product.mainImageUrl, ...product.galleryImageUrls].filter(
        (url): url is string => !!url,
      ),
    ),
  ]
  const [index, setIndex] = useState(0)
  const rail = useRef<HTMLDivElement>(null)
  const zoom = useRef<HTMLDialogElement>(null)
  const drag = useSliderDrag()
  const label = (i: number) => t('imageNumber', { number: i + 1, total: urls.length })
  function show(i: number) {
    const track = rail.current!
    track.scrollTo?.({ left: i * track.clientWidth })
    setIndex(i)
  }
  function fallback(event: React.SyntheticEvent<HTMLImageElement>) {
    if (event.currentTarget.getAttribute('src') !== '/market.svg')
      event.currentTarget.src = '/market.svg'
  }
  return (
    <div className={s.gallery}>
      <div className={s.thumbs}>
        {urls.map((url, i) => (
          <button
            key={url}
            aria-label={label(i)}
            aria-pressed={i === index}
            onClick={() => show(i)}
          >
            <img loading="lazy" alt="" src={url} onError={fallback} />
          </button>
        ))}
      </div>
      <div className={s.stage}>
        <div
          className={s.rail}
          ref={rail}
          {...drag}
          onDragStart={(e) => e.preventDefault()}
          onScroll={(e) => {
            const el = e.currentTarget
            if (el.clientWidth)
              setIndex(
                Math.max(0, Math.min(urls.length - 1, Math.round(el.scrollLeft / el.clientWidth))),
              )
          }}
        >
          {urls.map((url, i) => (
            <img
              loading={i === 0 ? 'eager' : 'lazy'}
              key={url}
              src={url}
              alt={product.name + ' · ' + label(i)}
              onError={fallback}
            />
          ))}
        </div>
        <button className={s.zoom} aria-label={t('zoom')} onClick={() => zoom.current?.showModal()}>
          <ZoomIn size={20} />
        </button>
        {urls.length > 1 && (
          <>
            {index > 0 && (
              <button className={s.prev} aria-label={t('previous')} onClick={() => show(index - 1)}>
                <ChevronLeft />
              </button>
            )}
            {index < urls.length - 1 && (
              <button className={s.next} aria-label={t('next')} onClick={() => show(index + 1)}>
                <ChevronRight />
              </button>
            )}
            <div className={s.dots} aria-hidden="true">
              {urls.map((url, i) => (
                <i key={url} data-current={i === index} />
              ))}
            </div>
            <span className={s.counter}>
              <Images size={14} />
              {index + 1} / {urls.length}
            </span>
          </>
        )}
      </div>
      <dialog
        ref={zoom}
        className={s.dialog}
        aria-label={t('zoom')}
        onClick={(e) => {
          if (e.target === zoom.current) zoom.current.close()
        }}
      >
        <button className={s.zoom} aria-label={t('close')} onClick={() => zoom.current?.close()}>
          <X />
        </button>
        <img src={urls[index]} alt={product.name} onError={fallback} />
      </dialog>
    </div>
  )
}
