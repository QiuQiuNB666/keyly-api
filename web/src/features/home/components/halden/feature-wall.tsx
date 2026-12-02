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
import { useTranslation } from 'react-i18next'

/**
 * The Halden 4×2 "logo wall", holding eight real access methods and features
 * instead of partner marks. Each cell keeps the original cell's type styling
 * and icon size/stroke (styles: .hd-logos / .hd-mark in styles/halden.css);
 * on phones only the icons remain, except the two text-only cells.
 */
export function FeatureWall() {
  const { t } = useTranslation()
  return (
    <div className='hd-logos'>
      <div className='hd-cell hd-fade-up [--d:1.25s]'>
        <div className='hd-mark'>
          <svg viewBox='0 0 28 20' aria-hidden='true'>
            <path
              d='M2 7c4-3 8-3 12 0s8 3 12 0M2 13c4-3 8-3 12 0s8 3 12 0'
              stroke='currentColor'
              strokeWidth='2.4'
              fill='none'
              strokeLinecap='round'
            />
          </svg>
          <span>{t('home.halden.wall.streaming')}</span>
        </div>
      </div>
      <div className='hd-cell hd-fade-up [--d:1.32s]'>
        <div className='hd-mark text-[15px] font-bold tracking-[.02em] italic [font-family:Georgia,var(--hd-font)]'>
          <span className='inline'>{t('home.halden.wall.balance')}</span>
        </div>
      </div>
      <div className='hd-cell hd-fade-up [--d:1.39s]'>
        <div className='hd-mark'>
          <svg viewBox='0 0 22 20' aria-hidden='true'>
            <rect x='2' y='8' width='4' height='10' fill='currentColor' />
            <rect x='9' y='3' width='4' height='15' fill='currentColor' />
            <rect x='16' y='6' width='4' height='12' fill='currentColor' />
          </svg>
          <span>{t('home.halden.wall.usage')}</span>
        </div>
      </div>
      <div className='hd-cell hd-fade-up [--d:1.46s]'>
        <div className='hd-mark text-[11px] font-medium tracking-[.32em]'>
          <svg viewBox='0 0 24 20' aria-hidden='true'>
            <path
              d='M18.5 10a6.5 6.5 0 1 1-1.9-4.6M17 1.6v4.2h-4.2'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
            />
          </svg>
          <span>{t('home.halden.wall.retry')}</span>
        </div>
      </div>
      <div className='hd-cell hd-fade-up [--d:1.42s]'>
        <div className='hd-mark rounded-[4px] border-2 border-current px-[7px] py-[2px] text-[16px] font-extrabold tracking-[-.02em]'>
          <span className='inline'>{t('home.halden.wall.redeem')}</span>
        </div>
      </div>
      <div className='hd-cell hd-fade-up [--d:1.49s]'>
        <div className='hd-mark'>
          <svg viewBox='0 0 20 20' aria-hidden='true'>
            <path
              d='M7 4 2 10l5 6M13 4l5 6-5 6'
              stroke='currentColor'
              strokeWidth='3'
              fill='none'
            />
          </svg>
          <span>{t('home.halden.wall.tools')}</span>
        </div>
      </div>
      <div className='hd-cell hd-fade-up [--d:1.56s]'>
        <div className='hd-mark text-[15px] font-medium tracking-[.02em]'>
          <svg viewBox='0 0 20 20' aria-hidden='true'>
            <circle
              cx='10'
              cy='10'
              r='8'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
            />
            <circle cx='10' cy='10' r='3' fill='currentColor' />
          </svg>
          <span>{t('home.halden.wall.tokens')}</span>
        </div>
      </div>
      <div className='hd-cell hd-fade-up [--d:1.63s]'>
        <div className='hd-mark text-[11px] tracking-[.24em]'>
          <svg viewBox='0 0 26 20' aria-hidden='true'>
            <path
              d='M1 9h6v2H1zM7 5h7a5 5 0 0 1 0 10H7zM19 7h6v2h-6zM19 11h6v2h-6z'
              fill='currentColor'
            />
          </svg>
          <span>{t('home.halden.wall.openai')}</span>
        </div>
      </div>
    </div>
  )
}
