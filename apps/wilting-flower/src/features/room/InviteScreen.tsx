import { GameButton, OrchardPlant, RoomCodeDisplay } from '../../components/index.ts'
import type { RoomState } from '../../types/room.ts'
import { inviteUrl } from './roomHelpers.ts'
import styles from './Room.module.css'

export type InviteScreenProps = {
  room: RoomState
  error: string | null
  onLeave: () => void
}

export function InviteScreen({ room, error, onLeave }: InviteScreenProps) {
  async function shareInvite() {
    const link = inviteUrl(room.code)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Wilting Flower',
          text: `Join my room with code ${room.code}`,
          url: link,
        })
        return
      } catch {
        /* fall through to clipboard */
      }
    }
    await navigator.clipboard?.writeText(link)
  }

  return (
    <section className={styles.board} data-screen="invite">
      <header className={styles.topBar}>
        <p className={styles.brandMark}>Wilting Flower</p>
        <GameButton variant="ghost" type="button" onClick={onLeave}>
          Leave
        </GameButton>
      </header>
      <div className={styles.split}>
        <aside className={styles.artCol}>
          <OrchardPlant wrongGuesses={0} animateMisses={false} />
          <p className={styles.artNote}>
            The plant stays in full bloom until they join.
          </p>
        </aside>
        <div className={styles.copyCol}>
          <p className={styles.eyebrow}>Room open · waiting</p>
          <h2 className={styles.display}>
            Share this code
            <br />
            with a friend.
          </h2>
          <RoomCodeDisplay
            code={room.code}
            onCopy={() => {
              void navigator.clipboard?.writeText(room.code)
            }}
            onShare={() => {
              void shareInvite()
            }}
          />
          <p className={styles.soft}>
            Hosted by {room.host.name} · Guest has not joined yet
          </p>
        </div>
      </div>
      {error ? <p className={styles.error}>{error}</p> : null}
    </section>
  )
}
