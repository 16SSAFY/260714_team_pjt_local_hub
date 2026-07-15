const API_URL = 'https://api.openai.com/v1/chat/completions'
const DEFAULT_MODEL = 'gpt-4o-mini'
const REQUEST_TIMEOUT_MS = 30_000

export class OpenAIRequestError extends Error {
  constructor(message, code = 'OPENAI_REQUEST_FAILED') {
    super(message)
    this.name = 'OpenAIRequestError'
    this.code = code
  }
}

function normalizeMessages(messages) {
  return messages
    .filter((message) => ['user', 'assistant'].includes(message?.role) && message?.content)
    .map((message) => ({ role: message.role, content: String(message.content) }))
}

export async function ask(messages, systemPrompt) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  const model = import.meta.env.VITE_OPENAI_MODEL || DEFAULT_MODEL
  if (!apiKey) {
    throw new OpenAIRequestError('OpenAI API 키가 설정되지 않았습니다.', 'MISSING_API_KEY')
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...normalizeMessages(messages),
        ],
      }),
      signal: controller.signal,
    })

    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      const detail = payload?.error?.message || `OpenAI API 요청이 실패했습니다. (${response.status})`
      throw new OpenAIRequestError(detail, `HTTP_${response.status}`)
    }

    const content = payload?.choices?.[0]?.message?.content?.trim()
    if (!content) throw new OpenAIRequestError('챗봇 응답 내용이 비어 있습니다.', 'EMPTY_RESPONSE')
    return content
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new OpenAIRequestError('응답 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.', 'TIMEOUT')
    }
    if (error instanceof OpenAIRequestError) throw error
    throw new OpenAIRequestError('네트워크 오류로 챗봇에 연결하지 못했습니다.', 'NETWORK_ERROR')
  } finally {
    window.clearTimeout(timeout)
  }
}
