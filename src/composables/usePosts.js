import { ref } from 'vue'
import { storage } from '../services/storage.js'

// ARCHITECTURE.md §3-2 Post 타입 / §3-5 usePosts 시그니처
function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `post-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function normalizePost(post) {
  if (!post || typeof post !== 'object') return null

  const now = new Date().toISOString()
  return {
    id: String(post.id || createId()),
    title: String(post.title || ''),
    content: String(post.content || ''),
    password: String(post.password || ''),
    createdAt: String(post.createdAt || now),
    updatedAt: String(post.updatedAt || post.createdAt || now),
    views: Number.isFinite(Number(post.views)) ? Math.max(0, Number(post.views)) : 0,
    likes: Number.isFinite(Number(post.likes)) ? Math.max(0, Number(post.likes)) : 0,
    tags: Array.isArray(post.tags)
      ? [...new Set(post.tags.map((tag) => String(tag).trim()).filter(Boolean))]
      : [],
  }
}

const storedPosts = storage.getPosts()
const list = ref(Array.isArray(storedPosts) ? storedPosts.map(normalizePost).filter(Boolean) : [])

// 이전 버전 데이터에 선택 필드가 없을 수 있어 최초 로드 시 정규화 결과를 다시 저장한다.
storage.setPosts(list.value)

function persist() {
  return storage.setPosts(list.value)
}

function get(id) {
  return list.value.find((post) => post.id === String(id)) || null
}

function create({ title, content, password, tags = [] }) {
  const now = new Date().toISOString()
  const post = normalizePost({
    id: createId(),
    title: title.trim(),
    content: content.trim(),
    password,
    createdAt: now,
    updatedAt: now,
    views: 0,
    likes: 0,
    tags,
  })

  list.value = [post, ...list.value]
  persist()
  return post
}

function update(id, { title, content, tags = [] }, password) {
  const post = get(id)
  if (!post || post.password !== password) return false

  post.title = title.trim()
  post.content = content.trim()
  post.tags = [...new Set(tags.map((tag) => String(tag).trim()).filter(Boolean))]
  post.updatedAt = new Date().toISOString()
  list.value = [...list.value]
  persist()
  return true
}

function remove(id, password) {
  const post = get(id)
  if (!post || post.password !== password) return false

  list.value = list.value.filter((item) => item.id !== post.id)
  storage.removePostReferences(post.id)
  persist()
  return true
}

function incrementViews(id) {
  const post = get(id)
  if (!post) return false

  post.views = Math.max(0, Number(post.views) || 0) + 1
  list.value = [...list.value]
  persist()
  return true
}

function toggleLike(id) {
  const post = get(id)
  if (!post) return false

  const likedIds = storage.getLikes()
  const normalized = Array.isArray(likedIds) ? likedIds.map(String) : []
  const index = normalized.indexOf(post.id)

  if (index === -1) {
    normalized.push(post.id)
    post.likes = Math.max(0, Number(post.likes) || 0) + 1
  } else {
    normalized.splice(index, 1)
    post.likes = Math.max(0, (Number(post.likes) || 0) - 1)
  }

  storage.setLikes(normalized)
  list.value = [...list.value]
  persist()
  return normalized.includes(post.id)
}

function isLiked(id) {
  const likedIds = storage.getLikes()
  return Array.isArray(likedIds) && likedIds.map(String).includes(String(id))
}

function toggleBookmark(id) {
  if (!get(id)) return false

  const bookmarks = storage.getBookmarks()
  const normalized = Array.isArray(bookmarks) ? bookmarks.map(String) : []
  const postId = String(id)
  const index = normalized.indexOf(postId)

  if (index === -1) normalized.push(postId)
  else normalized.splice(index, 1)

  storage.setBookmarks(normalized)
  return normalized.includes(postId)
}

function isBookmarked(id) {
  const bookmarks = storage.getBookmarks()
  return Array.isArray(bookmarks) && bookmarks.map(String).includes(String(id))
}

function search(query) {
  const term = String(query || '').trim().toLowerCase()
  if (!term) return list.value

  return list.value.filter((post) => {
    const title = String(post.title || '').toLowerCase()
    const content = String(post.content || '').toLowerCase()
    const tags = Array.isArray(post.tags) ? post.tags : []

    return (
      title.includes(term) ||
      content.includes(term) ||
      tags.some((tag) => String(tag).toLowerCase().includes(term))
    )
  })
}

export function usePosts() {
  return {
    list,
    get,
    create,
    update,
    remove,
    incrementViews,
    toggleLike,
    isLiked,
    toggleBookmark,
    isBookmarked,
    search,
  }
}
