<template>
  <Teleport to="body">
    <div v-if="open" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal" role="dialog" aria-modal="true" :aria-label="title">
        <div class="modal__header">
          <h3>{{ title }}</h3>
          <button class="modal__close" aria-label="닫기" @click="$emit('close')">✕</button>
        </div>
        <div class="modal__body">
          <slot />
        </div>
        <div class="modal__footer">
          <slot name="footer">
            <BaseButton variant="ghost" @click="$emit('close')">취소</BaseButton>
            <BaseButton variant="primary" @click="$emit('confirm')">확인</BaseButton>
          </slot>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import BaseButton from './BaseButton.vue'

defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
})
defineEmits(['close', 'confirm'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(28, 27, 26, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: var(--space-3);
}
.modal {
  background: #fff;
  border-radius: var(--radius);
  width: 100%;
  max-width: 380px;
  box-shadow: var(--shadow-lg);
}
.modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
}
.modal__header h3 {
  font-size: var(--fs-h2);
}
.modal__close {
  border: none;
  background: transparent;
  font-size: 1rem;
  color: var(--color-muted);
}
.modal__body {
  padding: var(--space-4);
}
.modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--color-border);
}
</style>
