<template>
  <div class="board-page">
    <section class="board-hero">
      <div class="container board-hero__inner">
        <p class="eyebrow">SEOUL LOCAL COMMUNITY</p>
        <div class="board-hero__heading">
          <div>
            <h1>서울 지역 커뮤니티</h1>
            <p>서울의 장소와 경험을 익명으로 자유롭게 나눠보세요.</p>
          </div>
          <RouterLink to="/board/new" class="write-btn">새 글 작성</RouterLink>
        </div>
      </div>
    </section>

    <div class="container board-content">
      <p class="breadcrumb"><RouterLink to="/">홈</RouterLink><span>/</span>커뮤니티</p>

      <aside class="storage-notice" aria-label="게시글 저장 안내">
        <span class="storage-notice__icon" aria-hidden="true">i</span>
        <p>
          게시글은 현재 브라우저의 localStorage에만 저장됩니다. 다른 기기나 브라우저에서는 작성한 글이 보이지 않습니다.
        </p>
      </aside>

      <section class="board-panel" aria-labelledby="board-list-title">
        <div class="toolbar">
          <div>
            <h2 id="board-list-title">커뮤니티 글</h2>
            <p class="result-count">총 {{ rows.length }}개의 글</p>
          </div>
          <SearchBar v-model="q" placeholder="제목·내용·태그로 검색" @submit="applySearch" />
        </div>

        <div v-if="!paged.length" class="empty">
          <div class="empty__mark" aria-hidden="true">✦</div>
          <strong>{{ q ? '검색 결과가 없습니다.' : '아직 게시글이 없습니다.' }}</strong>
          <p>{{ q ? '다른 검색어를 입력해보세요.' : '서울에 관한 첫 이야기를 남겨보세요.' }}</p>
          <RouterLink v-if="!q" to="/board/new" class="empty__link">첫 글 작성하기</RouterLink>
        </div>

        <template v-else>
          <div class="table-wrap">
            <table class="board-table">
              <thead>
                <tr>
                  <th class="col-no">번호</th>
                  <th>제목</th>
                  <th class="col-likes">좋아요</th>
                  <th class="col-views">조회</th>
                  <th class="col-date">작성일</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(post, index) in paged" :key="post.id">
                  <td class="col-no">{{ rows.length - ((page - 1) * pageSize + index) }}</td>
                  <td>
                    <RouterLink :to="`/board/${post.id}`" class="post-title">{{ post.title }}</RouterLink>
                    <div v-if="post.tags?.length" class="tag-list" aria-label="게시글 태그">
                      <button v-for="tag in post.tags" :key="tag" type="button" class="tag" @click="selectTag(tag)">
                        #{{ tag }}
                      </button>
                    </div>
                  </td>
                  <td class="col-likes">{{ post.likes || 0 }}</td>
                  <td class="col-views">{{ post.views || 0 }}</td>
                  <td class="col-date">{{ formatDate(post.createdAt) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="mobile-list">
            <article v-for="post in paged" :key="post.id" class="mobile-post">
              <RouterLink :to="`/board/${post.id}`" class="mobile-post__title">{{ post.title }}</RouterLink>
              <div v-if="post.tags?.length" class="tag-list">
                <button v-for="tag in post.tags" :key="tag" type="button" class="tag" @click="selectTag(tag)">#{{ tag }}</button>
              </div>
              <div class="mobile-post__meta">
                <span>♥ {{ post.likes || 0 }}</span>
                <span>조회 {{ post.views || 0 }}</span>
                <span>{{ formatDate(post.createdAt) }}</span>
              </div>
            </article>
          </div>
        </template>

        <Pagination :page="page" :page-size="pageSize" :total="rows.length" @change="changePage" />
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePosts } from '../composables/usePosts'
import Pagination from '../components/common/Pagination.vue'
import SearchBar from '../components/common/SearchBar.vue'

const route = useRoute()
const router = useRouter()
const { list, search } = usePosts()

const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
const page = ref(1)
const pageSize = 10

watch(
  () => route.query.q,
  (value) => {
    q.value = typeof value === 'string' ? value : ''
    page.value = 1
  }
)

watch(q, () => {
  page.value = 1
})

const rows = computed(() => {
  const base = q.value.trim() ? search(q.value) : list.value
  return [...base].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})

const paged = computed(() => rows.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function applySearch() {
  const term = q.value.trim()
  router.replace({ path: '/board', query: term ? { q: term } : {} })
}

function selectTag(tag) {
  q.value = tag
  applySearch()
}

function changePage(nextPage) {
  page.value = nextPage
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function formatDate(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('ko-KR', {
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}
</script>

<style scoped>
.board-page {
  background: var(--color-surface);
  min-height: calc(100vh - var(--header-h));
  padding-bottom: var(--space-6);
}

.board-hero {
  background: var(--color-navy);
  color: #fff;
}
.board-hero__inner {
  padding-top: var(--space-5);
  padding-bottom: var(--space-5);
}
.board-hero .eyebrow {
  color: var(--color-gold);
  margin-bottom: var(--space-2);
}
.board-hero__heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
}
.board-hero h1 {
  font-size: var(--fs-h1);
  line-height: 1.2;
  margin-bottom: var(--space-2);
}
.board-hero p:not(.eyebrow) {
  color: rgba(255, 255, 255, 0.72);
}

.write-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 10px 18px;
  border-radius: var(--radius-sm);
  background: var(--color-primary);
  color: #fff;
  font-size: var(--fs-sm);
  font-weight: 800;
  white-space: nowrap;
  transition: transform 0.15s ease, background 0.15s ease;
}
.write-btn:hover {
  background: var(--color-primary-ink);
  transform: translateY(-1px);
}

.board-content {
  padding-top: var(--space-4);
}
.breadcrumb {
  display: flex;
  gap: var(--space-2);
  align-items: center;
  margin-bottom: var(--space-3);
  color: var(--color-muted);
  font-size: var(--fs-sm);
}
.breadcrumb a:hover {
  color: var(--color-primary);
}

.storage-notice {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: #fff;
  color: var(--color-muted);
  font-size: var(--fs-xs);
}
.storage-notice__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  border-radius: 50%;
  background: var(--color-primary-tint);
  color: var(--color-primary-ink);
  font-weight: 800;
}

.board-panel {
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
  box-shadow: var(--shadow-sm);
}
.toolbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.toolbar h2 {
  font-size: var(--fs-h2);
}
.result-count {
  margin-top: 2px;
  color: var(--color-muted);
  font-size: var(--fs-xs);
}

.table-wrap {
  overflow-x: auto;
}
.board-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--fs-sm);
}
.board-table th {
  padding: 12px;
  border-top: 2px solid var(--color-navy);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-muted);
  font-size: var(--fs-xs);
  font-weight: 800;
  text-align: left;
}
.board-table td {
  padding: 15px 12px;
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}
.board-table tbody tr:hover {
  background: #fffaf6;
}
.col-no,
.col-likes,
.col-views,
.col-date {
  width: 86px;
  color: var(--color-muted);
  text-align: center !important;
  white-space: nowrap;
}
.post-title {
  display: inline-block;
  margin-bottom: 5px;
  font-weight: 700;
  word-break: break-word;
}
.post-title:hover {
  color: var(--color-primary);
}
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.tag {
  padding: 2px 8px;
  border: 0;
  border-radius: 999px;
  background: var(--color-primary-tint);
  color: var(--color-primary-ink);
  font-size: var(--fs-xs);
  font-weight: 700;
}
.tag:hover {
  background: var(--color-primary);
  color: #fff;
}

.mobile-list {
  display: none;
}
.mobile-post {
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
}
.mobile-post__title {
  display: block;
  margin-bottom: var(--space-2);
  font-weight: 800;
  word-break: break-word;
}
.mobile-post__meta {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-2);
  color: var(--color-muted);
  font-size: var(--fs-xs);
}

.empty {
  display: flex;
  min-height: 280px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-top: 2px solid var(--color-navy);
  border-bottom: 1px solid var(--color-border);
  text-align: center;
}
.empty__mark {
  margin-bottom: var(--space-2);
  color: var(--color-primary);
  font-size: 2rem;
}
.empty strong {
  margin-bottom: 4px;
}
.empty p {
  color: var(--color-muted);
  font-size: var(--fs-sm);
}
.empty__link {
  margin-top: var(--space-3);
  color: var(--color-primary);
  font-size: var(--fs-sm);
  font-weight: 800;
}

@media (max-width: 720px) {
  .board-hero__heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .toolbar {
    align-items: stretch;
    flex-direction: column;
  }
  .toolbar :deep(.search) {
    width: 100%;
    max-width: none;
  }
  .table-wrap {
    display: none;
  }
  .mobile-list {
    display: block;
    border-top: 2px solid var(--color-navy);
  }
}

@media (max-width: 480px) {
  .board-panel {
    padding: var(--space-3);
  }
  .write-btn {
    width: 100%;
  }
}
</style>
