<template>
  <div class="chat-widget">
    <Transition name="chat-pop">
      <section
        v-if="open"
        class="chat-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
      >
        <header class="chat-panel__header">
          <div class="chat-panel__title-wrap">
            <span class="chat-panel__status" aria-hidden="true" />
            <div>
              <strong id="chat-title">LocalHub 챗봇</strong>
              <p>서울 공공데이터 기반 안내</p>
            </div>
          </div>
          <div class="chat-panel__actions">
            <button type="button" aria-label="대화 초기화" title="대화 초기화" @click="reset">↻</button>
            <button type="button" aria-label="챗봇 닫기" @click="close">✕</button>
          </div>
        </header>

        <div ref="scrollElement" class="chat-panel__body" aria-live="polite">
          <ChatMessage
            v-for="(message, index) in messages"
            :key="`${index}-${message.role}`"
            :role="message.role"
            :content="message.content"
          />

          <div v-if="messages.length === 1" class="quick-prompts" aria-label="추천 질문">
            <button v-for="prompt in quickPrompts" :key="prompt" type="button" @click="onSend(prompt)">
              {{ prompt }}
            </button>
          </div>

          <div v-if="loading" class="typing-row" role="status">
            <span class="message-avatar" aria-hidden="true">L</span>
            <div class="typing"><i /><i /><i /><span class="sr-only">답변 작성 중</span></div>
          </div>
        </div>

        <p class="chat-panel__notice">AI 답변은 제공 데이터 범위 안에서 생성됩니다.</p>
        <ChatInput :loading="loading" @send="onSend" />
      </section>
    </Transition>

    <button
      v-show="!open"
      class="chat-fab"
      type="button"
      aria-label="LocalHub 챗봇 열기"
      @click="openChat"
    >
      <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
        <path d="M8 9h8M8 13h5" />
      </svg>
      <span>AI</span>
    </button>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useChat } from '../../composables/useChat.js'
import ChatMessage from './ChatMessage.vue'
import ChatInput from './ChatInput.vue'

const quickPrompts = [
  '서울 관광지 3곳 추천해줘',
  '문화시설을 알려줘',
  '축제 정보를 찾아줘',
  '최근 커뮤니티 글이 있어?',
]

const open = ref(false)
const scrollElement = ref(null)
const { messages, loading, send, reset } = useChat()

function isMobile() {
  return window.matchMedia('(max-width: 640px)').matches
}

function syncBodyScroll() {
  document.body.style.overflow = open.value && isMobile() ? 'hidden' : ''
}

function openChat() {
  open.value = true
}

function close() {
  open.value = false
}

async function onSend(text) {
  await send(text)
}

function onEscape(event) {
  if (event.key === 'Escape' && open.value) close()
}

watch(open, async () => {
  syncBodyScroll()
  if (open.value) {
    await nextTick()
    scrollElement.value?.scrollTo({ top: scrollElement.value.scrollHeight })
  }
})

watch(
  () => messages.value.length,
  async () => {
    await nextTick()
    scrollElement.value?.scrollTo({ top: scrollElement.value.scrollHeight, behavior: 'smooth' })
  }
)

watch(loading, async () => {
  await nextTick()
  scrollElement.value?.scrollTo({ top: scrollElement.value.scrollHeight, behavior: 'smooth' })
})

onMounted(() => {
  window.addEventListener('keydown', onEscape)
  window.addEventListener('resize', syncBodyScroll)
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onEscape)
  window.removeEventListener('resize', syncBodyScroll)
})
</script>

<style scoped>
.chat-widget {
  position: fixed;
  right: var(--space-4);
  bottom: var(--space-4);
  z-index: 70;
}

.chat-fab {
  position: relative;
  width: 60px;
  height: 60px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 20px;
  background: var(--color-primary);
  color: #fff;
  box-shadow: var(--shadow-lg);
  transition: transform 0.18s ease, background 0.18s ease;
}

.chat-fab:hover {
  transform: translateY(-3px);
  background: var(--color-primary-ink);
}

.chat-fab span {
  position: absolute;
  right: -4px;
  top: -5px;
  padding: 2px 5px;
  border: 2px solid #fff;
  border-radius: 999px;
  background: var(--color-gold);
  color: var(--color-navy);
  font-size: 9px;
  font-weight: 900;
}

.chat-panel {
  position: absolute;
  right: 0;
  bottom: 0;
  width: min(380px, calc(100vw - 32px));
  height: min(620px, calc(100vh - 100px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(27, 36, 57, 0.12);
  border-radius: var(--radius-lg);
  background: #fff;
  box-shadow: var(--shadow-lg);
}

.chat-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 16px;
  background: var(--color-navy);
  color: #fff;
}

.chat-panel__title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chat-panel__title-wrap strong { display: block; font-size: var(--fs-sm); }
.chat-panel__title-wrap p { margin-top: 1px; color: rgba(255, 255, 255, 0.64); font-size: 10px; }

.chat-panel__status {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #6de3a1;
  box-shadow: 0 0 0 4px rgba(109, 227, 161, 0.14);
}

.chat-panel__actions { display: flex; gap: 4px; }
.chat-panel__actions button {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #fff;
  font-size: 16px;
}
.chat-panel__actions button:hover { background: rgba(255, 255, 255, 0.1); }

.chat-panel__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 11px;
  overflow-y: auto;
  padding: 16px;
  background: #fff;
}

.quick-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding-left: 33px;
}

.quick-prompts button {
  padding: 7px 10px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: #fff;
  color: var(--color-muted);
  font-size: 11px;
}
.quick-prompts button:hover { border-color: var(--color-primary); color: var(--color-primary); }

.typing-row {
  display: flex;
  align-items: flex-end;
  gap: 7px;
}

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

.typing {
  display: flex;
  gap: 4px;
  padding: 13px 15px;
  border-radius: 14px 14px 14px 4px;
  background: var(--color-surface);
}
.typing i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-muted);
  animation: bounce 1s infinite ease-in-out;
}
.typing i:nth-child(2) { animation-delay: 0.12s; }
.typing i:nth-child(3) { animation-delay: 0.24s; }

.chat-panel__notice {
  padding: 7px 12px 0;
  color: var(--color-muted);
  font-size: 10px;
  text-align: center;
}

.chat-pop-enter-active,
.chat-pop-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.chat-pop-enter-from,
.chat-pop-leave-to { opacity: 0; transform: translateY(10px) scale(0.98); }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}

@keyframes bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.45; }
  30% { transform: translateY(-4px); opacity: 1; }
}

@media (max-width: 640px) {
  .chat-widget { right: var(--space-3); bottom: var(--space-3); }
  .chat-panel {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100dvh;
    border: 0;
    border-radius: 0;
  }
  .chat-panel__header { padding-top: max(15px, env(safe-area-inset-top)); }
}
</style>
