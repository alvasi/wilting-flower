/**
 * The only file that talks to the server. Screens call these functions.
 * Locally VITE_API_BASE is empty and Vite proxies /rooms to the API.
 * On GitHub Pages, set VITE_API_BASE to the hosted API origin.
 */

import type { RoomState, SessionResponse } from '../types/room.ts'

const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? ''

function apiUrl(path: string): string {
  return `${API_BASE}${path}`
}

async function readError(res: Response): Promise<string> {
  try {
    const data: unknown = await res.json()
    if (
      data &&
      typeof data === 'object' &&
      'detail' in data &&
      typeof (data as { detail: unknown }).detail === 'string'
    ) {
      return (data as { detail: string }).detail
    }
  } catch {
    /* ignore parse errors */
  }
  return res.statusText || `Request failed (${res.status})`
}

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    throw new Error(await readError(res))
  }
  return (await res.json()) as T
}

function playerHeaders(playerId: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'X-Player-Id': playerId,
  }
}

export async function createRoom(playerName: string): Promise<SessionResponse> {
  const res = await fetch(apiUrl('/rooms'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_name: playerName }),
  })
  return parseJson<SessionResponse>(res)
}

export async function joinRoom(
  code: string,
  playerName: string,
): Promise<SessionResponse> {
  const res = await fetch(apiUrl(`/rooms/${encodeURIComponent(code)}/join`), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ player_name: playerName }),
  })
  return parseJson<SessionResponse>(res)
}

export async function getRoom(code: string, playerId: string): Promise<RoomState> {
  const res = await fetch(apiUrl(`/rooms/${encodeURIComponent(code)}`), {
    headers: { 'X-Player-Id': playerId },
  })
  return parseJson<RoomState>(res)
}

export async function setWord(
  code: string,
  playerId: string,
  word: string,
): Promise<RoomState> {
  const res = await fetch(apiUrl(`/rooms/${encodeURIComponent(code)}/word`), {
    method: 'POST',
    headers: playerHeaders(playerId),
    body: JSON.stringify({ word }),
  })
  return parseJson<RoomState>(res)
}

export async function guessLetter(
  code: string,
  playerId: string,
  letter: string,
): Promise<RoomState> {
  const res = await fetch(apiUrl(`/rooms/${encodeURIComponent(code)}/guesses`), {
    method: 'POST',
    headers: playerHeaders(playerId),
    body: JSON.stringify({ letter }),
  })
  return parseJson<RoomState>(res)
}

export async function startNextRound(
  code: string,
  playerId: string,
): Promise<RoomState> {
  const res = await fetch(apiUrl(`/rooms/${encodeURIComponent(code)}/rounds`), {
    method: 'POST',
    headers: playerHeaders(playerId),
  })
  return parseJson<RoomState>(res)
}
