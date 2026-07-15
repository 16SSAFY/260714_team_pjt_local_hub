<template>
  <div class="detail-page">
    <div class="container detail-shell">
      <nav class="breadcrumb" aria-label="현재 위치">
        <RouterLink to="/">홈</RouterLink><span>/</span>
        <RouterLink v-if="category" :to="`/category/${catId}`">{{ category.label }}</RouterLink>
        <span>/</span><span>{{ item?.title || '상세 정보' }}</span>
      </nav>

      <section v-if="loading" class="state-card">
        <span class="loading-dot" aria-hidden="true" />
        <strong>지역 정보를 불러오는 중입니다.</strong>
      </section>

      <section v-else-if="!category || !item" class="state-card">
        <strong>해당 장소를 찾을 수 없습니다.</strong>
        <p>삭제되었거나 올바르지 않은 주소입니다.</p>
        <RouterLink :to="category ? `/category/${catId}` : '/'" class="text-link">
          {{ category ? `${category.label} 목록으로` : '홈으로' }}
        </RouterLink>
      </section>

      <article v-else class="detail-card">
        <div class="detail-card__image-wrap">
          <img
            v-if="item.firstimage && !imageFailed"
            :src="item.firstimage"
            :alt="`${item.title} 대표 이미지`"
            @error="imageFailed = true"
          />
          <div v-else class="detail-card__placeholder" aria-hidden="true">
            <span>LOCALHUB</span>
            <strong>SEOUL</strong>
          </div>
        </div>

        <div class="detail-card__content">
          <span class="category-badge">{{ category.label }}</span>
          <h1>{{ item.title }}</h1>
          <dl class="info-list">
            <div>
              <dt>주소</dt>
              <dd>{{ fullAddress || '주소 미제공' }}</dd>
            </div>
            <div v-if="item.tel">
              <dt>전화</dt>
              <dd><a :href="`tel:${item.tel}`">{{ item.tel }}</a></dd>
            </div>
            <div v-if="hasCoordinates">
              <dt>좌표</dt>
              <dd>위도 {{ latitude }}, 경도 {{ longitude }}</dd>
            </div>
          </dl>

          <div class="detail-actions">
            <BaseButton :disabled="!hasCoordinates" @click="goMap">서울 지도에서 보기</BaseButton>
            <BaseButton variant="ghost" @click="goList">목록으로</BaseButton>
          </div>
        </div>
      </article>

      <section v-if="item" class="source-note">
        <strong>데이터 안내</strong>
        <p>한국관광공사 TourAPI 4.0 제공 정보를 원문 기준으로 표시합니다.</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTourData } from '../composables/useTourData.js'
import { getCategory } from '../data/categories.js'
import BaseButton from '../components/common/BaseButton.vue'

const props = defineProps({
  catId: { type: String, required: true },
  id: { type: String, required: true },
})

const router = useRouter()
const { getItem } = useTourData()
const category = computed(() => getCategory(props.catId))
const item = ref(null)
const loading = ref(false)
const imageFailed = ref(false)
let requestSequence = 0

const fullAddress = computed(() => [item.value?.addr1, item.value?.addr2].filter(Boolean).join(' '))
const latitude = computed(() => Number.parseFloat(item.value?.mapy))
const longitude = computed(() => Number.parseFloat(item.value?.mapx))
const hasCoordinates = computed(() => Number.isFinite(latitude.value) && Number.isFinite(longitude.value))

async function loadItem() {
  const sequence = ++requestSequence
  item.value = null
  imageFailed.value = false
  if (!category.value) return

  loading.value = true
  try {
    const result = await getItem(props.catId, props.id)
    if (sequence === requestSequence) item.value = result
  } finally {
    if (sequence === requestSequence) loading.value = false
  }
}

function goMap() {
  if (!item.value || !hasCoordinates.value) return
  router.push({ path: '/map', query: { focus: item.value.contentid, cat: props.catId } })
}

function goList() {
  router.push(`/category/${props.catId}`)
}

watch(
  () => [props.catId, props.id],
  () => loadItem(),
  { immediate: true }
)
</script>

<style scoped>
.detail-page {
  min-height: 70vh;
  background: linear-gradient(180deg, var(--color-surface), #fff 360px);
}

.detail-shell {
  padding-top: var(--space-4);
  padding-bottom: var(--space-6);
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  overflow: hidden;
  margin-bottom: var(--space-4);
  color: var(--color-muted);
  font-size: var(--fs-xs);
  white-space: nowrap;
}

.breadcrumb span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
}

.breadcrumb a:hover { color: var(--color-primary); }

.detail-card {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: #fff;
  box-shadow: var(--shadow-sm);
}

.detail-card__image-wrap {
  min-height: 480px;
  background: var(--color-surface);
}

.detail-card__image-wrap img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.detail-card__placeholder {
  width: 100%;
  height: 100%;
  min-height: 480px;
  display: grid;
  place-content: center;
  gap: 2px;
  background:
    radial-gradient(circle at 25% 20%, rgba(232, 184, 75, 0.45), transparent 25%),
    linear-gradient(145deg, var(--color-primary-tint), #f5eadf);
  color: var(--color-primary-ink);
  text-align: center;
  letter-spacing: 0.18em;
}

.detail-card__placeholder span { font-size: var(--fs-xs); }
.detail-card__placeholder strong { font-size: 1.8rem; }

.detail-card__content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: clamp(32px, 5vw, 64px);
}

.category-badge {
  align-self: flex-start;
  padding: 5px 11px;
  border-radius: 999px;
  background: var(--color-primary-tint);
  color: var(--color-primary-ink);
  font-size: var(--fs-xs);
  font-weight: 800;
}

.detail-card h1 {
  margin: 16px 0 28px;
  font-size: var(--fs-h1);
  line-height: 1.25;
}

.info-list {
  display: grid;
  gap: 18px;
  margin: 0;
}

.info-list div {
  display: grid;
  grid-template-columns: 58px 1fr;
  gap: 16px;
}

.info-list dt {
  color: var(--color-muted);
  font-size: var(--fs-sm);
  font-weight: 700;
}

.info-list dd {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: var(--fs-sm);
}

.info-list a { color: var(--color-primary); text-decoration: underline; }

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 34px;
}

.source-note {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-top: var(--space-3);
  padding: 14px 18px;
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-muted);
  font-size: var(--fs-xs);
}

.source-note strong { color: var(--color-text); }

.state-card {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 100px var(--space-4);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: #fff;
  color: var(--color-muted);
  text-align: center;
}

.state-card strong { color: var(--color-text); }
.text-link { color: var(--color-primary); font-weight: 800; text-decoration: underline; }

.loading-dot {
  width: 28px;
  height: 28px;
  border: 3px solid var(--color-primary-tint);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 820px) {
  .detail-card { grid-template-columns: 1fr; }
  .detail-card__image-wrap,
  .detail-card__placeholder { min-height: 300px; }
  .detail-card__image-wrap { aspect-ratio: 16 / 10; }
  .detail-card__content { padding: 32px 24px; }
}

@media (max-width: 520px) {
  .detail-actions { flex-direction: column; }
  .detail-actions :deep(button) { width: 100%; justify-content: center; }
  .source-note { align-items: flex-start; flex-direction: column; gap: 4px; }
}
</style>
