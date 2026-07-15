<template>
  <div class="form-page">
    <div class="container form-shell">
      <p class="breadcrumb">
        <RouterLink to="/">홈</RouterLink><span>/</span>
        <RouterLink to="/board">커뮤니티</RouterLink><span>/</span>
        {{ isCreate ? '글쓰기' : '수정' }}
      </p>

      <section class="form-card">
        <header class="form-card__header">
          <p class="eyebrow">LOCAL STORY</p>
          <h1>{{ isCreate ? '새 이야기 작성' : '게시글 수정' }}</h1>
          <p>{{ isCreate ? '서울에서 발견한 장소와 경험을 자유롭게 공유해보세요.' : '작성 시 설정한 비밀번호를 확인한 뒤 내용을 수정합니다.' }}</p>
        </header>

        <form class="form" novalidate @submit.prevent="submit">
          <label class="field">
            <span class="field__label">제목 <b aria-hidden="true">*</b></span>
            <input
              v-model="form.title"
              type="text"
              maxlength="100"
              autocomplete="off"
              placeholder="제목을 입력하세요"
            />
            <small class="field__count">{{ form.title.length }}/100</small>
          </label>

          <label class="field">
            <span class="field__label">내용 <b aria-hidden="true">*</b></span>
            <textarea
              v-model="form.content"
              rows="12"
              maxlength="5000"
              placeholder="내용을 입력하세요"
            />
            <small class="field__count">{{ form.content.length }}/5000</small>
          </label>

          <label class="field">
            <span class="field__label">태그 <em>선택</em></span>
            <input v-model="tagsInput" type="text" maxlength="120" placeholder="예: 한강, 전시, 데이트 (쉼표 또는 공백으로 구분)" />
            <small>태그를 사용하면 커뮤니티 검색에서 글을 더 쉽게 찾을 수 있습니다.</small>
          </label>

          <label class="field">
            <span class="field__label">{{ isCreate ? '수정용 비밀번호' : '기존 수정용 비밀번호' }} <b aria-hidden="true">*</b></span>
            <input
              v-model="form.password"
              type="password"
              inputmode="numeric"
              autocomplete="new-password"
              maxlength="20"
              placeholder="숫자 4자리 이상"
            />
            <small>별도 로그인 없이 이 비밀번호로만 수정·삭제 권한을 확인합니다.</small>
          </label>

          <p v-if="error" class="form-error" role="alert">{{ error }}</p>

          <div class="form-actions">
            <BaseButton variant="ghost" type="button" @click="cancel">취소</BaseButton>
            <BaseButton type="submit">{{ isCreate ? '등록하기' : '수정 저장' }}</BaseButton>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePosts } from '../composables/usePosts'
import BaseButton from '../components/common/BaseButton.vue'

const props = defineProps({
  mode: { type: String, default: 'create' },
})

const route = useRoute()
const router = useRouter()
const { get, create, update } = usePosts()

const isCreate = computed(() => props.mode === 'create')
const form = reactive({ title: '', content: '', password: '' })
const tagsInput = ref('')
const error = ref('')
const originalPost = ref(null)

onMounted(() => {
  if (isCreate.value) return

  const post = get(route.params.id)
  if (!post) {
    router.replace('/board')
    return
  }

  originalPost.value = post
  form.title = post.title
  form.content = post.content
  tagsInput.value = (post.tags || []).join(', ')

  // 상세 화면 비밀번호 모달을 통과해 이동한 경우 재입력을 줄인다.
  const verifiedPassword = window.history.state?.verifiedPassword
  if (verifiedPassword === post.password) form.password = verifiedPassword
})

function parseTags() {
  return [
    ...new Set(
      tagsInput.value
        .split(/[,\s]+/)
        .map((tag) => tag.replace(/^#/, '').trim())
        .filter(Boolean)
    ),
  ].slice(0, 10)
}

function validate() {
  if (!form.title.trim()) return '제목을 입력해주세요.'
  if (!form.content.trim()) return '내용을 입력해주세요.'
  if (!/^\d{4,20}$/.test(form.password)) return '비밀번호는 숫자 4~20자리로 입력해주세요.'
  return ''
}

function submit() {
  error.value = validate()
  if (error.value) return

  const payload = {
    title: form.title,
    content: form.content,
    tags: parseTags(),
  }

  if (isCreate.value) {
    const post = create({ ...payload, password: form.password })
    router.replace(`/board/${post.id}`)
    return
  }

  const updated = update(route.params.id, payload, form.password)
  if (!updated) {
    error.value = '비밀번호가 일치하지 않습니다.'
    return
  }
  router.replace(`/board/${route.params.id}`)
}

function cancel() {
  if (isCreate.value) router.push('/board')
  else router.push(`/board/${route.params.id}`)
}
</script>

<style scoped>
.form-page {
  min-height: calc(100vh - var(--header-h));
  padding: var(--space-4) 0 var(--space-6);
  background: var(--color-surface);
}
.form-shell {
  max-width: 820px;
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
.form-card {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
  box-shadow: var(--shadow-sm);
}
.form-card__header {
  padding: var(--space-5);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-navy);
  color: #fff;
}
.form-card__header .eyebrow {
  margin-bottom: var(--space-2);
  color: var(--color-gold);
}
.form-card__header h1 {
  margin-bottom: var(--space-2);
  font-size: var(--fs-h1);
}
.form-card__header p:not(.eyebrow) {
  color: rgba(255, 255, 255, 0.7);
}
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
}
.field {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.field__label {
  font-size: var(--fs-sm);
  font-weight: 800;
}
.field__label b {
  color: var(--color-primary);
}
.field__label em {
  margin-left: 4px;
  color: var(--color-muted);
  font-size: var(--fs-xs);
  font-style: normal;
  font-weight: 500;
}
.field input,
.field textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: #fff;
  color: var(--color-text);
  font: inherit;
  resize: vertical;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.field input:focus,
.field textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-tint);
  outline: none;
}
.field small {
  color: var(--color-muted);
  font-size: var(--fs-xs);
}
.field__count {
  align-self: flex-end;
  margin-top: -4px;
}
.form-error {
  padding: 12px 14px;
  border: 1px solid #f0b8b8;
  border-radius: var(--radius-sm);
  background: #fff1f1;
  color: var(--color-danger);
  font-size: var(--fs-sm);
  font-weight: 700;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}

@media (max-width: 640px) {
  .form-card__header,
  .form {
    padding: var(--space-4);
  }
  .form-actions :deep(.btn) {
    flex: 1;
  }
}
</style>
