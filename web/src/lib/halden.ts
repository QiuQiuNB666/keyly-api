/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
/**
 * Keyly API · Halden visual language: the bowl glow and the letter reveal of
 * the MotionSites "Halden" design, as pure functions. Numbers are the
 * design's own; colors are the approved Keyly mapping.
 */

export type Rgb = [number, number, number]

export const hexToRgb = (hex: string): Rgb => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
]

const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

export const smoothstep = (t: number) => {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t * t * (3 - 2 * t)
}

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/* ---------- bowl glow ---------- */

export const GLOW_CANVAS = { width: 96, height: 60 } as const

const GLOW_CORE = hexToRgb('#7ec8f0')
const GLOW_RIM = hexToRgb('#c8ddff')
const GLOW_OUT: Rgb = [255, 255, 255]

export type BowlShape = { tip: number; half: number; soft: number }

/** Scroll keyframes, q = scrollY / innerHeight. */
const SCROLL_Q = [0, 0.03, 0.08, 0.18, 0.4, 0.66, 0.87, 1.15, 1.43, 1.8]
const SCROLL_TIP = [0.3, 0.45, 0.65, 0.8, 0.95, 1.05, 1.05, 1.1, 1.3, 2.4]
const SCROLL_HALF = [0.34, 0.38, 0.38, 0.38, 0.38, 0.46, 0.66, 0.9, 1.6, 3]
const SCROLL_SOFT = [0.22, 0.26, 0.22, 0.22, 0.19, 0.16, 0.13, 0.1, 0.1, 0.1]

/** The bowl before the intro: nothing visible. */
export const BOWL_HIDDEN: BowlShape = { tip: -0.3, half: 0.3, soft: 0.1 }

function interpolate(values: number[], q: number) {
  if (q <= SCROLL_Q[0]) return values[0]
  for (let i = 1; i < SCROLL_Q.length; i++) {
    if (q <= SCROLL_Q[i]) {
      const k = (q - SCROLL_Q[i - 1]) / (SCROLL_Q[i] - SCROLL_Q[i - 1])
      return values[i - 1] + (values[i] - values[i - 1]) * k
    }
  }
  return values.at(-1) ?? values[0]
}

/** Bowl shape for a scroll position (linear between the keyframes). */
export function bowlAtScroll(q: number): BowlShape {
  return {
    tip: interpolate(SCROLL_TIP, q),
    half: interpolate(SCROLL_HALF, q),
    soft: interpolate(SCROLL_SOFT, q),
  }
}

const EDGE_POINTS = 48
const edgeX = new Float32Array(EDGE_POINTS)
const edgeY = new Float32Array(EDGE_POINTS)

/**
 * Paints the bowl into an RGBA buffer of GLOW_CANVAS size. `t` is the frame
 * time in ms (slow breathing drift); `aspect` is innerWidth / innerHeight.
 * Signed distance to the bowl's edge polyline, inflated by 0.25 for a round
 * bottom, coloured white → periwinkle rim → sky core.
 */
export function paintBowl(
  data: Uint8ClampedArray,
  shape: BowlShape,
  aspect: number,
  t: number
) {
  const W = GLOW_CANVAS.width
  const H = GLOW_CANVAS.height
  const E = 0.72
  const RND = 0.25
  const tip = shape.tip + Math.sin(t * 0.00033 + 1.3) * 0.02
  const tipD = Math.max(0.05, tip)
  const half = (shape.half + Math.sin(t * 0.0005) * 0.015) * aspect
  const soft = shape.soft
  for (let j = 0; j < EDGE_POINTS; j++) {
    const yy = -0.3 + ((tip + 0.3) * j) / (EDGE_POINTS - 1)
    edgeY[j] = yy
    edgeX[j] = half * Math.pow(Math.max(0, 1 - yy / tipD), E)
  }
  let i = 0
  for (let y = 0; y < H; y++) {
    const py = (y + 0.5) / H
    const wy = py < tip ? half * Math.pow(1 - py / tipD, E) : 0
    for (let x = 0; x < W; x++) {
      const px = Math.abs(((x + 0.5) / W - 0.5) * aspect)
      let m = 1e9
      for (let j = 0; j < EDGE_POINTS - 1; j++) {
        const ax = edgeX[j]
        const ay = edgeY[j]
        const bx = edgeX[j + 1] - ax
        const by = edgeY[j + 1] - ay
        const l = bx * bx + by * by
        const k = l > 0 ? clamp01(((px - ax) * bx + (py - ay) * by) / l) : 0
        const dx = px - ax - k * bx
        const dy = py - ay - k * by
        const dd = dx * dx + dy * dy
        if (dd < m) m = dd
      }
      const inside = py < tip && px < wy
      const sd = (inside ? -Math.sqrt(m) : Math.sqrt(m)) - RND
      const g = 1 - smoothstep((sd + soft) / (2 * soft))
      const c =
        g < 0.38
          ? mixRgb(GLOW_OUT, GLOW_RIM, smoothstep(g / 0.38))
          : mixRgb(GLOW_RIM, GLOW_CORE, smoothstep((g - 0.38) / 0.62))
      data[i++] = c[0]
      data[i++] = c[1]
      data[i++] = c[2]
      data[i++] = 255
    }
  }
}

/* ---------- letter reveal ---------- */

export type RevealPalette = { final: Rgb; accent: Rgb; ghost: Rgb; hl: Rgb }

export const REVEAL_LIGHT: RevealPalette = {
  final: hexToRgb('#082f49'),
  accent: hexToRgb('#0284c7'),
  ghost: [255, 255, 255],
  hl: hexToRgb('#3f7bb9'),
}

export const REVEAL_DARK: RevealPalette = {
  final: [255, 255, 255],
  accent: hexToRgb('#a8dcf7'),
  ghost: hexToRgb('#3f7bb9'),
  hl: hexToRgb('#3f7bb9'),
}

/** Local progress of character `index` of `count` at overall progress p. */
export const charProgress = (
  p: number,
  spread: number,
  index: number,
  count: number
) => clamp01((p * (1 + spread) - index / count) / spread)

export type CharLook = { color: Rgb; alpha: number; blur: number }

/** invisible → blurred ghost → accent → final (hl for highlighted letters). */
export function charLook(
  t: number,
  palette: RevealPalette,
  highlighted: boolean
): CharLook {
  if (t <= 0) return { color: palette.ghost, alpha: 0, blur: 8 }
  if (t < 0.35) {
    const k = t / 0.35
    return { color: palette.ghost, alpha: k, blur: 8 * (1 - k) + 1.5 }
  }
  if (t < 0.7) {
    const k = (t - 0.35) / 0.35
    return {
      color: mixRgb(palette.ghost, palette.accent, k),
      alpha: 1,
      blur: 1.5 * (1 - k),
    }
  }
  const k = (t - 0.7) / 0.3
  const end = highlighted ? palette.hl : palette.final
  return { color: mixRgb(palette.accent, end, k), alpha: 1, blur: 0 }
}

/** Paints reveal progress p onto character spans (only those that changed). */
export function paintReveal(
  chars: HTMLElement[],
  last: Float32Array,
  p: number,
  spread: number,
  palette: RevealPalette
) {
  const n = chars.length
  for (let i = 0; i < n; i++) {
    const t = charProgress(p, spread, i, n)
    if (t === last[i]) continue
    last[i] = t
    const look = charLook(t, palette, chars[i].dataset.hl === '1')
    const s = chars[i].style
    s.color = `rgba(${look.color.map(Math.round).join(',')},${look.alpha})`
    s.filter = look.blur > 0.05 ? `blur(${look.blur.toFixed(2)}px)` : 'none'
  }
}

/* ---------- text splitting ---------- */

const CJK_CHAR = /[⺀-鿿　-〿＀-￯]/
const TOKEN = /(\s+|[⺀-鿿　-〿＀-￯])/

export type RevealToken =
  | { kind: 'space' }
  | { kind: 'cjk'; char: string }
  | { kind: 'word'; chars: string[] }

/**
 * Splits text into reveal tokens. Latin words stay unbreakable groups; each
 * CJK character stands alone so Chinese still wraps (and keeps its line
 * breaking rules) on phones.
 */
export function splitRevealText(text: string): RevealToken[] {
  const tokens: RevealToken[] = []
  for (const part of text.split(TOKEN)) {
    if (!part) continue
    if (/^\s+$/.test(part)) tokens.push({ kind: 'space' })
    else if (CJK_CHAR.test(part)) tokens.push({ kind: 'cjk', char: part })
    else tokens.push({ kind: 'word', chars: [...part] })
  }
  return tokens
}
