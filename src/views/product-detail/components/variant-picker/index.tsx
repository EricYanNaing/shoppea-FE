import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ProductVariant } from '../../types'
import { colors } from '../../constants/product-detail'
import s from './VariantPicker.module.scss'

export function VariantPicker({
  variants,
  selected,
  onSelect,
}: {
  variants: ProductVariant[]
  selected: ProductVariant
  onSelect: (variant: ProductVariant) => void
}) {
  const { t } = useTranslation()
  const active = variants.filter((v) => v.isActive)
  const keys = Object.keys(selected.options)
  const uniform =
    keys.length > 0 &&
    active.every(
      (v) => Object.keys(v.options).length === keys.length && keys.every((key) => v.options[key]),
    )
  // Keep irregular option sets selectable by using the server's variant labels.
  const groups = uniform ? keys : ['']
  return (
    <>
      {groups.map((key) => {
        const value = (v: ProductVariant) => (key ? v.options[key]! : v.label)
        const options = [...new Set(active.map(value))]
        const swatches =
          /^(colou?r)$/i.test(key) && options.every((option) => colors[option.toLowerCase()])
        return (
          <div role="group" aria-label={key || t('variant')} className={s.group} key={key}>
            <div>
              {key || t('variant')}: <strong>{value(selected)}</strong>
            </div>
            <div className={s.row}>
              {options.map((option) => {
                const candidates = active.filter((v) => value(v) === option)
                const matches = candidates.filter((v) =>
                  keys.every((k) => k === key || v.options[k] === selected.options[k]),
                )
                const candidate =
                  matches.find((v) => v.availableQuantity) ||
                  matches[0] ||
                  candidates.find((v) => v.availableQuantity) ||
                  candidates[0]
                const chosen = value(selected) === option
                return (
                  <button
                    key={option}
                    aria-pressed={chosen}
                    aria-label={option}
                    title={option}
                    className={swatches ? s.swatch : s.choice}
                    onClick={() => onSelect(candidate)}
                  >
                    {swatches ? (
                      <span style={{ backgroundColor: colors[option.toLowerCase()] }}>
                        {chosen && <Check size={17} />}
                      </span>
                    ) : (
                      option
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </>
  )
}
