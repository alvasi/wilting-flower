import type { RoomState } from '../../types/room.ts'

export function inviteUrl(code: string) {
  const url = new URL(window.location.href)
  url.searchParams.set('code', code)
  return url.toString()
}

export function setterName(room: RoomState): string {
  const id = room.current_round?.setter_id
  if (!id) return 'Friend'
  if (room.host.id === id) return room.host.name
  return room.guest?.name ?? 'Friend'
}
