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
import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { HaldenDot } from '@/components/halden-dot'
import {
  BOWL_HIDDEN,
  bowlAtScroll,
  clamp01,
  GLOW_CANVAS,
  paintBowl,
  paintReveal,
  REVEAL_DARK,
  REVEAL_LIGHT,
  smoothstep,
} from '@/lib/halden'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import { useHaldenNavStore } from '@/stores/halden-nav-store'

import consolePhone from '../../assets/console-phone.webp'
import consoleTablet from '../../assets/console-tablet.webp'
import consoleWide from '../../assets/console-wide.webp'
import { FeatureWall } from './feature-wall'
import { RevealText, type RevealSegment } from './reveal-text'

const INTRO_SECONDS = 1.25

/** Latin lines need a space where the line break disappears on phones. */
// Each line is split into comma-ended clauses so phones break only after a
// comma (styles: .hd-clause).
const joinLines = (lines: string[]): RevealSegment[] =>
  lines.flatMap((line, i) => {
    const cjkEnd = i > 0 && /[⺀-鿿　-〿＀-￯]$/.test(lines[i - 1])
    const text = i === 0 || cjkEnd ? line : ` ${line}`
    const clauses: RevealSegment[] = (
      text.match(/[^，,]+[，,]?\s*/g) ?? [text]
    ).map((clause) => ({ text: clause, clause: true }))
    return i === 0 ? clauses : [{ br: true }, ...clauses]
  })

/**
 * Keyly API home page in the MotionSites "Halden" design: the scroll-driven
 * bowl glow, a hero revealed letter by letter, the pinned statement that
 * reveals with scroll and pops the navbar pill, and the dark split. Timings,
 * easings and the scroll keyframes are the design's own (styles/halden.css,
 * lib/halden.ts); only colours, copy and the image are Keyly's.
 */
export function HaldenHome() {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage || i18n.language
  const signedIn = useAuthStore((state) => !!state.auth.user)
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const h1Ref = useRef<HTMLHeadingElement>(null)
  const stmtRef = useRef<HTMLParagraphElement>(null)
  const splitRef = useRef<HTMLElement>(null)
  const h2Ref = useRef<HTMLHeadingElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const h1El = h1Ref.current
    const stmtEl = stmtRef.current
    const split = splitRef.current
    const h2El = h2Ref.current
    const row = rowRef.current
    const image = imageRef.current
    if (
      !root ||
      !ctx ||
      !h1El ||
      !stmtEl ||
      !split ||
      !h2El ||
      !row ||
      !image
    ) {
      return
    }
    // onLoad can fire before hydration when the shot is already cached
    if (image.complete && image.naturalWidth) {
      image.closest('.hd-shot')?.setAttribute('data-ready', '')
    }

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const chars = (el: HTMLElement) => [
      ...el.querySelectorAll<HTMLElement>('.hd-ch'),
    ]
    const h1 = chars(h1El)
    const st = chars(stmtEl)
    const h2 = chars(h2El)
    const h1Last = new Float32Array(h1.length).fill(-1)
    const stLast = new Float32Array(st.length).fill(-1)
    const h2Last = new Float32Array(h2.length).fill(-1)
    paintReveal(h1, h1Last, 0, 0.35, REVEAL_LIGHT)
    paintReveal(st, stLast, 0, 0.28, REVEAL_LIGHT)
    paintReveal(h2, h2Last, 0, 0.35, REVEAL_DARK)

    const pixels = ctx.createImageData(GLOW_CANVAS.width, GLOW_CANVAS.height)
    const cur = { ...BOWL_HIDDEN }
    const tgt = { ...BOWL_HIDDEN }
    let intro = 0
    let rowOn: boolean | null = null
    let ctaOn = false
    const setCtaOn = useHaldenNavStore.getState().setCtaOn

    row.style.opacity = '0'
    row.style.transform = 'translateY(14px)'
    row.style.transition =
      'opacity .9s cubic-bezier(.22,.7,.2,1),transform .9s cubic-bezier(.22,.7,.2,1)'

    const onScroll = () => {
      const vh = window.innerHeight
      const q = window.scrollY / vh
      const bowl = bowlAtScroll(q)
      tgt.tip = BOWL_HIDDEN.tip + (bowl.tip - BOWL_HIDDEN.tip) * intro
      tgt.half = BOWL_HIDDEN.half + (bowl.half - BOWL_HIDDEN.half) * intro
      tgt.soft = BOWL_HIDDEN.soft + (bowl.soft - BOWL_HIDDEN.soft) * intro
      if (intro < 1) Object.assign(cur, tgt)
      // statement: pin engages at q=.69, text eases the last 20vh into place by q=1.43
      const s = clamp01((q - 0.69) / 0.74)
      stmtEl.style.transform = `translateY(${(0.205 * (1 - s) * (1 - s) * vh).toFixed(1)}px)`
      const p = clamp01((q - 0.56) / 2.03)
      paintReveal(st, stLast, p, 0.16, REVEAL_LIGHT)
      const on = p > 0.4
      if (on !== ctaOn) {
        ctaOn = on
        setCtaOn(on)
      }
      // dark headline reveals while the panel's top rises from 80% to 15% of the viewport
      const top = split.getBoundingClientRect().top
      const p2 = clamp01((0.8 - top / vh) / 0.65)
      paintReveal(h2, h2Last, p2, 0.35, REVEAL_DARK)
      const show = p2 > 0.92
      if (show !== rowOn) {
        rowOn = show
        row.style.opacity = show ? '1' : '0'
        row.style.transform = show ? 'none' : 'translateY(14px)'
      }
      if (!reduceMotion) {
        const sp = clamp01(1 - top / vh)
        image.style.transform = `scale(${(1.08 - sp * 0.08).toFixed(4)})`
      }
    }

    let introFrame = 0
    let glowFrame = 0
    const glow = (ts: number) => {
      cur.tip += (tgt.tip - cur.tip) * 0.12
      cur.half += (tgt.half - cur.half) * 0.12
      cur.soft += (tgt.soft - cur.soft) * 0.12
      paintBowl(pixels.data, cur, window.innerWidth / window.innerHeight, ts)
      ctx.putImageData(pixels, 0, 0)
      glowFrame = requestAnimationFrame(glow)
    }
    let t0: number | null = null
    const introStep = (ts: number) => {
      if (t0 === null) t0 = ts
      const seconds = (ts - t0) / 1000
      const k = reduceMotion ? 1 : Math.min(1, seconds / INTRO_SECONDS)
      paintReveal(h1, h1Last, k, 0.35, REVEAL_LIGHT)
      intro = reduceMotion ? 1 : smoothstep(clamp01((seconds - 0.25) / 1.05))
      onScroll()
      if (k < 1 || intro < 1) introFrame = requestAnimationFrame(introStep)
    }
    introFrame = requestAnimationFrame(() => {
      root.classList.add('hd-ready')
      introFrame = requestAnimationFrame(introStep)
      glowFrame = requestAnimationFrame(glow)
    })

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    onScroll()
    return () => {
      cancelAnimationFrame(introFrame)
      cancelAnimationFrame(glowFrame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      root.classList.remove('hd-ready')
      setCtaOn(false)
    }
  }, [lang])

  const statement = joinLines([
    t('home.halden.statement1'),
    t('home.halden.statement2'),
    t('home.halden.statement3'),
    t('home.halden.statement4'),
  ])

  return (
    <div ref={rootRef} className={cn('hd-root', lang === 'zhCN' && 'hd-cjk')}>
      <div className='hd-atmo' aria-hidden='true'>
        <canvas
          ref={canvasRef}
          width={GLOW_CANVAS.width}
          height={GLOW_CANVAS.height}
        />
      </div>
      <div className='hd-main'>
        <section className='hd-hero'>
          <h1 ref={h1Ref} className='hd-h1 hd-rv'>
            <RevealText
              segments={[
                { text: t('home.halden.titleBefore') },
                { text: t('home.halden.titleAccent'), hl: true },
                { text: t('home.halden.titleAfter') },
                { br: true },
                { text: t('home.halden.titleLine2') },
              ]}
            />
          </h1>
          <p className='hd-trust hd-fade-up [--d:1.15s]'>
            {t(signedIn ? 'home.halden.trustSignedIn' : 'home.halden.trust')}
          </p>
          <Link
            to={signedIn ? '/dashboard' : '/sign-up'}
            className='hd-btn hd-lg hd-fade-up [--d:1.3s]'
          >
            {t(signedIn ? 'Go to console' : 'Sign up free')}
            <HaldenDot />
          </Link>
          <FeatureWall />
        </section>

        <section className='hd-statement'>
          <div className='hd-pin'>
            <p ref={stmtRef} className='hd-stmt hd-rv'>
              <RevealText segments={statement} />
            </p>
          </div>
        </section>

        <section ref={splitRef} className='hd-split'>
          <div className='hd-split-l'>
            <h2 ref={h2Ref} className='hd-h2 hd-rv'>
              <RevealText
                segments={[
                  { text: t('home.halden.splitTitle1') },
                  { br: true },
                  { text: t('home.halden.splitTitle2') },
                ]}
              />
            </h2>
            <div ref={rowRef} className='hd-row'>
              <h3>{t('home.halden.audience')}</h3>
              <p>
                <b>{t('home.halden.pitchLead')}</b>
                {t('home.halden.pitchBody')}
                {t('home.halden.disclaimer')}
                <Link to='/about'>{t('Open source license')}</Link>
              </p>
            </div>
          </div>
          <div className='hd-split-r'>
            <div className='hd-shot'>
              <picture>
                <source
                  media='(max-width: 600px)'
                  srcSet={consolePhone}
                  width={1280}
                  height={1976}
                />
                <source
                  media='(max-width: 820px)'
                  srcSet={consoleTablet}
                  width={2400}
                  height={2132}
                />
                <img
                  ref={imageRef}
                  src={consoleWide}
                  width={2052}
                  height={1659}
                  alt={t('home.halden.imageAlt')}
                  loading='lazy'
                  decoding='async'
                  onLoad={(e) =>
                    e.currentTarget
                      .closest('.hd-shot')
                      ?.setAttribute('data-ready', '')
                  }
                />
              </picture>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
