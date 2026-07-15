<template>
  <div class="message-row" :class="`message-row--${role}`">
    <span v-if="role === 'assistant'" class="message-avatar" aria-hidden="true">L</span>
    <div class="message" :class="`message--${role}`">
      <p>{{ content }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  role: { type: String, required: true },
  content: { type: String, required: true },
})
</script>

<style scoped>
.message-row {
  display: flex;
  align-items: flex-end;
  gap: 7px;
}

.message-row--user { justify-content: flex-end; }

.message-avatar {
  width: 26px;
  height: 26px;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: var(--color-navy);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
}

.message {
  max-width: 82%;
  padding: 10px 13px;
  border-radius: 14px;
  font-size: var(--fs-sm);
  line-height: 1.55;
}

.message p { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }

.message--assistant {
  border-bottom-left-radius: 4px;
  background: var(--color-surface);
  color: var(--color-text);
}

.message--user {
  border-bottom-right-radius: 4px;
  background: var(--color-primary);
  color: #fff;
}
</style>
