<template>
  <form class="search" @submit.prevent="$emit('submit')">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
    <input
      :value="modelValue"
      :placeholder="placeholder"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </form>
</template>

<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '검색어를 입력하세요' },
})
defineEmits(['update:modelValue', 'submit'])
</script>

<style scoped>
.search {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 8px 14px;
  background: #fff;
  color: var(--color-muted);
  max-width: 420px;
}
.search:focus-within {
  border-color: var(--color-primary);
  color: var(--color-primary);
}
.search input {
  border: none;
  outline: none;
  flex: 1;
  font-size: var(--fs-sm);
  color: var(--color-text);
}
</style>
