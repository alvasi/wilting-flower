/**
 * Visual miss meter for Wilting Flower.
 * wrongGuesses 0–5: orchard flowers drop one by one.
 * wrongGuesses >= maxWrong (default 6): entire plant wilted art.
 *
 * Swap files in src/assets/flower/ — see README there.
 */

import stage0 from '../../assets/flower/flower-stage-0.svg'
import stage1 from '../../assets/flower/flower-stage-1.svg'
import stage2 from '../../assets/flower/flower-stage-2.svg'
import stage3 from '../../assets/flower/flower-stage-3.svg'
import stage4 from '../../assets/flower/flower-stage-4.svg'
import stage5 from '../../assets/flower/flower-stage-5.svg'
import stage6 from '../../assets/flower/flower-stage-6.svg'
import styles from './OrchardPlant.module.css'

const STAGE_ART = [stage0, stage1, stage2, stage3, stage4, stage5, stage6] as const

export type OrchardPlantProps = {
  wrongGuesses: number
  maxWrong?: number
  className?: string
}

export function OrchardPlant({
  wrongGuesses,
  maxWrong = 6,
  className,
}: OrchardPlantProps) {
  const clamped = Math.min(Math.max(wrongGuesses, 0), maxWrong)
  // Art array is indexed 0..6; if maxWrong ever differs, clamp to last frame.
  const stageIndex = Math.min(clamped, STAGE_ART.length - 1)
  const src = STAGE_ART[stageIndex]
  const wilted = clamped >= maxWrong
  const bloomsLeft = Math.max(maxWrong - clamped, 0)

  return (
    <figure
      className={[styles.root, className].filter(Boolean).join(' ')}
      data-stage={stageIndex}
      data-wilted={wilted ? 'true' : 'false'}
    >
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
      <figcaption className={styles.caption}>
        {wilted ? 'Plant wilted' : `${bloomsLeft} bloom${bloomsLeft === 1 ? '' : 's'} left`}
        <span className={styles.meta}>
          {clamped}/{maxWrong} misses
        </span>
      </figcaption>
    </figure>
  )
}
