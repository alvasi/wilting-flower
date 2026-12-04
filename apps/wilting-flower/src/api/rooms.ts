/**
 * The only file that talks to the server. Screens call these functions.
 * Locally VITE_API_BASE is empty and Vite proxies /rooms to the API.
 * Production builds load VITE_API_BASE from .env.production (Render URL).
 */

import type { RoomState, SessionResponse } from '../types/room.ts'

export function resolveApiBase(raw: string | undefined): string {
  return (raw ?? '').trim().replace(/\/$/, '')
}

export function apiUrl(path: string, base = resolveApiBase(import.meta.env.VITE_API_BASE)): string {
  if (!path.startsWith('/')) {
    throw new Error(`api path must start with / (got ${path})`)
  }
  return `${base}${path}`
}

function detailMessage(detail: unknown): string | null {
  if (typeof detail === 'string' && detail.trim()) {
    return detail.trim()
  }
  if (Array.isArray(detail)) {
    const parts = detail
      .map((item) => {
        if (!item || typeof item !== 'object') return null
        const msg = (item as { msg?: unknown }).msg
        if (typeof msg !== 'string' || !msg.trim()) return null
        return msg.replace(/^Value error,\s*/i, '').trim()
      })
      .filter((part): part is string => Boolean(part))
    if (parts.length) return parts.join(' · ')
  }
  return null
}

export function formatApiError(status: number, bodyText: string): string {
  const trimmed = bodyText.trim()
  if (trimmed) {
    try {
      const data: unknown = JSON.parse(trimmed)
      if (data && typeof data === 'object' && 'detail' in data) {
        const fromDetail = detailMessage((data as { detail: unknown }).detail)
        if (fromDetail) return fromDetail
      }
    } catch {
      /* not JSON — fall through */
    }
  }

  if (status === 404 || status === 405) {
    return 'Could not reach the game API from this site. The production build may be missing VITE_API_BASE.'
  }
  if (status >= 500) {
    return 'The game server had a problem. Try again in a moment.'
  }
  return trimmed.slice(0, 160) || `Request failed (${status})`
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(apiUrl(path), init)
  } catch {
    throw new Error(
      'Could not reach the game server. Check your connection (Render free tier may be waking up).',
    )
  }

  const text = await res.text()
  if (!res.ok) {
    throw new Error(formatApiError(res.status, text))
  }
  if (!text) {
    throw new Error('Empty response from the game server')
  }
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error('Game server returned invalid JSON')
  }
}

function playerHeaders(playerId: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'X-Player-Id': playerId,
  }
}

export async function createRoom(playerName: string): Promise<SessionResponse> {
  return request<SessionResponse>('/rooms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_name: playerName }),
  })
}

export async function joinRoom(
  code: string,
  playerName: string,
): Promise<SessionResponse> {
  return request<SessionResponse>(`/rooms/${encodeURIComponent(code)}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_name: playerName }),
  })
}

export async function getRoom(code: string, playerId: string): Promise<RoomState> {
  return request<RoomState>(`/rooms/${encodeURIComponent(code)}`, {
    headers: { 'X-Player-Id': playerId },
  })
}

export async function setWord(
  code: string,
  playerId: string,
  word: string,
): Promise<RoomState> {
  return request<RoomState>(`/rooms/${encodeURIComponent(code)}/word`, {
    method: 'POST',
    headers: playerHeaders(playerId),
    body: JSON.stringify({ word }),
  })
}

export async function guessLetter(
  code: string,
  playerId: string,
  letter: string,
): Promise<RoomState> {
  return request<RoomState>(`/rooms/${encodeURIComponent(code)}/guesses`, {
    method: 'POST',
    headers: playerHeaders(playerId),
    body: JSON.stringify({ letter }),
  })
}

export async function startNextRound(
  code: string,
  playerId: string,
): Promise<RoomState> {
  return request<RoomState>(`/rooms/${encodeURIComponent(code)}/rounds`, {
    method: 'POST',
    headers: playerHeaders(playerId),
  })
}

export async function requestHint(
  code: string,
  playerId: string,
): Promise<RoomState> {
  return request<RoomState>(`/rooms/${encodeURIComponent(code)}/hint-request`, {
    method: 'POST',
    headers: playerHeaders(playerId),
  })
}

export async function setHintTyping(
  code: string,
  playerId: string,
  typing: boolean,
): Promise<RoomState> {
  return request<RoomState>(`/rooms/${encodeURIComponent(code)}/hint-typing`, {
    method: 'POST',
    headers: playerHeaders(playerId),
    body: JSON.stringify({ typing }),
  })
}

export async function sendHint(
  code: string,
  playerId: string,
  text: string,
): Promise<RoomState> {
  return request<RoomState>(`/rooms/${encodeURIComponent(code)}/hint`, {
    method: 'POST',
    headers: playerHeaders(playerId),
    body: JSON.stringify({ text }),
  })
}
