import { readonly, ref } from 'vue'
import { categories, getCategory } from '../data/categories.js'

// 카테고리별 데이터와 진행 중 요청을 공유해 중복 fetch를 방지한다.
const cache = new Map()
const pending = new Map()
const errors = ref({})

function normalizeItems(payload) {
  return Array.isArray(payload?.items) ? payload.items : []
}

async function loadCategory(catId) {
  const category = getCategory(catId)
  if (!category) return []
  if (cache.has(catId)) return cache.get(catId)
  if (pending.has(catId)) return pending.get(catId)

  const request = fetch(category.file, { cache: 'default' })
    .then((response) => {
      if (!response.ok) throw new Error(`데이터 요청 실패 (${response.status})`)
      return response.json()
    })
    .then((payload) => {
      const items = normalizeItems(payload)
      cache.set(catId, items)
      const nextErrors = { ...errors.value }
      delete nextErrors[catId]
      errors.value = nextErrors
      return items
    })
    .catch((error) => {
      console.error(`[useTourData] ${catId} 로드 실패`, error)
      errors.value = { ...errors.value, [catId]: error.message || '데이터를 불러오지 못했습니다.' }
      return []
    })
    .finally(() => pending.delete(catId))

  pending.set(catId, request)
  return request
}

async function getItem(catId, contentid) {
  const items = await loadCategory(catId)
  const targetId = String(contentid)
  return items.find((item) => String(item.contentid) === targetId) || null
}

export function useTourData() {
  return {
    categories,
    loadCategory,
    getItem,
    errors: readonly(errors),
  }
}
