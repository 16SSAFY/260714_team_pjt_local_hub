import { readonly, ref } from 'vue'
import { ask } from '../services/openai.js'
import { useTourData } from './useTourData.js'
import { usePosts } from './usePosts.js'
import { categories } from '../data/categories.js'

const WELCOME_MESSAGE = {
  role: 'assistant',
  content: '안녕하세요! LocalHub 챗봇입니다. 서울의 관광지, 문화시설, 축제, 쇼핑, 숙박, 여행코스를 물어보세요.',
}

const messages = ref([{ ...WELCOME_MESSAGE }])
const loading = ref(false)
const lastError = ref('')

const CATEGORY_KEYWORDS = {
  tourist: ['관광', '명소', '가볼', '공원', '궁', '데이트'],
  leports: ['레포츠', '스포츠', '액티비티', '운동', '체험'],
  culture: ['문화', '박물관', '미술관', '전시', '공연', '극장'],
  shopping: ['쇼핑', '시장', '백화점', '거리', '아울렛'],
  stay: ['숙박', '호텔', '게스트하우스', '숙소', '잠잘'],
  course: ['코스', '여행코스', '일정', '동선', '하루'],
  festival: ['축제', '행사', '페스티벌', '공연행사'],
}

const STOP_WORDS = new Set([
  '서울', '추천', '추천해줘', '알려줘', '어디', '무엇', '뭐', '있는', '있어', '정보', '장소',
  '관광지', '문화시설', '쇼핑', '숙박', '레포츠', '여행코스', '축제', '행사', '게시글', '게시판',
])

function unique(items) {
  return [...new Set(items)]
}

function tokenize(text) {
  return unique(
    String(text)
      .toLocaleLowerCase('ko-KR')
      .replace(/[^0-9a-zA-Z가-힣\s]/g, ' ')
      .split(/\s+/)
      .map((token) => token.trim())
      .filter((token) => token.length >= 2 && !STOP_WORDS.has(token))
  )
}

function detectCategories(text) {
  const matched = categories
    .filter((category) => (CATEGORY_KEYWORDS[category.id] || []).some((keyword) => text.includes(keyword)))
    .map((category) => category.id)

  if (matched.length) return matched.slice(0, 2)
  if (/추천|가볼|여행|데이트|나들이/.test(text)) return ['tourist', 'culture', 'festival']
  return []
}

function rankItems(items, tokens) {
  if (!tokens.length) return items
  return [...items].sort((a, b) => {
    const aText = `${a.title || ''} ${a.addr1 || ''} ${a.addr2 || ''}`.toLocaleLowerCase('ko-KR')
    const bText = `${b.title || ''} ${b.addr1 || ''} ${b.addr2 || ''}`.toLocaleLowerCase('ko-KR')
    const aScore = tokens.reduce((score, token) => score + (aText.includes(token) ? 1 : 0), 0)
    const bScore = tokens.reduce((score, token) => score + (bText.includes(token) ? 1 : 0), 0)
    return bScore - aScore
  })
}

function findRelevantPosts(text) {
  const { search, list } = usePosts()
  const tokens = tokenize(text)
  const found = []
  const seen = new Set()

  const candidates = tokens.length ? tokens.flatMap((token) => search(token)) : list.value
  for (const post of candidates) {
    if (!post || seen.has(post.id)) continue
    seen.add(post.id)
    found.push(post)
    if (found.length >= 5) break
  }
  return found
}

async function buildContext(text) {
  const { loadCategory } = useTourData()
  const tokens = tokenize(text)
  const categoryIds = detectCategories(text)
  const blocks = []

  for (const catId of categoryIds) {
    const category = categories.find((item) => item.id === catId)
    const items = await loadCategory(catId)
    const selected = rankItems(items, tokens).slice(0, 6)
    const lines = selected.map((item) => {
      const address = [item.addr1, item.addr2].filter(Boolean).join(' ') || '주소 미제공'
      return `- ${item.title} | ${address}${item.tel ? ` | ${item.tel}` : ''}`
    })
    blocks.push(`[${category?.label || catId} 데이터]\n${lines.length ? lines.join('\n') : '- 관련 데이터 없음'}`)
  }

  if (/게시글|게시판|커뮤니티|후기|글/.test(text)) {
    const posts = findRelevantPosts(text)
    const lines = posts.map((post) => {
      const summary = String(post.content || '').replace(/\s+/g, ' ').slice(0, 80)
      return `- ${post.title}${summary ? ` | ${summary}` : ''}`
    })
    blocks.push(`[커뮤니티 게시글]\n${lines.length ? lines.join('\n') : '- 관련 게시글 없음'}`)
  }

  if (!blocks.length) {
    blocks.push('[서비스 범위]\n- 서울 관광지, 레포츠, 문화시설, 쇼핑, 숙박, 여행코스, 축제공연행사 데이터와 브라우저에 저장된 커뮤니티 게시글을 안내할 수 있음')
  }

  return blocks.join('\n\n')
}

function createSystemPrompt(context) {
  return [
    '당신은 서울 지역정보 커뮤니티 LocalHub의 한국어 안내 챗봇입니다.',
    '아래 제공 컨텍스트 안에서만 답하고, 없는 사실이나 일정은 추측하지 마세요.',
    '장소 추천은 가능한 경우 장소명과 주소를 짧은 목록으로 제시하세요.',
    '공공데이터 원본에 날짜 정보가 없으면 정확한 일정이라고 단정하지 마세요.',
    '음식점·맛집 데이터는 보유하지 않으므로 관련 질문에는 데이터 미보유를 명확히 안내하세요.',
    '커뮤니티 게시글은 현재 브라우저 localStorage에 저장된 글만 검색된다는 점을 필요할 때 안내하세요.',
    '답변은 간결하고 친절하게 작성하세요.',
    '',
    context,
  ].join('\n')
}

async function send(text) {
  const content = String(text || '').trim()
  if (!content || loading.value) return

  messages.value.push({ role: 'user', content })
  lastError.value = ''

  if (/맛집|음식점|식당|카페/.test(content)) {
    messages.value.push({
      role: 'assistant',
      content: '현재 LocalHub가 제공받은 서울 데이터에는 음식점·맛집 정보가 포함되어 있지 않습니다. 관광지, 문화시설, 쇼핑, 숙박, 여행코스 또는 축제 정보는 안내해드릴 수 있어요.',
    })
    return
  }

  loading.value = true
  try {
    const context = await buildContext(content)
    const reply = await ask(messages.value.slice(-10), createSystemPrompt(context))
    messages.value.push({ role: 'assistant', content: reply })
  } catch (error) {
    lastError.value = error.message || '챗봇 응답 중 오류가 발생했습니다.'
    const message = error.code === 'MISSING_API_KEY'
      ? 'OpenAI API 키가 설정되지 않아 답변을 생성할 수 없습니다. 프로젝트의 .env 파일에 VITE_OPENAI_API_KEY를 설정해주세요.'
      : `${lastError.value} 잠시 후 다시 질문해주세요.`
    messages.value.push({ role: 'assistant', content: message })
  } finally {
    loading.value = false
  }
}

function reset() {
  messages.value = [{ ...WELCOME_MESSAGE }]
  lastError.value = ''
}

export function useChat() {
  return {
    messages: readonly(messages),
    loading: readonly(loading),
    lastError: readonly(lastError),
    send,
    reset,
  }
}
