import { toApiError } from './api.js'

interface AntiforgeryTokenResponse {
  requestToken: string
}

/**
 * Единый кеш antiforgery-токена для всех API-клиентов. Токен привязан к
 * identity, поэтому при входе/выходе кеш сбрасывается через
 * `resetAntiforgeryToken`, а при 400 — чтобы следующий запрос получил
 * свежую пару cookie + токен.
 */
let requestToken: string | null = null
let tokenRequest: Promise<string> | null = null

async function fetchRequestToken(): Promise<string> {
  const response = await fetch('/api/auth/antiforgery-token', {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw await toApiError(response, 'Не удалось получить antiforgery-токен.')
  }

  const body = (await response.json()) as AntiforgeryTokenResponse

  if (!body.requestToken) {
    throw new Error('API вернул пустой antiforgery-токен.')
  }

  requestToken = body.requestToken

  return requestToken
}

/** Возвращает кешированный токен или запрашивает новый (без дублей in-flight). */
export function getAntiforgeryToken(): Promise<string> {
  if (requestToken) {
    return Promise.resolve(requestToken)
  }

  tokenRequest ??= fetchRequestToken().catch((error: unknown) => {
    tokenRequest = null
    throw error
  })

  return tokenRequest
}

/** Сбрасывает кеш: следующий mutating-запрос получит свежий токен. */
export function resetAntiforgeryToken(): void {
  requestToken = null
  tokenRequest = null
}
