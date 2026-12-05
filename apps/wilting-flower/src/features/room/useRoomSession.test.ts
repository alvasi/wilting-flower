/** @vitest-environment jsdom */

import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RoomState } from '../../types/room.ts'
import { useRoomSession } from './useRoomSession.ts'

vi.mock('../../api/rooms.ts', () => ({
  getRoom: vi.fn(),
}))

import { getRoom } from '../../api/rooms.ts'

const getRoomMock = vi.mocked(getRoom)

function sampleRoom(overrides: Partial<RoomState> = {}): RoomState {
  return {
    code: 'ABCD',
    game_id: 'wilting-flower',
    status: 'waiting',
    host: { id: 'host-1', name: 'Maya', wins: 0 },
    guest: null,
    you_are: 'host',
    your_role: null,
    current_round: null,
    ...overrides,
  }
}

describe('useRoomSession', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    getRoomMock.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('loads room on mount', async () => {
    const room = sampleRoom()
    getRoomMock.mockResolvedValue(room)

    const { result } = renderHook(() =>
      useRoomSession({ code: 'ABCD', playerId: 'host-1' }),
    )

    await waitFor(() => {
      expect(result.current.room).toEqual(room)
    })
    expect(result.current.error).toBeNull()
    expect(getRoomMock).toHaveBeenCalledWith('ABCD', 'host-1')
  })

  it('updates room on poll', async () => {
    const first = sampleRoom({ status: 'waiting' })
    const second = sampleRoom({
      status: 'playing',
      guest: { id: 'guest-1', name: 'Leo', wins: 0 },
    })
    getRoomMock.mockResolvedValueOnce(first).mockResolvedValue(second)

    const { result } = renderHook(() =>
      useRoomSession({ code: 'ABCD', playerId: 'host-1' }),
    )

    await waitFor(() => {
      expect(result.current.room?.status).toBe('waiting')
    })

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })

    await waitFor(() => {
      expect(result.current.room?.status).toBe('playing')
    })
  })

  it('run success updates room and clears busy', async () => {
    const initial = sampleRoom()
    const afterMove = sampleRoom({
      status: 'playing',
      guest: { id: 'guest-1', name: 'Leo', wins: 0 },
    })
    getRoomMock.mockResolvedValue(initial)

    const { result } = renderHook(() =>
      useRoomSession({ code: 'ABCD', playerId: 'host-1' }),
    )

    await waitFor(() => {
      expect(result.current.room).not.toBeNull()
    })

    await act(async () => {
      await result.current.run(async () => afterMove)
    })

    expect(result.current.room).toEqual(afterMove)
    expect(result.current.busy).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('run failure sets error and clears busy', async () => {
    getRoomMock.mockResolvedValue(sampleRoom())

    const { result } = renderHook(() =>
      useRoomSession({ code: 'ABCD', playerId: 'host-1' }),
    )

    await waitFor(() => {
      expect(result.current.room).not.toBeNull()
    })

    await act(async () => {
      await result.current.run(async () => {
        throw new Error('room is full')
      })
    })

    expect(result.current.error).toBe('room is full')
    expect(result.current.busy).toBe(false)
  })
})
