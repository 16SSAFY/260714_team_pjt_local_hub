<template>
  <header class="header">
    <div class="container header__row">
      <RouterLink to="/" class="logo">
        Local<span class="logo__accent">Hub</span>
      </RouterLink>

      <nav class="nav" :class="{ 'is-open': menuOpen }">
        <RouterLink
          v-for="cat in categories"
          :key="cat.id"
          :to="`/category/${cat.id}`"
          class="nav__link"
          @click="menuOpen = false"
        >
          {{ cat.label }}
        </RouterLink>
        <span class="nav__divider" aria-hidden="true" />
        <RouterLink to="/map" class="nav__link" @click="menuOpen = false">서울 지도</RouterLink>
        <RouterLink to="/board" class="nav__link" @click="menuOpen = false">커뮤니티</RouterLink>
      </nav>

      <div class="header__actions">
        <button class="icon-btn" aria-label="커뮤니티 검색" @click="goSearch">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
        <button class="icon-btn hamburger" aria-label="메뉴 열기" @click="menuOpen = !menuOpen">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { categories } from '../../data/categories'

const router = useRouter()
const menuOpen = ref(false)

function goSearch() {
  menuOpen.value = false
  router.push('/board?q=')
}
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 40;
  height: var(--header-h);
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
}

.header__row {
  height: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.logo {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--color-text);
  white-space: nowrap;
}
.logo__accent {
  color: var(--color-primary);
}

.nav {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex: 1;
  overflow-x: auto;
}
.nav__link {
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--color-muted);
  white-space: nowrap;
  padding: 8px 2px;
  border-bottom: 2px solid transparent;
  transition: color 0.15s ease, border-color 0.15s ease;
}
.nav__link:hover,
.nav__link.router-link-active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}
.nav__divider {
  width: 1px;
  height: 16px;
  background: var(--color-border);
  flex-shrink: 0;
}

.header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--color-text);
}
.icon-btn:hover {
  background: var(--color-surface);
}
.hamburger {
  display: none;
}

@media (max-width: 860px) {
  .nav {
    position: fixed;
    top: var(--header-h);
    left: 0;
    right: 0;
    background: var(--color-bg);
    border-bottom: 1px solid var(--color-border);
    flex-direction: column;
    align-items: flex-start;
    padding: var(--space-3) var(--space-4);
    transform: translateY(-8px);
    opacity: 0;
    pointer-events: none;
    transition: all 0.15s ease;
  }
  .nav.is-open {
    transform: translateY(0);
    opacity: 1;
    pointer-events: auto;
  }
  .nav__divider {
    display: none;
  }
  .hamburger {
    display: inline-flex;
  }
}
</style>
