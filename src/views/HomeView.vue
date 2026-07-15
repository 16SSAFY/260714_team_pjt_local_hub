<template>
  <div class="home-page">
    <section class="hero">
      <div class="container hero__inner">
        <div class="hero__copy">
          <p class="eyebrow">SEOUL · LOCAL COMMUNITY</p>
          <h1>
            서울의 오늘을<br />
            <span>가장 가까이에서</span>
          </h1>
          <p class="hero__description">
            관광지와 문화시설부터 동네 이야기까지, 서울의 지역정보를 한곳에서 찾고 익명으로 나눠보세요.
          </p>
          <div class="hero__actions">
            <RouterLink to="/map" class="hero-button hero-button--primary">서울 지도 둘러보기</RouterLink>
            <RouterLink to="/board" class="hero-button hero-button--ghost">커뮤니티 참여하기</RouterLink>
          </div>
        </div>

        <div class="hero__visual" aria-hidden="true">
          <div class="hero-poster">
            <span class="hero-poster__top">LOCAL</span>
            <strong>SEOUL</strong>
            <span class="hero-poster__bottom">EXPLORE · SHARE · CONNECT</span>
          </div>
          <div class="hero-stat">
            <strong>{{ displayTotal }}</strong>
            <span>지역정보</span>
          </div>
        </div>
      </div>
    </section>

    <section class="container category-section">
      <header class="section-header">
        <div>
          <p class="eyebrow">DISCOVER SEOUL</p>
          <h2>카테고리로 탐색하기</h2>
        </div>
        <p>서울의 다양한 장소와 활동을 분야별로 확인하세요.</p>
      </header>

      <div class="category-grid">
        <RouterLink
          v-for="(category, index) in categoryCards"
          :key="category.id"
          :to="`/category/${category.id}`"
          class="category-card"
          :class="{ 'category-card--wide': index === 0 || index === 3 }"
        >
          <div class="category-card__image-wrap">
            <img
              v-if="category.thumb"
              :src="category.thumb"
              :alt="`${category.label} 대표 이미지`"
              loading="lazy"
            />
            <div v-else class="category-card__placeholder"><span>{{ category.shortLabel }}</span></div>
            <span class="category-card__number">0{{ index + 1 }}</span>
          </div>
          <div class="category-card__body">
            <div>
              <h3>{{ category.label }}</h3>
              <p>{{ category.description }}</p>
            </div>
            <strong>{{ formatCount(category.count) }}<small>건</small></strong>
          </div>
        </RouterLink>
      </div>
    </section>

    <section class="community-section">
      <div class="container community-grid">
        <div class="community-intro">
          <p class="eyebrow">LOCAL STORIES</p>
          <h2>서울의 이야기를<br />함께 나눠보세요</h2>
          <p>로그인 없이 작성하고, 설정한 비밀번호로 수정하거나 삭제할 수 있습니다.</p>
          <RouterLink to="/board/new" class="community-write">새 게시글 작성 →</RouterLink>
        </div>

        <div class="recent-panel">
          <header>
            <h3>최근 커뮤니티 글</h3>
            <RouterLink to="/board">전체보기</RouterLink>
          </header>

          <ul v-if="recent.length" class="recent-list">
            <li v-for="post in recent" :key="post.id">
              <RouterLink :to="`/board/${post.id}`">
                <div>
                  <span v-if="post.tags?.[0]" class="recent-tag">#{{ post.tags[0] }}</span>
                  <strong>{{ post.title }}</strong>
                </div>
                <time :datetime="post.createdAt">{{ formatDate(post.createdAt) }}</time>
              </RouterLink>
            </li>
          </ul>

          <div v-else class="recent-empty">
            <strong>아직 작성된 글이 없습니다.</strong>
            <p>서울의 첫 이야기를 남겨주세요.</p>
            <RouterLink to="/board/new">첫 글 작성하기</RouterLink>
          </div>
        </div>
      </div>
    </section>

    <section class="container service-strip" aria-label="LocalHub 주요 기능">
      <div><strong>7</strong><span>지역정보 카테고리</span></div>
      <div><strong>MAP</strong><span>서울 지도 시각화</span></div>
      <div><strong>AI</strong><span>공공데이터 챗봇</span></div>
      <div><strong>OPEN</strong><span>로그인 없는 커뮤니티</span></div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive } from 'vue'
import { useTourData } from '../composables/useTourData.js'
import { usePosts } from '../composables/usePosts.js'

const { categories, loadCategory } = useTourData()
const { list } = usePosts()

const categoryState = reactive({})

const categoryCards = computed(() =>
  categories.map((category) => ({
    ...category,
    count: categoryState[category.id]?.count,
    thumb: categoryState[category.id]?.thumb || '',
  }))
)

const totalCount = computed(() =>
  categoryCards.value.reduce((total, category) => total + (Number(category.count) || 0), 0)
)

const displayTotal = computed(() =>
  totalCount.value ? totalCount.value.toLocaleString('ko-KR') : 'SEOUL'
)

const recent = computed(() =>
  [...list.value]
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 5)
)

onMounted(async () => {
  await Promise.all(
    categories.map(async (category) => {
      const items = await loadCategory(category.id)
      categoryState[category.id] = {
        count: items.length,
        thumb: items.find((item) => item.firstimage)?.firstimage || '',
      }
    })
  )
})

function formatCount(value) {
  return Number.isFinite(Number(value)) ? Number(value).toLocaleString('ko-KR') : '—'
}

function formatDate(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('ko-KR', { month: '2-digit', day: '2-digit' }).format(date)
}
</script>

<style scoped>
.hero {
  overflow: hidden;
  background: var(--color-navy);
  color: #fff;
}

.hero__inner {
  min-height: 570px;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(360px, 0.9fr);
  align-items: center;
  gap: clamp(40px, 8vw, 110px);
  padding-top: var(--space-5);
  padding-bottom: var(--space-5);
}

.hero .eyebrow { color: var(--color-gold); }
.hero h1 {
  margin: 14px 0 22px;
  font-size: clamp(2.65rem, 6vw, 5rem);
  font-weight: 900;
  letter-spacing: -0.055em;
  line-height: 1.02;
}
.hero h1 span { color: var(--color-primary); }

.hero__description {
  max-width: 610px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 1.06rem;
  line-height: 1.75;
}

.hero__actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 30px; }
.hero-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 21px;
  border-radius: var(--radius-sm);
  font-size: var(--fs-sm);
  font-weight: 800;
}
.hero-button--primary { background: var(--color-primary); color: #fff; }
.hero-button--primary:hover { background: var(--color-primary-ink); }
.hero-button--ghost { border: 1px solid rgba(255, 255, 255, 0.32); color: #fff; }
.hero-button--ghost:hover { background: rgba(255, 255, 255, 0.08); }

.hero__visual { position: relative; display: grid; place-items: center; }
.hero-poster {
  width: min(100%, 400px);
  aspect-ratio: 4 / 5;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(28px, 4vw, 44px);
  transform: rotate(3deg);
  background:
    radial-gradient(circle at 75% 22%, var(--color-gold) 0 9%, transparent 9.5%),
    linear-gradient(145deg, var(--color-primary), #8f1329);
  box-shadow: 24px 24px 0 rgba(255, 255, 255, 0.08);
  color: #fff;
}
.hero-poster__top { font-size: 1rem; font-weight: 900; letter-spacing: 0.24em; }
.hero-poster strong { font-size: clamp(3.2rem, 7vw, 5.8rem); line-height: 0.85; letter-spacing: -0.08em; writing-mode: vertical-rl; }
.hero-poster__bottom { font-size: 10px; font-weight: 700; letter-spacing: 0.16em; }
.hero-stat {
  position: absolute;
  left: -18px;
  bottom: 32px;
  min-width: 128px;
  padding: 16px;
  transform: rotate(-4deg);
  background: var(--color-gold);
  color: var(--color-navy);
  box-shadow: var(--shadow);
}
.hero-stat strong { display: block; font-size: 1.45rem; line-height: 1; }
.hero-stat span { font-size: var(--fs-xs); font-weight: 800; }

.category-section { padding-top: var(--space-6); padding-bottom: var(--space-6); }
.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: 30px;
}
.section-header h2 { margin-top: 8px; font-size: var(--fs-h1); }
.section-header > p { max-width: 420px; color: var(--color-muted); font-size: var(--fs-sm); text-align: right; }

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.category-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: #fff;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.category-card--wide { grid-column: span 2; }
.category-card:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
.category-card__image-wrap { position: relative; aspect-ratio: 16 / 10; overflow: hidden; background: var(--color-surface); }
.category-card:not(.category-card--wide) .category-card__image-wrap { aspect-ratio: 4 / 3; }
.category-card__image-wrap img { width: 100%; height: 100%; display: block; object-fit: cover; transition: transform 0.3s ease; }
.category-card:hover img { transform: scale(1.04); }
.category-card__placeholder {
  width: 100%; height: 100%; display: grid; place-items: center;
  background: linear-gradient(145deg, var(--color-primary-tint), #f5eadf);
  color: var(--color-primary-ink); font-weight: 900; letter-spacing: 0.12em;
}
.category-card__number {
  position: absolute; right: 12px; top: 10px; color: rgba(255, 255, 255, 0.92);
  font-size: var(--fs-xs); font-weight: 900; text-shadow: 0 1px 8px rgba(0,0,0,.35);
}
.category-card__body { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 16px; }
.category-card__body h3 { font-size: 1rem; }
.category-card__body p {
  display: -webkit-box; margin-top: 5px; overflow: hidden; color: var(--color-muted);
  font-size: var(--fs-xs); line-height: 1.45; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
}
.category-card__body > strong { flex: 0 0 auto; color: var(--color-primary); font-size: 1.05rem; }
.category-card__body small { margin-left: 2px; font-size: 10px; }

.community-section { padding: var(--space-6) 0; background: var(--color-surface); }
.community-grid { display: grid; grid-template-columns: minmax(280px, .75fr) minmax(0, 1.25fr); gap: clamp(36px, 7vw, 90px); align-items: center; }
.community-intro h2 { margin: 10px 0 16px; font-size: var(--fs-h1); line-height: 1.25; }
.community-intro > p:not(.eyebrow) { color: var(--color-muted); line-height: 1.7; }
.community-write { display: inline-block; margin-top: 22px; color: var(--color-primary); font-size: var(--fs-sm); font-weight: 800; }
.recent-panel { overflow: hidden; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: #fff; }
.recent-panel > header { display: flex; justify-content: space-between; align-items: center; padding: 18px 22px; border-bottom: 1px solid var(--color-border); }
.recent-panel > header h3 { font-size: 1rem; }
.recent-panel > header a { color: var(--color-primary); font-size: var(--fs-xs); font-weight: 800; }
.recent-list { margin: 0; padding: 0; list-style: none; }
.recent-list li + li { border-top: 1px solid var(--color-border); }
.recent-list a { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 15px 22px; }
.recent-list a:hover strong { color: var(--color-primary); }
.recent-list div { min-width: 0; display: flex; align-items: center; gap: 10px; }
.recent-list strong { overflow: hidden; font-size: var(--fs-sm); text-overflow: ellipsis; white-space: nowrap; }
.recent-tag { flex: 0 0 auto; color: var(--color-primary); font-size: 10px; font-weight: 800; }
.recent-list time { flex: 0 0 auto; color: var(--color-muted); font-size: var(--fs-xs); }
.recent-empty { padding: 50px 24px; color: var(--color-muted); text-align: center; }
.recent-empty strong { color: var(--color-text); }
.recent-empty p { margin: 5px 0 14px; font-size: var(--fs-sm); }
.recent-empty a { color: var(--color-primary); font-size: var(--fs-sm); font-weight: 800; }

.service-strip { display: grid; grid-template-columns: repeat(4, 1fr); padding-top: var(--space-5); padding-bottom: var(--space-5); }
.service-strip div { padding: 0 24px; border-left: 1px solid var(--color-border); }
.service-strip div:last-child { border-right: 1px solid var(--color-border); }
.service-strip strong { display: block; color: var(--color-primary); font-size: 1.2rem; }
.service-strip span { color: var(--color-muted); font-size: var(--fs-xs); }

@media (max-width: 920px) {
  .hero__inner { grid-template-columns: 1fr; min-height: auto; padding-top: var(--space-6); padding-bottom: var(--space-6); }
  .hero__visual { display: none; }
  .category-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .category-card--wide { grid-column: span 1; }
  .community-grid { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .hero h1 { font-size: clamp(2.45rem, 14vw, 3.6rem); }
  .hero__actions { flex-direction: column; }
  .section-header { align-items: flex-start; flex-direction: column; }
  .section-header > p { text-align: left; }
  .category-grid { grid-template-columns: 1fr; }
  .category-card__image-wrap,
  .category-card:not(.category-card--wide) .category-card__image-wrap { aspect-ratio: 16 / 9; }
  .recent-list div { display: block; }
  .recent-tag { display: block; margin-bottom: 4px; }
  .service-strip { grid-template-columns: repeat(2, 1fr); gap: 26px 0; }
  .service-strip div:nth-child(3) { border-left: 1px solid var(--color-border); }
}
</style>
