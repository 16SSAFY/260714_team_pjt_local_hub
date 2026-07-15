<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="페이지네이션">
    <button class="pagination__btn" :disabled="page <= 1" @click="$emit('change', page - 1)">‹</button>
    <button
      v-for="p in visiblePages"
      :key="p"
      class="pagination__btn"
      :class="{ 'is-active': p === page }"
      @click="$emit('change', p)"
    >
      {{ p }}
    </button>
    <button class="pagination__btn" :disabled="page >= totalPages" @click="$emit('change', page + 1)">›</button>
  </nav>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  page: { type: Number, required: true },
  pageSize: { type: Number, required: true },
  total: { type: Number, required: true },
})
defineEmits(['change'])

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const visiblePages = computed(() => {
  const span = 2
  const start = Math.max(1, props.page - span)
  const end = Math.min(totalPages.value, props.page + span)
  const arr = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})
</script>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: var(--space-4) 0;
}
.pagination__btn {
  min-width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: #fff;
  font-weight: 600;
  font-size: var(--fs-sm);
  color: var(--color-text);
}
.pagination__btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.pagination__btn.is-active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #fff;
}
.pagination__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
</style>
