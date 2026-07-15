<template>
  <div class="category-page">
    <div class="container category-shell">
      <nav class="breadcrumb" aria-label="현재 위치">
        <RouterLink to="/">홈</RouterLink><span>/</span><span>{{ current?.label || '카테고리' }}</span>
      </nav>

      <header v-if="current" class="page-header">
        <div>
          <p class="eyebrow">SEOUL LOCAL GUIDE</p>
          <h1>{{ current.label }}</h1>
          <p>{{ current.description }}</p>
        </div>
        <RouterLink :to="{ path: '/map', query: { cat: current.id } }" class="map-link">
          서울 지도에서 보기
          <span aria-hidden="true">→</span>
        </RouterLink>
      </header>

      <div class="category-tabs" aria-label="지역 정보 카테고리">
        <RouterLink
          v-for="category in categories"
          :key="category.id"
          :to="`/category/${category.id}`"
          class="category-tab"
          :class="{ 'is-active': category.id === catId }"
        >
          {{ category.shortLabel }}
        </RouterLink>
      </div>

      <section v-if="!current" class="state-card">
        <strong>카테고리를 찾을 수 없습니다.</strong>
        <p>주소를 확인하거나 다른 카테고리를 선택해주세요.</p>
        <RouterLink to="/" class="state-link">홈으로 돌아가기</RouterLink>
      </section>

      <template v-else>
        <div class="toolbar">
          <SearchBar v-model="query" placeholder="장소명 또는 주소를 검색하세요" @submit="resetPage" />
          <p class="result-count">
            <strong>{{ filtered.length.toLocaleString('ko-KR') }}</strong>개의 장소
          </p>
        </div>

        <div v-if="loading" class="card-grid" aria-label="데이터를 불러오는 중">
          <div v-for="index in pageSize" :key="index" class="skeleton-card" aria-hidden="true">
            <div class="skeleton-card__image" />
            <div class="skeleton-card__line skeleton-card__line--title" />
            <div class="skeleton-card__line" />
          </div>
        </div>

        <section v-else-if="errorMessage" class="state-card state-card--error">
          <strong>지역 정보를 불러오지 못했습니다.</strong>
          <p>{{ errorMessage }}</p>
          <button type="button" class="state-link" @click="loadItems">다시 불러오기</button>
        </section>

        <template v-else-if="paged.length">
          <div class="card-grid">
            <PoiCard
              v-for="item in paged"
              :key="item.contentid"
              :item="item"
              @click="router.push(`/category/${catId}/${item.contentid}`)"
            />
          </div>

          <Pagination
            :page="page"
            :page-size="pageSize"
            :total="filtered.length"
            @change="changePage"
          />
        </template>

        <section v-else class="state-card">
          <strong>검색 결과가 없습니다.</strong>
          <p>검색어를 줄이거나 다른 카테고리에서 찾아보세요.</p>
          <button type="button" class="state-link" @click="clearSearch">검색 초기화</button>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTourData } from '../composables/useTourData.js'
import { getCategory } from '../data/categories.js'
import PoiCard from '../components/common/PoiCard.vue'
import SearchBar from '../components/common/SearchBar.vue'
import Pagination from '../components/common/Pagination.vue'

const props = defineProps({
  catId: { type: String, required: true },
})

const route = useRoute()
const router = useRouter()
const { categories, loadCategory, errors } = useTourData()

const current = computed(() => getCategory(props.catId))
const items = ref([])
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const page = ref(1)
const pageSize = 12
const loading = ref(false)
const localError = ref('')
let requestSequence = 0

const normalizedQuery = computed(() => query.value.trim().toLocaleLowerCase('ko-KR'))
const filtered = computed(() => {
  if (!normalizedQuery.value) return items.value
  return items.value.filter((item) => {
    const title = String(item.title || '').toLocaleLowerCase('ko-KR')
    const address = `${item.addr1 || ''} ${item.addr2 || ''}`.toLocaleLowerCase('ko-KR')
    return title.includes(normalizedQuery.value) || address.includes(normalizedQuery.value)
  })
})
const paged = computed(() => {
  const start = (page.value - 1) * pageSize
  return filtered.value.slice(start, start + pageSize)
})
const errorMessage = computed(() => localError.value || errors.value[props.catId] || '')

async function loadItems() {
  const sequence = ++requestSequence
  page.value = 1
  items.value = []
  localError.value = ''
  if (!current.value) return

  loading.value = true
  try {
    const result = await loadCategory(props.catId)
    if (sequence === requestSequence) items.value = result
  } catch (error) {
    if (sequence === requestSequence) localError.value = error.message || '데이터를 불러오지 못했습니다.'
  } finally {
    if (sequence === requestSequence) loading.value = false
  }
}

function resetPage() {
  page.value = 1
}

function clearSearch() {
  query.value = ''
  page.value = 1
}

function changePage(nextPage) {
  page.value = nextPage
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(
  () => props.catId,
  () => loadItems(),
  { immediate: true }
)

watch(query, () => {
  page.value = 1
})

watch(
  () => route.query.q,
  (value) => {
    if (typeof value === 'string' && value !== query.value) query.value = value
  }
)
</script>

<style scoped>
.category-page {
  min-height: 70vh;
  background: linear-gradient(180deg, var(--color-surface) 0, #fff 300px);
}

.category-shell {
  padding-top: var(--space-4);
  padding-bottom: var(--space-6);
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: var(--space-4);
  color: var(--color-muted);
  font-size: var(--fs-xs);
}

.breadcrumb a:hover {
  color: var(--color-primary);
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.page-header h1 {
  margin: 8px 0 8px;
  font-size: var(--fs-h1);
  line-height: 1.2;
}

.page-header p:last-child {
  color: var(--color-muted);
}

.map-link {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid var(--color-primary);
  border-radius: 999px;
  color: var(--color-primary);
  font-size: var(--fs-sm);
  font-weight: 800;
}

.map-link:hover {
  background: var(--color-primary);
  color: #fff;
}

.category-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin: 0 calc(var(--space-4) * -1) var(--space-4);
  padding: 0 var(--space-4) 8px;
  scrollbar-width: thin;
}

.category-tab {
  flex: 0 0 auto;
  padding: 8px 15px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: #fff;
  color: var(--color-muted);
  font-size: var(--fs-sm);
  font-weight: 700;
}

.category-tab:hover,
.category-tab.is-active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: #fff;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.toolbar :deep(.search) {
  width: min(100%, 440px);
  max-width: none;
}

.result-count {
  flex: 0 0 auto;
  color: var(--color-muted);
  font-size: var(--fs-sm);
}

.result-count strong {
  color: var(--color-primary);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-3);
}

.state-card {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 72px var(--space-4);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.8);
  color: var(--color-muted);
  text-align: center;
}

.state-card strong {
  color: var(--color-text);
  font-size: 1.05rem;
}

.state-card--error {
  border-color: rgba(214, 69, 69, 0.35);
}

.state-link {
  margin-top: 8px;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.skeleton-card {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
}

.skeleton-card__image,
.skeleton-card__line {
  background: linear-gradient(90deg, #eee8df 25%, #f8f4ef 50%, #eee8df 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

.skeleton-card__image {
  aspect-ratio: 4 / 3;
}

.skeleton-card__line {
  width: 75%;
  height: 12px;
  margin: 10px 16px 16px;
  border-radius: 999px;
}

.skeleton-card__line--title {
  width: 55%;
  height: 16px;
  margin-top: 18px;
  margin-bottom: 0;
}

@keyframes shimmer {
  to { background-position: -200% 0; }
}

@media (max-width: 980px) {
  .card-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 720px) {
  .page-header { align-items: flex-start; flex-direction: column; }
  .toolbar { align-items: stretch; flex-direction: column; }
  .result-count { align-self: flex-end; }
  .card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 460px) {
  .card-grid { grid-template-columns: 1fr; }
}
</style>
