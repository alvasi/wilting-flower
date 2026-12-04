/**
 * Primary custom CTA used across lobby and room screens.
 * Variant hooks let CSS (or later art) change the face without new components.
 */

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './GameButton.module.css'

export type GameButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  children: ReactNode
}

export function GameButton({
  variant = 'primary',
  className,
  type = 'button',
  children,
  ...rest
}: GameButtonProps) {
  return (
    <button
      type={type}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      data-variant={variant}
      {...rest}
    >
      <span className={styles.label}>{children}</span>
    </button>
  )
}
