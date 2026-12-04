/**
 * Sprite sheet stand-ins for miss / wilt motion.
 * Replace the PNGs with final art; keep these numbers in sync (see sprites.json).
 */

import dropSheet from './flower-drop.png'
import wiltSheet from './flower-wilt.png'

export type SpriteSheetDef = {
  src: string
  frameWidth: number
  frameHeight: number
  frameCount: number
  fps: number
  columns: number
}

export const FLOWER_DROP_SHEET: SpriteSheetDef = {
  src: dropSheet,
  frameWidth: 128,
  frameHeight: 128,
  frameCount: 8,
  fps: 12,
  columns: 8,
}

export const FLOWER_WILT_SHEET: SpriteSheetDef = {
  src: wiltSheet,
  frameWidth: 128,
  frameHeight: 128,
  frameCount: 8,
  fps: 12,
  columns: 8,
}
