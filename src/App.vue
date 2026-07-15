<template>
  <AppHeader />
  <main>
    <router-view />
  </main>
  <AppFooter />
  <ChatWidget />
</template>

<script setup>
import AppHeader from './components/common/AppHeader.vue'
import AppFooter from './components/common/AppFooter.vue'
import ChatWidget from './components/chat/ChatWidget.vue'
</script>

<style>
main {
  min-height: calc(100vh - var(--header-h) - 220px);
}
</style>
