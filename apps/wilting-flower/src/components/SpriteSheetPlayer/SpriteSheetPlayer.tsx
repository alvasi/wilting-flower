/**
 * Plays a horizontal (or grid) sprite sheet once, then calls onComplete.
 * Swap the PNG/WebP under src/assets/flower/ — keep frame size/count in sync
 * with sprites.json (or the props you pass here).
 */

import { useEffect, useRef, useState } from 'react'
import styles from './SpriteSheetPlayer.module.css'

export type SpriteSheetPlayerProps = {
  src: string
  frameWidth: number
  frameHeight: number
  frameCount: number
  /** Frames per second while playing. */
  fps?: number
  /** Columns in the sheet. Default = frameCount (one horizontal strip). */
  columns?: number
  playing?: boolean
  className?: string
  'aria-label'?: string
  onComplete?: () => void
}

export function SpriteSheetPlayer({
  src,
  frameWidth,
  frameHeight,
  frameCount,
  fps = 12,
  columns,
  playing = true,
  className,
  'aria-label': ariaLabel,
  onComplete,
}: SpriteSheetPlayerProps) {
  const cols = columns ?? frameCount
  const [frame, setFrame] = useState(0)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    if (!playing || frameCount <= 0) return

    setFrame(0)
    const intervalMs = 1000 / fps
    let current = 0

    const id = window.setInterval(() => {
      current += 1
      if (current >= frameCount) {
        window.clearInterval(id)
        setFrame(frameCount - 1)
        onCompleteRef.current?.()
        return
      }
      setFrame(current)
    }, intervalMs)

    return () => window.clearInterval(id)
  }, [playing, frameCount, fps, src])

  const col = frame % cols
  const row = Math.floor(frame / cols)
  const sheetWidth = cols * frameWidth

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(' ')}
      role="img"
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      style={{
        width: frameWidth,
        height: frameHeight,
        backgroundImage: `url(${src})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${sheetWidth}px auto`,
        backgroundPosition: `-${col * frameWidth}px -${row * frameHeight}px`,
      }}
      data-frame={frame}
    />
  )
}
