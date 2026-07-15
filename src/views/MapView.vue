<template>
  <div class="map-page">
    <div class="container map-shell">
      <nav class="breadcrumb" aria-label="현재 위치">
        <RouterLink to="/">홈</RouterLink><span>/</span><span>서울 지도</span>
      </nav>

      <header class="page-header">
        <div>
          <p class="eyebrow">SEOUL MAP</p>
          <h1>서울 지역정보 지도</h1>
          <p>카테고리를 선택해 관광지와 문화시설, 축제 정보를 지도에서 확인하세요.</p>
        </div>
        <p class="marker-summary">
          표시 중 <strong>{{ visibleMarkerCount.toLocaleString('ko-KR') }}</strong>개
        </p>
      </header>

      <section class="map-card">
        <div class="filter-panel">
          <div class="filter-panel__head">
            <div>
              <strong>카테고리 필터</strong>
              <p>쇼핑은 데이터가 많아 기본적으로 꺼져 있습니다.</p>
            </div>
            <button type="button" class="filter-reset" @click="resetFilters">기본값</button>
          </div>

          <div class="filters" aria-label="지도 카테고리 필터">
            <button
              v-for="category in categories"
              :key="category.id"
              type="button"
              class="filter-chip"
              :class="{ 'is-active': active.has(category.id), 'is-loading': loadingCats.has(category.id) }"
              :aria-pressed="active.has(category.id)"
              :disabled="loadingCats.has(category.id) || Boolean(mapError)"
              @click="toggle(category.id)"
            >
              <span class="filter-chip__check" aria-hidden="true">{{ active.has(category.id) ? '✓' : '+' }}</span>
              {{ category.shortLabel }}
              <small v-if="loadedCounts[category.id] !== undefined">{{ loadedCounts[category.id].toLocaleString('ko-KR') }}</small>
            </button>
          </div>
        </div>

        <div class="map-wrap">
          <div ref="mapElement" class="map" :class="{ 'is-unavailable': mapError }" aria-label="서울 지역정보 지도" />

          <div v-if="initializing && !mapError" class="map-overlay" role="status">
            <span class="spinner" aria-hidden="true" />
            <strong>서울 지도를 준비하고 있습니다.</strong>
          </div>

          <div v-if="mapError" class="map-overlay map-overlay--error">
            <span class="map-overlay__icon" aria-hidden="true">⌖</span>
            <strong>지도를 표시할 수 없습니다.</strong>
            <p>{{ mapError }}</p>
            <p class="map-overlay__guide"><code>.env</code>의 <code>VITE_KAKAO_MAP_KEY</code>를 확인해주세요.</p>
          </div>
        </div>
      </section>

      <p v-if="focusMessage" class="focus-message" role="status">{{ focusMessage }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useKakaoMap } from '../composables/useKakaoMap.js'
import { useTourData } from '../composables/useTourData.js'
import { categories, getCategory } from '../data/categories.js'

const route = useRoute()
const router = useRouter()
const { mount, addMarkers, filterByCategory, focusMarker, clear, resize } = useKakaoMap()
const { loadCategory } = useTourData()

const DEFAULT_ACTIVE = categories.filter((category) => category.id !== 'shopping').map((category) => category.id)
const requestedCategory = typeof route.query.cat === 'string' && getCategory(route.query.cat) ? route.query.cat : ''
const requestedFocus = typeof route.query.focus === 'string' ? route.query.focus : ''

const active = ref(new Set(requestedCategory ? [requestedCategory] : DEFAULT_ACTIVE))
const loadingCats = ref(new Set())
const loadedCounts = reactive({})
const mapElement = ref(null)
const initializing = ref(true)
const mapError = ref('')
const focusMessage = ref('')
let destroyed = false

const visibleMarkerCount = computed(() =>
  [...active.value].reduce((sum, catId) => sum + (loadedCounts[catId] || 0), 0)
)

function onDetail(catId, contentid) {
  router.push(`/category/${catId}/${contentid}`)
}

function setLoading(catId, value) {
  const next = new Set(loadingCats.value)
  if (value) next.add(catId)
  else next.delete(catId)
  loadingCats.value = next
}

async function ensureMarkers(catId) {
  if (loadedCounts[catId] !== undefined) return
  setLoading(catId, true)
  try {
    const items = await loadCategory(catId)
    if (destroyed) return
    const markers = addMarkers(items, catId, onDetail)
    loadedCounts[catId] = markers.length
  } finally {
    setLoading(catId, false)
  }
}

async function toggle(catId) {
  const next = new Set(active.value)
  if (next.has(catId)) {
    next.delete(catId)
    filterByCategory(catId, false)
  } else {
    next.add(catId)
    await ensureMarkers(catId)
    filterByCategory(catId, true)
  }
  active.value = next
}

async function resetFilters() {
  const next = new Set(DEFAULT_ACTIVE)
  for (const category of categories) {
    if (next.has(category.id)) {
      await ensureMarkers(category.id)
      filterByCategory(category.id, true)
    } else {
      filterByCategory(category.id, false)
    }
  }
  active.value = next
  focusMessage.value = ''
}

async function initializeMap() {
  initializing.value = true
  mapError.value = ''
  try {
    await mount(mapElement.value, { center: { lat: 37.5665, lng: 126.978 }, level: 8 })
    for (const catId of active.value) await ensureMarkers(catId)

    if (requestedCategory && requestedFocus) {
      const focused = focusMarker(requestedCategory, requestedFocus)
      focusMessage.value = focused
        ? '선택한 장소를 지도 중앙에 표시했습니다.'
        : '선택한 장소의 지도 위치를 찾지 못했습니다.'
    }
  } catch (error) {
    mapError.value = error.message || '지도 초기화 중 오류가 발생했습니다.'
  } finally {
    initializing.value = false
  }
}

function handleResize() {
  resize()
}

onMounted(() => {
  initializeMap()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  destroyed = true
  clear()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.map-page {
  min-height: 72vh;
  background: linear-gradient(180deg, var(--color-surface), #fff 340px);
}

.map-shell {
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

.breadcrumb a:hover { color: var(--color-primary); }

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.page-header h1 {
  margin: 8px 0;
  font-size: var(--fs-h1);
}

.page-header p:last-child { color: var(--color-muted); }

.marker-summary {
  flex: 0 0 auto;
  padding: 10px 15px;
  border-radius: 999px;
  background: var(--color-primary-tint);
  color: var(--color-primary-ink) !important;
  font-size: var(--fs-sm);
}

.map-card {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: #fff;
  box-shadow: var(--shadow-sm);
}

.filter-panel {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.filter-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: 12px;
}

.filter-panel__head strong { font-size: var(--fs-sm); }
.filter-panel__head p { margin-top: 2px; color: var(--color-muted); font-size: var(--fs-xs); }

.filter-reset {
  flex: 0 0 auto;
  border: 0;
  background: transparent;
  color: var(--color-primary);
  font-size: var(--fs-xs);
  font-weight: 800;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: #fff;
  color: var(--color-muted);
  font-size: var(--fs-xs);
  font-weight: 700;
}

.filter-chip:hover:not(:disabled),
.filter-chip.is-active {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.filter-chip.is-active { background: var(--color-primary-tint); }
.filter-chip:disabled { cursor: wait; opacity: 0.55; }
.filter-chip small { color: inherit; opacity: 0.72; }

.filter-chip__check {
  display: grid;
  width: 17px;
  height: 17px;
  place-items: center;
  border-radius: 50%;
  background: var(--color-surface);
  font-size: 10px;
}

.filter-chip.is-active .filter-chip__check {
  background: var(--color-primary);
  color: #fff;
}

.map-wrap { position: relative; }

.map {
  width: 100%;
  height: min(66vh, 650px);
  min-height: 480px;
  background: #eae7e1;
}

.map.is-unavailable {
  background:
    linear-gradient(rgba(255, 255, 255, 0.65), rgba(255, 255, 255, 0.65)),
    repeating-linear-gradient(45deg, #eee8df, #eee8df 12px, #f8f4ef 12px, #f8f4ef 24px);
}

.map-overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  background: rgba(250, 247, 242, 0.84);
  color: var(--color-text);
  text-align: center;
  backdrop-filter: blur(2px);
}

.map-overlay--error { padding: var(--space-4); }
.map-overlay--error p { max-width: 520px; color: var(--color-muted); }
.map-overlay__icon { color: var(--color-primary); font-size: 2.4rem; }
.map-overlay__guide { font-size: var(--fs-xs); }

.spinner {
  width: 30px;
  height: 30px;
  border: 3px solid var(--color-primary-tint);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.focus-message {
  margin-top: 12px;
  color: var(--color-primary-ink);
  font-size: var(--fs-xs);
  text-align: right;
}

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 720px) {
  .page-header { align-items: flex-start; flex-direction: column; }
  .map { height: 62vh; min-height: 430px; }
  .marker-summary { align-self: flex-start; }
}

@media (max-width: 480px) {
  .filter-panel { padding: var(--space-3); }
  .map { min-height: 400px; }
}
</style>
