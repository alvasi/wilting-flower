import { useEffect, useState } from 'react'
import { getRoom } from '../../api/rooms.ts'
import type { RoomState } from '../../types/room.ts'

const POLL_MS = 1000

export type UseRoomSessionArgs = {
  code: string
  playerId: string
}

export function useRoomSession({ code, playerId }: UseRoomSessionArgs) {
  const [room, setRoom] = useState<RoomState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function refresh() {
      try {
        const next = await getRoom(code, playerId)
        if (!cancelled) {
          setRoom(next)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load room')
        }
      }
    }

    void refresh()
    const id = window.setInterval(() => {
      void refresh()
    }, POLL_MS)

    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [code, playerId])

  async function run(action: () => Promise<RoomState>) {
    setBusy(true)
    setError(null)
    try {
      const next = await action()
      setRoom(next)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Move failed')
    } finally {
      setBusy(false)
    }
  }

  return {
    room,
    setRoom,
    error,
    setError,
    busy,
    setBusy,
    run,
  }
}
