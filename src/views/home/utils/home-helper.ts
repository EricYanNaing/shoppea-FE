import type { Category } from '../types'
export function findCategory(categories: Category[], slug: string) {
  return categories.find((category) => category.slug === slug)
}
