<template>
  <div class="detail-page">
    <div class="container detail-shell">
      <p class="breadcrumb">
        <RouterLink to="/">홈</RouterLink><span>/</span>
        <RouterLink to="/board">커뮤니티</RouterLink><span>/</span>상세
      </p>

      <div v-if="!post" class="empty">
        <strong>삭제되었거나 존재하지 않는 글입니다.</strong>
        <RouterLink to="/board">커뮤니티 목록으로 돌아가기</RouterLink>
      </div>

      <article v-else class="post-card">
        <header class="post-card__header">
          <div v-if="post.tags?.length" class="tag-list">
            <RouterLink v-for="tag in post.tags" :key="tag" :to="{ path: '/board', query: { q: tag } }" class="tag">
              #{{ tag }}
            </RouterLink>
          </div>
          <h1>{{ post.title }}</h1>
          <div class="post-meta">
            <span>{{ formatDate(post.createdAt) }}</span>
            <span v-if="post.updatedAt !== post.createdAt">수정 {{ formatDate(post.updatedAt) }}</span>
            <span>조회 {{ post.views || 0 }}</span>
            <span>좋아요 {{ post.likes || 0 }}</span>
          </div>
        </header>

        <div class="post-content">{{ post.content }}</div>

        <footer class="post-actions">
          <div class="post-actions__reaction">
            <BaseButton variant="ghost" @click="onLike">
              {{ liked ? '♥ 좋아요 취소' : '♡ 좋아요' }}
            </BaseButton>
            <BaseButton variant="ghost" @click="onBookmark">
              {{ bookmarked ? '🔖 북마크됨' : '🔖 북마크' }}
            </BaseButton>
          </div>
          <div class="post-actions__manage">
            <RouterLink to="/board" class="link-btn">목록</RouterLink>
            <BaseButton variant="ghost" size="sm" @click="openModal('edit')">수정</BaseButton>
            <BaseButton variant="danger" size="sm" @click="openModal('delete')">삭제</BaseButton>
          </div>
        </footer>
      </article>

      <BaseModal
        :open="modal.open"
        :title="modal.action === 'delete' ? '게시글 삭제' : '게시글 수정'"
        @close="closeModal"
        @confirm="confirmPassword"
      >
        <p class="modal-desc">
          {{ modal.action === 'delete' ? '삭제하려면 작성 시 설정한 비밀번호를 입력하세요.' : '수정하려면 작성 시 설정한 비밀번호를 입력하세요.' }}
        </p>
        <input
          ref="passwordInput"
          v-model="modal.password"
          type="password"
          inputmode="numeric"
          autocomplete="current-password"
          class="password-input"
          placeholder="숫자 4자리 이상"
          @keydown.enter="confirmPassword"
        />
        <p v-if="modal.error" class="modal-error" role="alert">{{ modal.error }}</p>
      </BaseModal>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePosts } from '../composables/usePosts'
import BaseButton from '../components/common/BaseButton.vue'
import BaseModal from '../components/common/BaseModal.vue'

const props = defineProps({ id: { type: String, required: true } })
const router = useRouter()
const { get, incrementViews, toggleLike, isLiked, toggleBookmark, isBookmarked, remove } = usePosts()

const post = ref(get(props.id))
const liked = ref(isLiked(props.id))
const bookmarked = ref(isBookmarked(props.id))
const passwordInput = ref(null)

onMounted(() => {
  if (!post.value) return
  incrementViews(post.value.id)
  post.value = get(props.id)
})

function onLike() {
  liked.value = toggleLike(props.id)
  post.value = get(props.id)
}

function onBookmark() {
  bookmarked.value = toggleBookmark(props.id)
}

const modal = reactive({ open: false, action: 'edit', password: '', error: '' })

async function openModal(action) {
  modal.action = action
  modal.password = ''
  modal.error = ''
  modal.open = true
  await nextTick()
  passwordInput.value?.focus()
}

function closeModal() {
  modal.open = false
  modal.password = ''
  modal.error = ''
}

function confirmPassword() {
  if (!post.value) return
  if (!modal.password) {
    modal.error = '비밀번호를 입력해주세요.'
    return
  }
  if (modal.password !== post.value.password) {
    modal.error = '비밀번호가 일치하지 않습니다.'
    return
  }

  if (modal.action === 'edit') {
    const verifiedPassword = modal.password
    closeModal()
    router.push({
      path: `/board/${post.value.id}/edit`,
      state: { verifiedPassword },
    })
    return
  }

  const deleted = remove(post.value.id, modal.password)
  if (!deleted) {
    modal.error = '게시글 삭제에 실패했습니다.'
    return
  }
  closeModal()
  router.push('/board')
}

function formatDate(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
</script>

<style scoped>
.detail-page {
  min-height: calc(100vh - var(--header-h));
  padding: var(--space-4) 0 var(--space-6);
  background: var(--color-surface);
}
.detail-shell {
  max-width: 900px;
}
.breadcrumb {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  color: var(--color-muted);
  font-size: var(--fs-sm);
}
.breadcrumb a:hover {
  color: var(--color-primary);
}
.post-card {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
  box-shadow: var(--shadow-sm);
}
.post-card__header {
  padding: var(--space-5);
  border-bottom: 1px solid var(--color-border);
}
.post-card h1 {
  margin: var(--space-2) 0;
  font-size: var(--fs-h1);
  line-height: 1.35;
  word-break: break-word;
}
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tag {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--color-primary-tint);
  color: var(--color-primary-ink);
  font-size: var(--fs-xs);
  font-weight: 800;
}
.tag:hover {
  background: var(--color-primary);
  color: #fff;
}
.post-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  color: var(--color-muted);
  font-size: var(--fs-xs);
}
.post-content {
  min-height: 260px;
  padding: var(--space-5);
  line-height: 1.9;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.post-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-top: 1px solid var(--color-border);
  background: #fffdf9;
}
.post-actions__reaction,
.post-actions__manage {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.link-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 18px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: #fff;
  font-size: var(--fs-sm);
  font-weight: 700;
}
.link-btn:hover {
  background: var(--color-surface);
}
.modal-desc {
  margin-bottom: var(--space-2);
  color: var(--color-muted);
  font-size: var(--fs-sm);
}
.password-input {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  font: inherit;
}
.password-input:focus {
  border-color: var(--color-primary);
  outline: none;
}
.modal-error {
  margin-top: var(--space-2);
  color: var(--color-danger);
  font-size: var(--fs-xs);
  font-weight: 700;
}
.empty {
  display: flex;
  min-height: 360px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
  text-align: center;
}
.empty a {
  color: var(--color-primary);
  font-weight: 800;
}

@media (max-width: 640px) {
  .post-card__header,
  .post-content {
    padding: var(--space-4);
  }
  .post-actions {
    align-items: stretch;
    padding: var(--space-3) var(--space-4);
    flex-direction: column;
  }
  .post-actions__reaction,
  .post-actions__manage {
    width: 100%;
  }
  .post-actions__reaction :deep(.btn),
  .post-actions__manage :deep(.btn),
  .post-actions__manage .link-btn {
    flex: 1;
  }
}
</style>
