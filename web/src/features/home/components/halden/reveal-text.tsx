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
import type { ReactNode } from 'react'

import { splitRevealText } from '@/lib/halden'

export type RevealSegment =
  | { text: string; hl?: boolean; clause?: boolean }
  | { br: true }

type RevealTextProps = {
  segments: RevealSegment[]
}

/**
 * Text split into per-character spans for the Halden letter reveal. Colour
 * and blur are painted onto `.hd-ch` spans by the page's scroll/intro loop;
 * `data-hl` marks the accent word. Keys are character offsets.
 */
export function RevealText(props: RevealTextProps) {
  const nodes: ReactNode[] = []
  let offset = 0
  for (const segment of props.segments) {
    if ('br' in segment) {
      nodes.push(<br key={`br-${offset}`} />)
      continue
    }
    const hl = segment.hl ? '1' : '0'
    // Keyly API: a clause is wrapped so phones can keep it on one line.
    const start = offset
    const inner: ReactNode[] = segment.clause ? [] : nodes
    for (const token of splitRevealText(segment.text)) {
      const at = offset
      if (token.kind === 'space') {
        inner.push(' ')
        offset += 1
        continue
      }
      if (token.kind === 'cjk') {
        inner.push(
          <span key={at} className='hd-ch' data-hl={hl}>
            {token.char}
          </span>
        )
        offset += 1
        continue
      }
      inner.push(
        <span key={at} className='hd-word'>
          {token.chars.map((char, c) => (
            <span key={`${at + c}${char}`} className='hd-ch' data-hl={hl}>
              {char}
            </span>
          ))}
        </span>
      )
      offset += token.chars.length
    }
    if (segment.clause) {
      nodes.push(
        <span key={`c-${start}`} className='hd-clause'>
          {inner}
        </span>
      )
    }
  }
  return nodes
}
