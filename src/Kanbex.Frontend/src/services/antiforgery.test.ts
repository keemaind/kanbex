import { afterEach, describe, expect, it, jest } from '@jest/globals'

const originalFetch = globalThis.fetch

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

interface FetchCall {
  url: string
  init?: RequestInit
}

function stubFetch(failUrls: ReadonlySet<string> = new Set()): FetchCall[] {
  const calls: FetchCall[] = []
  let tokenCounter = 0

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)

    calls.push({ url, init })

    if (url === '/api/auth/antiforgery-token') {
      tokenCounter += 1

      return jsonResponse({ requestToken: `token-${tokenCounter}` })
    }

    if (failUrls.has(url)) {
      return jsonResponse({ title: 'Bad request', status: 400 }, 400)
    }

    return jsonResponse({
      id: 'user-1',
      displayName: 'Студент',
      email: 'student@kanbex.local',
      avatarUrl: null,
    })
  }) as typeof fetch

  return calls
}

async function importClients() {
  jest.resetModules()

  const authApi = await import('./authApi.js')
  const boardsApi = await import('./boardsApi.js')

  return { authApi, boardsApi }
}

function csrfToken(call: FetchCall): string | undefined {
  return (call.init?.headers as Record<string, string> | undefined)?.['X-CSRF-TOKEN']
}

function tokenFetches(calls: FetchCall[]): FetchCall[] {
  return calls.filter((call) => call.url === '/api/auth/antiforgery-token')
}

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('единый antiforgery-кеш', () => {
  it('кеширует один токен для authApi и boardsApi', async () => {
    const calls = stubFetch()
    const { authApi, boardsApi } = await importClients()

    await boardsApi.createBoard('Доска')
    await authApi.updateDisplayName('Новое имя')
    await boardsApi.createBoard('Ещё доска')

    expect(tokenFetches(calls)).toHaveLength(1)

    for (const call of calls.filter((item) => item.url !== '/api/auth/antiforgery-token')) {
      expect(csrfToken(call)).toBe('token-1')
    }
  })

  it('после login следующий mutating-запрос boardsApi получает свежий токен', async () => {
    const calls = stubFetch()
    const { authApi, boardsApi } = await importClients()

    await authApi.login({ email: 'student@kanbex.local', password: 'Student1' })
    await boardsApi.createBoard('Доска')

    expect(tokenFetches(calls)).toHaveLength(2)
    const createCall = calls.find((call) => call.url === '/api/boards')

    expect(csrfToken(createCall!)).toBe('token-2')
  })

  it('после logout следующий mutating-запрос authApi получает свежий токен', async () => {
    const calls = stubFetch()
    const { authApi } = await importClients()

    await authApi.login({ email: 'student@kanbex.local', password: 'Student1' })
    await authApi.logout()
    await authApi.updateDisplayName('После выхода')

    expect(tokenFetches(calls)).toHaveLength(3)
    const logoutCall = calls.find((call) => call.url === '/api/auth/logout')
    const displayNameCall = calls.find((call) => call.url === '/api/auth/display-name')

    expect(csrfToken(logoutCall!)).toBe('token-2')
    expect(csrfToken(displayNameCall!)).toBe('token-3')
  })

  it('400 от boardsApi сбрасывает общий кеш и для authApi', async () => {
    const calls = stubFetch(new Set(['/api/boards']))
    const { authApi, boardsApi } = await importClients()

    await expect(boardsApi.createBoard('Доска')).rejects.toMatchObject({ status: 400 })
    await authApi.updateDisplayName('Новое имя')

    expect(tokenFetches(calls)).toHaveLength(2)
    const displayNameCall = calls.find((call) => call.url === '/api/auth/display-name')

    expect(csrfToken(displayNameCall!)).toBe('token-2')
  })
})
