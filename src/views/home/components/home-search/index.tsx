import { Search, X } from 'lucide-react'
import { useState, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import s from './HomeSearch.module.scss'

export function HomeSearch() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const [draft, setDraft] = useState({ query, value: query })
  const value = draft.query === query ? draft.value : query
  if (draft.query !== query) setDraft({ query, value: query })
  const input = useRef<HTMLInputElement>(null)
  function search(term: string) {
    const query = new URLSearchParams(params)
    query.delete('shop')
    if (term) query.set('q', term)
    else query.delete('q')
    setParams(query)
  }
  return (
    <form
      role="search"
      className={s.search}
      onSubmit={(event) => {
        event.preventDefault()
        search(value.trim())
        input.current?.blur()
      }}
    >
      <input
        ref={input}
        aria-label={t('search')}
        placeholder={t('search')}
        value={value}
        maxLength={191}
        enterKeyHint="search"
        onChange={(e) => {
          setDraft({ query, value: e.target.value })
          if (!e.target.value && params.has('q')) search('')
        }}
      />
      {value && (
        <button
          type="button"
          aria-label={t('clear')}
          onClick={() => {
            setDraft({ query, value: '' })
            if (params.has('q')) search('')
            input.current?.focus()
          }}
        >
          <X size={17} />
        </button>
      )}
      <button type="submit" aria-label={t('submitSearch')}>
        <Search size={20} />
      </button>
    </form>
  )
}
