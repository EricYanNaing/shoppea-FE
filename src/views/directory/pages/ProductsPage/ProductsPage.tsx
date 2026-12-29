import { useTranslation } from 'react-i18next'
import { ProductCard } from '@/components/product-card'
import { useCatalogProducts } from '@/views/home/queries/useHome'
import { MobileMenu } from '@/views/home/components/mobile-menu'
import { useDirectory, useProductShops } from '../../queries/useDirectory'
import { DirectoryHeader } from '../../components/directory-header'
import { DirectoryStatus } from '../../components/directory-status'
import s from '../../Directory.module.scss'
import styles from './ProductsPage.module.scss'

export function ProductsPage() {
  const { t } = useTranslation()
  const { filters, filtered, clear, disabled } = useDirectory()
  const query = useCatalogProducts(filters)
  const shops = useProductShops()
  const products = query.data?.pages.flatMap((p) => p.data) ?? []
  const total = query.data?.pages[0].meta.total
  return (
    <>
      <DirectoryHeader kind="products" total={total} />
      <section className={s.section}>
        <div className={s.heading}>
          <h2>{t(filtered ? 'results' : 'products')}</h2>
          {filtered && !!products.length && <button onClick={clear}>{t('reset')}</button>}
          {total !== undefined && (
            <span>{t('showingItems', { shown: products.length, count: total })}</span>
          )}
        </div>
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              shop={shops.data?.get(product.storeId)}

              disabled={disabled}
            />
          ))}
        </div>
        <DirectoryStatus query={query} count={products.length} filtered={filtered} clear={clear} />
      </section>
      <MobileMenu />
    </>
  )
}
