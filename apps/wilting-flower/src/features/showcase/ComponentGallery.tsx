/**
 * Design-time gallery for custom UI components.
 * Not wired to the room API — use this to review art slots and controls.
 */

import { useState } from 'react'
import {
  GameButton,
  LetterKeyboard,
  MaskedWord,
  OrchardPlant,
  OrientationBar,
  RoomCodeDisplay,
  ScoreBoard,
  TextField,
} from '../../components/index.ts'
import styles from './ComponentGallery.module.css'

export function ComponentGallery() {
  const [wrong, setWrong] = useState(2)
  const [guessed, setGuessed] = useState<string[]>(['A', 'E', 'R', 'S'])
  const [name, setName] = useState('Maya')

  return (
    <section className={styles.root} aria-labelledby="gallery-title">
      <header className={styles.header}>
        <h2 id="gallery-title">Custom components</h2>
        <p>
          Scaffold for Wilting Flower. Replace orchard stage SVGs under{' '}
          <code>src/assets/flower/</code>. Wire these into lobby and room screens next.
        </p>
      </header>

      <div className={styles.block}>
        <h3>OrchardPlant + sprite stand-ins</h3>
        <p className={styles.note}>
          Each miss plays <code>flower-drop.png</code> (or <code>flower-wilt.png</code> on
          the last miss), then swaps the stage still. Replace sheets under{' '}
          <code>src/assets/flower/</code> — keep <code>sprites.ts</code> /{' '}
          <code>sprites.json</code> in sync.
        </p>
        <OrchardPlant wrongGuesses={wrong} showCaption />
        <div className={styles.row}>
          <GameButton
            variant="secondary"
            type="button"
            onClick={() => setWrong((w) => Math.max(0, w - 1))}
          >
            Restore flower
          </GameButton>
          <GameButton
            variant="secondary"
            type="button"
            onClick={() => setWrong((w) => Math.min(6, w + 1))}
          >
            Drop flower
          </GameButton>
          <GameButton variant="ghost" type="button" onClick={() => setWrong(6)}>
            Full wilt
          </GameButton>
        </div>
      </div>

      <div className={styles.block}>
        <h3>OrientationBar</h3>
        <OrientationBar role="guesser" opponentName="Maya" />
      </div>

      <div className={styles.block}>
        <h3>MaskedWord</h3>
        <MaskedWord maskedWord="O_C_A_D" />
      </div>

      <div className={styles.block}>
        <h3>LetterKeyboard</h3>
        <LetterKeyboard
          guessedLetters={guessed}
          onGuess={(letter) =>
            setGuessed((prev) => (prev.includes(letter) ? prev : [...prev, letter]))
          }
        />
        <GameButton variant="ghost" type="button" onClick={() => setGuessed([])}>
          Reset keys
        </GameButton>
      </div>

      <div className={styles.block}>
        <h3>RoomCodeDisplay · TextField · GameButton · ScoreBoard</h3>
        <RoomCodeDisplay
          code="K7MP"
          onCopy={() => {
            void navigator.clipboard?.writeText('K7MP')
          }}
        />
        <TextField
          label="Display name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          hint="Shown to your opponent"
        />
        <div className={styles.row}>
          <GameButton type="button">Create a room</GameButton>
          <GameButton variant="secondary" type="button">
            Join a room
          </GameButton>
          <GameButton variant="ghost" type="button">
            Leave
          </GameButton>
        </div>
        <ScoreBoard
          players={[
            { name: 'Maya', wins: 0, seat: 'host' },
            { name: 'Leo', wins: 1, seat: 'guest', active: true },
          ]}
        />
      </div>
    </section>
  )
}
