import { describe, expect, it } from 'vitest'
import { apiUrl, formatApiError, resolveApiBase } from './rooms.ts'

describe('resolveApiBase', () => {
  it('strips trailing slashes and whitespace', () => {
    expect(resolveApiBase(' https://api.example.com/ ')).toBe('https://api.example.com')
  })

  it('allows empty base for local Vite proxy', () => {
    expect(resolveApiBase(undefined)).toBe('')
    expect(resolveApiBase('')).toBe('')
  })
})

describe('apiUrl', () => {
  it('prefixes the API base in production-style configs', () => {
    expect(apiUrl('/rooms', 'https://wilting-flower-api.onrender.com')).toBe(
      'https://wilting-flower-api.onrender.com/rooms',
    )
  })

  it('keeps relative paths when base is empty (dev proxy)', () => {
    expect(apiUrl('/rooms', '')).toBe('/rooms')
  })
})

describe('formatApiError', () => {
  it('prefers FastAPI detail strings', () => {
    expect(formatApiError(400, '{"detail":"room is full"}')).toBe('room is full')
  })

  it('explains Pages hitting itself when API base is missing', () => {
    expect(formatApiError(405, '<html>405 Not Allowed</html>')).toMatch(/VITE_API_BASE/)
    expect(formatApiError(404, 'Not Found')).toMatch(/VITE_API_BASE/)
  })

  it('surfaces server failures clearly', () => {
    expect(formatApiError(502, 'Bad Gateway')).toMatch(/game server/i)
  })
})
