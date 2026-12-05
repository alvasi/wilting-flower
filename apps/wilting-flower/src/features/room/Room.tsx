import { GameButton } from '../../components/index.ts'
import { InviteScreen } from './InviteScreen.tsx'
import { PlayScreen } from './PlayScreen.tsx'
import { RoundOverScreen } from './RoundOverScreen.tsx'
import { SetterWordScreen } from './SetterWordScreen.tsx'
import styles from './Room.module.css'
import { useRoomSession } from './useRoomSession.ts'

export type RoomProps = {
  code: string
  playerId: string
  onLeave: () => void
}

export function Room({ code, playerId, onLeave }: RoomProps) {
  const {
    room,
    setRoom,
    error,
    setError,
    busy,
    setBusy,
    run,
  } = useRoomSession({ code, playerId })

  if (!room) {
    return (
      <section className={styles.root}>
        <p>Loading room…</p>
        {error ? <p className={styles.error}>{error}</p> : null}
        <GameButton variant="ghost" type="button" onClick={onLeave}>
          Leave
        </GameButton>
      </section>
    )
  }

  const round = room.current_round
  const phase = round?.phase
  const isSetter = room.your_role === 'setter'
  const waitingForOpponent = room.status === 'waiting'
  const awaitingWord = phase === 'awaiting_word'
  const roundOver = phase === 'guesser_won' || phase === 'setter_won'

  if (waitingForOpponent) {
    return <InviteScreen room={room} error={error} onLeave={onLeave} />
  }

  if (roundOver) {
    return (
      <RoundOverScreen
        room={room}
        code={code}
        playerId={playerId}
        busy={busy}
        error={error}
        onLeave={onLeave}
        run={run}
      />
    )
  }

  if (isSetter && awaitingWord) {
    return (
      <SetterWordScreen
        room={room}
        code={code}
        playerId={playerId}
        busy={busy}
        error={error}
        setBusy={setBusy}
        setError={setError}
        setRoom={setRoom}
      />
    )
  }

  return (
    <PlayScreen
      room={room}
      code={code}
      playerId={playerId}
      busy={busy}
      error={error}
      onLeave={onLeave}
      run={run}
    />
  )
}
