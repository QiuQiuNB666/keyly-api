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
import { describe, expect, test } from 'vitest'

import {
  bowlAtScroll,
  charLook,
  charProgress,
  REVEAL_LIGHT,
  splitRevealText,
} from '../halden'

describe('splitRevealText', () => {
  test('Chinese text splits into one breakable token per character', () => {
    expect(splitRevealText('用多少，扣多少')).toEqual(
      [...'用多少，扣多少'].map((char) => ({ kind: 'cjk', char }))
    )
  })

  test('Latin words stay grouped and spaces become separators', () => {
    expect(splitRevealText('一个 Key 接')).toEqual([
      { kind: 'cjk', char: '一' },
      { kind: 'cjk', char: '个' },
      { kind: 'space' },
      { kind: 'word', chars: ['K', 'e', 'y'] },
      { kind: 'space' },
      { kind: 'cjk', char: '接' },
    ])
  })
})

describe('bowlAtScroll', () => {
  test('returns the keyframe values at rest and at a keyframe', () => {
    expect(bowlAtScroll(0)).toEqual({ tip: 0.3, half: 0.34, soft: 0.22 })
    expect(bowlAtScroll(1.43)).toEqual({ tip: 1.3, half: 1.6, soft: 0.1 })
  })

  test('interpolates linearly between keyframes and holds past the last', () => {
    const mid = bowlAtScroll(0.53)
    expect(mid.half).toBeCloseTo(0.42)
    expect(mid.tip).toBeCloseTo(1)
    expect(bowlAtScroll(5)).toEqual({ tip: 2.4, half: 3, soft: 0.1 })
  })
})

describe('letter reveal', () => {
  test('a character before its turn is invisible and blurred', () => {
    expect(charProgress(0, 0.35, 0, 10)).toBe(0)
    expect(charLook(0, REVEAL_LIGHT, false)).toMatchObject({
      alpha: 0,
      blur: 8,
    })
  })

  test('a fully revealed character ends in navy, the accent word in its own blue', () => {
    expect(charProgress(1, 0.35, 9, 10)).toBe(1)
    const plain = charLook(1, REVEAL_LIGHT, false)
    expect(plain.color.map(Math.round)).toEqual(REVEAL_LIGHT.final)
    expect(plain).toMatchObject({ alpha: 1, blur: 0 })
    expect(charLook(1, REVEAL_LIGHT, true).color.map(Math.round)).toEqual(
      REVEAL_LIGHT.hl
    )
  })
})
