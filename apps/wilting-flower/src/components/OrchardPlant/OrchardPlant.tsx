/**
 * Visual miss meter for Wilting Flower.
 * wrongGuesses 0–5: orchard flowers drop one by one.
 * wrongGuesses >= maxWrong (default 6): entire plant wilted art.
 *
 * When wrongGuesses increases, a sprite-sheet stand-in plays (drop, or wilt
 * on the final miss), then the stage still swaps. Replace PNGs in
 * src/assets/flower/ — see README + sprites.json.
 */

import { useEffect, useRef, useState } from 'react'
import stage0 from '../../assets/flower/flower-stage-0.svg'
import stage1 from '../../assets/flower/flower-stage-1.svg'
import stage2 from '../../assets/flower/flower-stage-2.svg'
import stage3 from '../../assets/flower/flower-stage-3.svg'
import stage4 from '../../assets/flower/flower-stage-4.svg'
import stage5 from '../../assets/flower/flower-stage-5.svg'
import stage6 from '../../assets/flower/flower-stage-6.svg'
import {
  FLOWER_DROP_SHEET,
  FLOWER_WILT_SHEET,
} from '../../assets/flower/sprites.ts'
import { SpriteSheetPlayer } from '../SpriteSheetPlayer/SpriteSheetPlayer.tsx'
import styles from './OrchardPlant.module.css'

const STAGE_ART = [stage0, stage1, stage2, stage3, stage4, stage5, stage6] as const

type PendingAnim = 'drop' | 'wilt' | null

export type OrchardPlantProps = {
  wrongGuesses: number
  maxWrong?: number
  /** Play drop/wilt sprite when wrongGuesses increases. Default true. */
  animateMisses?: boolean
  /** Show bloom/miss caption under the plant. Default false for product UI. */
  showCaption?: boolean
  className?: string
  onMissAnimationComplete?: () => void
}

export function OrchardPlant({
  wrongGuesses,
  maxWrong = 6,
  animateMisses = true,
  showCaption = false,
  className,
  onMissAnimationComplete,
}: OrchardPlantProps) {
  const target = Math.min(Math.max(wrongGuesses, 0), maxWrong)
  const [displayStage, setDisplayStage] = useState(target)
  const [pending, setPending] = useState<PendingAnim>(null)
  const prevTarget = useRef(target)
  const completeRef = useRef(onMissAnimationComplete)
  completeRef.current = onMissAnimationComplete

  useEffect(() => {
    const prev = prevTarget.current
    prevTarget.current = target

    if (!animateMisses) {
      setPending(null)
      setDisplayStage(target)
      return
    }

    if (target === prev) return

    if (target < prev) {
      // Restoring blooms (gallery / undo) — snap, no reverse anim yet.
      setPending(null)
      setDisplayStage(target)
      return
    }

    // Miss: hold previous plant still, play motion, then reveal new stage.
    setDisplayStage(prev)
    setPending(target >= maxWrong ? 'wilt' : 'drop')
  }, [target, maxWrong, animateMisses])

  const stageIndex = Math.min(displayStage, STAGE_ART.length - 1)
  const src = STAGE_ART[stageIndex]
  const wilted = displayStage >= maxWrong && pending === null
  const bloomsLeft = Math.max(maxWrong - displayStage, 0)
  const sheet = pending === 'wilt' ? FLOWER_WILT_SHEET : FLOWER_DROP_SHEET

  function finishAnim() {
    setPending(null)
    setDisplayStage(target)
    completeRef.current?.()
  }

  return (
    <figure
      className={[styles.root, className].filter(Boolean).join(' ')}
      data-stage={stageIndex}
      data-wilted={wilted ? 'true' : 'false'}
      data-animating={pending ? pending : 'false'}
    >
      <div className={styles.stage}>
        <img
          className={styles.art}
          src={src}
          alt={
            wilted
              ? 'Orchard plant wilted — no guesses left'
              : `Orchard plant with ${bloomsLeft} flower${bloomsLeft === 1 ? '' : 's'} left`
          }
          draggable={false}
        />
        {pending ? (
          <SpriteSheetPlayer
            className={styles.fx}
            src={sheet.src}
            frameWidth={sheet.frameWidth}
            frameHeight={sheet.frameHeight}
            frameCount={sheet.frameCount}
            fps={sheet.fps}
            columns={sheet.columns}
            playing
            aria-label={pending === 'wilt' ? 'Plant wilting' : 'Flower falling'}
            onComplete={finishAnim}
          />
        ) : null}
      </div>
      {showCaption ? (
        <figcaption className={styles.caption}>
          {wilted
            ? 'Plant wilted'
            : pending
              ? pending === 'wilt'
                ? 'Wilting…'
                : 'Flower dropping…'
              : `${bloomsLeft} bloom${bloomsLeft === 1 ? '' : 's'} left`}
          <span className={styles.meta}>
            {target}/{maxWrong} misses
          </span>
        </figcaption>
      ) : null}
    </figure>
  )
}
