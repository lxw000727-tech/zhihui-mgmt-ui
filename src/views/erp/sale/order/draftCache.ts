import { getCurrentUserId } from '@/utils/auth'

export interface DraftCacheItem {
  id: number
  createdAt: string
}

const cacheKey = () => `AI_SALE_ORDER_DRAFT_CACHE_${getCurrentUserId() || 0}`

export const readDraftCache = (): DraftCacheItem[] => {
  try {
    const raw = localStorage.getItem(cacheKey())
    const list = raw ? (JSON.parse(raw) as DraftCacheItem[]) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export const rememberDraft = (id: number) => {
  const list = readDraftCache().filter((item) => item.id !== id)
  list.unshift({ id, createdAt: new Date().toISOString() })
  localStorage.setItem(cacheKey(), JSON.stringify(list.slice(0, 100)))
}

export const forgetDraft = (id: number) => {
  localStorage.setItem(
    cacheKey(),
    JSON.stringify(readDraftCache().filter((item) => item.id !== id))
  )
}
