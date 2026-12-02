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
 * Keyly API · Halden button dot: a small glowing sky dot that grows into a
 * circle holding a navy chevron when its `.hd-btn` is hovered (styles in
 * styles/halden.css). Decorative only.
 */
export function HaldenDot() {
  return (
    <span className='hd-dot' aria-hidden='true'>
      <svg viewBox='0 0 12 12' fill='none'>
        <path
          d='M4.5 2.5 8 6l-3.5 3.5'
          stroke='#082f49'
          strokeWidth='1.6'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
    </span>
  )
}
