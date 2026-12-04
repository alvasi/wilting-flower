/**
 * Six-petal miss meter. bloomsLeft mirrors orchard flowers still on the plant.
 */

import styles from './BloomMeter.module.css'

export type BloomMeterProps = {
  bloomsLeft: number
  maxBlooms?: number
  className?: string
  showLabel?: boolean
}

export function BloomMeter({
  bloomsLeft,
  maxBlooms = 6,
  className,
  showLabel = true,
}: BloomMeterProps) {
  const left = Math.min(Math.max(bloomsLeft, 0), maxBlooms)

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(' ')}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={maxBlooms}
      aria-valuenow={left}
      aria-label={`${left} bloom${left === 1 ? '' : 's'} left`}
    >
      <div className={styles.dots} aria-hidden>
        {Array.from({ length: maxBlooms }, (_, i) => (
          <span
            key={i}
            className={styles.dot}
            data-on={i < left ? 'true' : 'false'}
          />
        ))}
      </div>
      {showLabel ? (
        <span className={styles.label}>
          {left} bloom{left === 1 ? '' : 's'} left
        </span>
      ) : null}
    </div>
  )
}
