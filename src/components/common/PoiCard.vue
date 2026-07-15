<template>
  <button class="poi-card" type="button" @click="$emit('click')">
    <div class="poi-card__image-wrap">
      <img
        v-if="item.firstimage"
        class="poi-card__image"
        :src="item.firstimage"
        :alt="`${item.title} 대표 이미지`"
        loading="lazy"
        @error="imageFailed = true"
        v-show="!imageFailed"
      />
      <div v-if="!item.firstimage || imageFailed" class="poi-card__placeholder" aria-hidden="true">
        <span>LOCAL</span>
        <strong>SEOUL</strong>
      </div>
      <span v-if="categoryLabel" class="poi-card__badge">{{ categoryLabel }}</span>
    </div>

    <div class="poi-card__body">
      <h3 class="poi-card__title">{{ item.title }}</h3>
      <p class="poi-card__address">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
        <span>{{ item.addr1 || '주소 미제공' }}</span>
      </p>
      <span class="poi-card__more">자세히 보기 →</span>
    </div>
  </button>
</template>

<script setup>
import { computed, ref } from 'vue'
import { categories } from '../../data/categories.js'

const props = defineProps({
  item: { type: Object, required: true },
})
defineEmits(['click'])

const imageFailed = ref(false)
const categoryLabel = computed(
  () => categories.find((category) => category.contentTypeId === String(props.item.contenttypeid))?.shortLabel || ''
)
</script>

<style scoped>
.poi-card {
  display: flex;
  width: 100%;
  height: 100%;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
  color: inherit;
  text-align: left;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.poi-card:hover {
  transform: translateY(-4px);
  border-color: rgba(200, 30, 58, 0.35);
  box-shadow: var(--shadow);
}

.poi-card__image-wrap {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--color-surface);
}

.poi-card__image {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.poi-card:hover .poi-card__image {
  transform: scale(1.035);
}

.poi-card__placeholder {
  width: 100%;
  height: 100%;
  display: grid;
  place-content: center;
  gap: 2px;
  background:
    radial-gradient(circle at 75% 25%, rgba(232, 184, 75, 0.42), transparent 25%),
    linear-gradient(145deg, var(--color-primary-tint), #f6efe6);
  color: var(--color-primary-ink);
  text-align: center;
  letter-spacing: 0.13em;
}

.poi-card__placeholder span {
  font-size: var(--fs-xs);
}

.poi-card__placeholder strong {
  font-size: 1.2rem;
}

.poi-card__badge {
  position: absolute;
  left: 12px;
  bottom: 12px;
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(27, 36, 57, 0.88);
  color: #fff;
  font-size: var(--fs-xs);
  font-weight: 700;
  backdrop-filter: blur(4px);
}

.poi-card__body {
  flex: 1;
  padding: var(--space-3);
}

.poi-card__title {
  margin: 0 0 8px;
  overflow: hidden;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.poi-card__address {
  display: flex;
  min-height: 42px;
  align-items: flex-start;
  gap: 6px;
  color: var(--color-muted);
  font-size: var(--fs-xs);
  line-height: 1.55;
}

.poi-card__address svg {
  margin-top: 2px;
  flex: 0 0 auto;
}

.poi-card__address span {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.poi-card__more {
  display: inline-block;
  margin-top: 12px;
  color: var(--color-primary);
  font-size: var(--fs-xs);
  font-weight: 800;
}
</style>
