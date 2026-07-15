import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import CategoryListView from '../views/CategoryListView.vue'
import CategoryDetailView from '../views/CategoryDetailView.vue'
import MapView from '../views/MapView.vue'
import BoardListView from '../views/BoardListView.vue'
import BoardDetailView from '../views/BoardDetailView.vue'
import BoardFormView from '../views/BoardFormView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/category/:catId', component: CategoryListView, props: true },
  { path: '/category/:catId/:id', component: CategoryDetailView, props: true },
  { path: '/map', component: MapView },
  { path: '/board', component: BoardListView },
  { path: '/board/new', component: BoardFormView, props: { mode: 'create' } },
  { path: '/board/:id', component: BoardDetailView, props: true },
  { path: '/board/:id/edit', component: BoardFormView, props: (route) => ({ mode: 'edit', id: route.params.id }) },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
