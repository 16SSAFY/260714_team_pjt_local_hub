// ARCHITECTURE.md §3-3 — localStorage 키 규약
// A(게시판) 소유. localStorage 접근 실패 시에도 화면이 멈추지 않도록 안전하게 처리한다.
const KEYS = {
  posts: 'localhub:posts',
  bookmarks: 'localhub:bookmarks',
  likes: 'localhub:likes',
}

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function read(key, fallback) {
  if (!canUseStorage()) return fallback

  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch (error) {
    console.error(`[storage] read 실패: ${key}`, error)
    return fallback
  }
}

function write(key, value) {
  if (!canUseStorage()) return false

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`[storage] write 실패: ${key}`, error)
    return false
  }
}

export const storage = {
  KEYS,
  getPosts: () => read(KEYS.posts, []),
  setPosts: (posts) => write(KEYS.posts, posts),
  getBookmarks: () => read(KEYS.bookmarks, []),
  setBookmarks: (ids) => write(KEYS.bookmarks, ids),
  getLikes: () => read(KEYS.likes, []),
  setLikes: (ids) => write(KEYS.likes, ids),
  removePostReferences(id) {
    const bookmarks = this.getBookmarks().filter((postId) => postId !== id)
    const likes = this.getLikes().filter((postId) => postId !== id)
    this.setBookmarks(bookmarks)
    this.setLikes(likes)
  },
}
