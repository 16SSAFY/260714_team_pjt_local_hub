<template>
  <form class="chat-input" @submit.prevent="submit">
    <textarea
      ref="textarea"
      v-model="text"
      rows="1"
      maxlength="500"
      :disabled="loading"
      placeholder="서울 지역정보를 물어보세요"
      aria-label="챗봇 메시지"
      @input="resize"
      @keydown.enter.exact.prevent="submit"
    />
    <button type="submit" class="chat-input__send" :disabled="!text.trim() || loading" aria-label="메시지 전송">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </svg>
    </button>
  </form>
</template>

<script setup>
import { nextTick, ref } from 'vue'

const props = defineProps({
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['send'])

const text = ref('')
const textarea = ref(null)

function resize() {
  if (!textarea.value) return
  textarea.value.style.height = 'auto'
  textarea.value.style.height = `${Math.min(textarea.value.scrollHeight, 96)}px`
}

async function submit() {
  const value = text.value.trim()
  if (!value || props.loading) return
  emit('send', value)
  text.value = ''
  await nextTick()
  resize()
  textarea.value?.focus()
}
</script>

<style scoped>
.chat-input {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid var(--color-border);
  background: #fff;
}

.chat-input textarea {
  flex: 1;
  min-height: 42px;
  max-height: 96px;
  resize: none;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 10px 12px;
  background: var(--color-surface);
  color: var(--color-text);
  font-family: inherit;
  font-size: var(--fs-sm);
  line-height: 1.45;
}

.chat-input textarea:focus {
  outline: none;
  border-color: var(--color-primary);
  background: #fff;
}

.chat-input__send {
  width: 42px;
  height: 42px;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border: 0;
  border-radius: 12px;
  background: var(--color-primary);
  color: #fff;
}

.chat-input__send:hover:not(:disabled) { background: var(--color-primary-ink); }
.chat-input__send:disabled { cursor: not-allowed; opacity: 0.38; }
</style>
