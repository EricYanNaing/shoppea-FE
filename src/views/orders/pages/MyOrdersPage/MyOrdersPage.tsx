import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, PackageOpen, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { MobileMenu } from '@/views/home/components/mobile-menu'
import { mock } from '@/configs/environment'
import { OrderCard, Retry } from '../../components/order-card'
import { useOrders } from '../../queries/useOrders'
import s from './MyOrdersPage.module.scss'

export function MyOrdersPage() {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const orders = useOrders(page)
  const pages = orders.data?.meta.totalPages ?? 0
  function move(next: number) {
    setPage(next)
    document.documentElement.scrollTop = 0
  }
  return (
    <div data-account className={s.page}>
      <Link className="back" to="/profile">
        <ArrowLeft size={17} />
        {t('myProfile')}
      </Link>
      <div className={s.top}>
        <h1>{t('myOrders')}</h1>
        <button
          className="secondary"
          disabled={orders.isFetching}
          onClick={() => void orders.refetch()}
          aria-label={t('refreshOrders')}
        >
          <RefreshCw size={17} />
        </button>
      </div>
      {orders.isPending ? (
        <progress aria-label={t('loading')} />
      ) : orders.isError ? (
        <Retry retry={orders.refetch} />
      ) : !orders.data.data.length ? (
        <div className={s.empty}>
          <PackageOpen size={40} />
          <h2>{t('noOrders')}</h2>
          <Link className="primary" to="/products">
            {t('browse')}
          </Link>
        </div>
      ) : (
        <>
          <p>{t(mock ? 'demoDone' : 'qrHelp')}</p>
          {orders.data.data.map((order) => (
            <OrderCard key={order.id} summary={order} />
          ))}
          {pages > 1 && (
            <div className={s.top}>
              <button className="secondary" disabled={page === 1} onClick={() => move(page - 1)}>
                {t('previous')}
              </button>
              {page} / {pages}
              <button
                className="secondary"
                disabled={page === pages}
                onClick={() => move(page + 1)}
              >
                {t('next')}
              </button>
            </div>
          )}
        </>
      )}
      <MobileMenu />
    </div>
  )
}
