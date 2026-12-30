import { useLayoutEffect, useState } from 'react'
import { NavLink, Link, Navigate, useOutletContext, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowUpRight, BookOpen, ChevronDown } from 'lucide-react'
import type { User } from '@/views/login/types'
import { languages } from '@/i18n'
import { business, policyIds, policyVersion } from '../../constants/policies'
import { isPolicy, languageOf, policyPath } from '../../utils/policy-helper'
import { usePolicyHistory } from '../../queries/usePolicies'
import type { Documents, Language } from '../../types'
import en from '../../documents/v1/en.json'
import th from '../../documents/v1/th.json'
import my from '../../documents/v1/my.json'
import s from './PolicyPage.module.scss'

const translations: Record<Language, Documents> = { en, my, th }

function History() {
  const user = useOutletContext<User>()
  const { t, i18n } = useTranslation()
  const [page, setPage] = useState(1)
  const history = usePolicyHistory(user.id, page)
  if (history.isPending) return <progress aria-label={t('loading')} />
  if (history.isError)
    return (
      <button className="secondary" onClick={() => void history.refetch()}>
        {t('retry')}
      </button>
    )
  return (
    <>
      {!history.data.data.length && <p>{t('legal.empty')}</p>}
      {history.data.data.map((row) => (
        <section key={row.id}>
          <h2>{t('legal.' + row.context)}</h2>
          <p>
            {new Date(row.acceptedAt).toLocaleString(i18n.language)} · {languages[row.language]} · v
            {row.version}
          </p>
          {row.documents.map((doc) => (
            <div key={doc}>
              {row.version === policyVersion ? (
                <Link
                  to={policyPath(doc) + '?lang=' + row.language}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('legal.' + doc)} <ArrowUpRight size={15} />
                </Link>
              ) : (
                t('legal.' + doc)
              )}
            </div>
          ))}
          {row.checkoutId && (
            <Link
              className="secondary"
              to={'/orders/confirmation/' + encodeURIComponent(row.checkoutId)}
            >
              {t('openOrder')}
            </Link>
          )}
        </section>
      ))}
      {page > 1 && (
        <button className="secondary" onClick={() => setPage(page - 1)}>
          {t('previous')}
        </button>
      )}
      {page < history.data.meta.totalPages && (
        <button className="secondary" onClick={() => setPage(page + 1)}>
          {t('next')}
        </button>
      )}
    </>
  )
}

export function PolicyPage({ history = false }: { history?: boolean }) {
  const { document = 'terms' } = useParams()
  const { t, i18n } = useTranslation()
  const title = t('legal.' + (history ? 'history' : document))
  const email = document === 'privacy' ? business.privacy : business.support
  useLayoutEffect(() => {
    const previous = window.document.title
    window.document.title = title + ' · Shoppea'
    window.document.documentElement.scrollTop = 0
    window.document
      .querySelector('aside nav [aria-current]')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    return () => {
      window.document.title = previous
    }
  }, [title])
  if (!isPolicy(document)) return <Navigate replace to="/policies/terms" />
  return (
    <div className={s.page}>
      <Link className="back" to={history ? '/profile' : '/'}>
        <ArrowLeft size={16} />
        {t(history ? 'myProfile' : 'home')}
      </Link>
      <div className={s.layout}>
        <aside>
          <h2>
            <BookOpen size={18} />
            {t('legal.title')}
          </h2>
          <nav aria-label={t('legal.title')}>
            {policyIds.map((key) => (
              <NavLink key={key} to={policyPath(key)}>
                {t('legal.' + key)}
              </NavLink>
            ))}
          </nav>
        </aside>
        <article>
          {!history && <div className={s.edition}>Shoppea · v{policyVersion}</div>}
          <h1>{title}</h1>
          {history ? (
            <History />
          ) : (
            <>
              {translations[languageOf(i18n.language)][document].map(
                ([heading, ...paragraphs], i) => (
                  <details key={heading} open={i === 0}>
                    <summary>
                      {heading}
                      <ChevronDown size={18} />
                    </summary>
                    {paragraphs.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </details>
                ),
              )}
              <div className={s.help}>
                <strong>
                  {business.name} · {business.country}
                </strong>
                {business.address && <p>{business.address}</p>}
                {email && (
                  <a href={'mailto:' + email}>
                    {email} <ArrowUpRight size={15} />
                  </a>
                )}
                {document === 'cookies' && <p>{t('legal.preferences')}</p>}
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  )
}
