import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, Globe2, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { languages } from '@/i18n'
import s from './LanguageSwitcher.module.scss'

const flags = { en: 'gb', my: 'mm', th: 'th' } satisfies Record<keyof typeof languages, string>
const options = Object.entries(languages) as [keyof typeof languages, string][]

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const selected = Math.max(
    0,
    options.findIndex(([code]) => code === i18n.resolvedLanguage),
  )
  const [active, setActive] = useState<number | null>(null)
  const open = active !== null

  useEffect(() => {
    if (!open) return
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setActive(null)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function choose(index: number) {
    setActive(null)
    trigger.current?.focus({ preventScroll: true })
    void i18n.changeLanguage(options[index][0])
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        const delta = event.key === 'ArrowDown' ? 1 : -1
        setActive(active === null ? selected : (active + delta + options.length) % options.length)
        break
      }
      case 'Home':
        setActive(0)
        break
      case 'End':
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        if (active === null) setActive(selected)
        else choose(active)
        break
      case 'Escape':
        if (!open) return
        setActive(null)
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div className={s.root} ref={root}>
      <button
        type="button"
        ref={trigger}
        className={s.trigger}
        role="combobox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={t('language')}
        aria-activedescendant={open ? id + '-' + active : undefined}
        onKeyDown={navigate}
        onBlur={() => setActive(null)}
        onClick={() => setActive(open ? null : selected)}
      >
        <Globe2 size={18} />
        <span>{options[selected][1]}</span>
        <ChevronDown size={16} />
      </button>
      <div
        id={id}
        role="listbox"
        aria-label={t('language')}
        className={s.panel}
        hidden={!open}
        onMouseDown={(event) => event.preventDefault()}
      >
        <div aria-hidden="true" className={s.heading}>
          {t('language')}
        </div>
        {options.map(([code, name], index) => (
          <div
            role="option"
            id={id + '-' + index}
            key={code}
            aria-selected={index === selected}
            className={s.option}
            data-active={active === index}
            onPointerMove={(event) => {
              if (event.pointerType === 'mouse') setActive(index)
            }}
            onClick={() => choose(index)}
          >
            <img
              className={s.flag}
              src={`/images/flags/${flags[code]}.svg`}
              alt=""
              width="32"
              height="21"
            />
            <span lang={code}>{name}</span>
            {index === selected && <Check size={18} aria-hidden="true" />}
          </div>
        ))}
      </div>
    </div>
  )
}
