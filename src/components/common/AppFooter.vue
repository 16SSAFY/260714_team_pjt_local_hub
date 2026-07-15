<template>
  <footer class="footer">
    <div class="container footer__row">
      <div>
        <p class="footer__logo">LocalHub</p>
        <p class="footer__desc">서울의 생생한 정보를 나누는 익명 지역정보 커뮤니티</p>
      </div>
      <div class="footer__source">
        <p>이 서비스는 한국관광공사 Tour API(TourAPI 4.0) 데이터를 활용하였습니다.</p>
        <p>
          출처: 한국관광공사
          (<a href="https://www.data.go.kr/data/15101578/openapi.do" target="_blank" rel="noopener">data.go.kr</a>)
          · 라이선스: 공공누리 제3유형(출처표시·변경금지)
        </p>
        <p class="footer__copyright">ⓒ {{ year }} LocalHub</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
const year = new Date().getFullYear()
</script>

<style scoped>
.footer {
  background: var(--color-navy);
  color: rgba(255, 255, 255, 0.75);
  margin-top: var(--space-6);
}
.footer__row {
  padding: var(--space-5) var(--space-4);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-4);
}
.footer__logo {
  font-weight: 800;
  color: #fff;
  font-size: 1.05rem;
  margin-bottom: var(--space-1);
}
.footer__desc {
  font-size: var(--fs-sm);
}
.footer__source {
  font-size: var(--fs-xs);
  line-height: 1.7;
  max-width: 460px;
}
.footer__source a {
  color: var(--color-gold);
  text-decoration: underline;
}
.footer__copyright {
  margin-top: var(--space-2);
  opacity: 0.6;
}
</style>
