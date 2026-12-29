import type { DirectoryFilters } from '../types'
export function readFilters(params: URLSearchParams): DirectoryFilters {
  return {
    keyword: params.get('keyword')?.trim() || undefined,
    category: params.get('category') || undefined,
  }
}
