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
import { useEffect, useRef } from 'react'

import { bowlAtScroll, GLOW_CANVAS, paintBowl } from '@/lib/halden'
import { cn } from '@/lib/utils'

type HaldenGlowProps = {
  className?: string
}

/**
 * Keyly API · the Halden bowl glow at rest, painted once into a 96×60 canvas
 * that CSS stretches over the top of the page (soft by bilinear upscaling).
 * Used behind the auth, pricing and docs headers; the home page runs the
 * scroll-driven version. Repaints on resize because the bowl follows the
 * viewport's aspect ratio.
 */
export function HaldenGlow(props: HaldenGlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const image = ctx.createImageData(GLOW_CANVAS.width, GLOW_CANVAS.height)
    const paint = () => {
      const box = canvas.getBoundingClientRect()
      const aspect = box.height > 0 ? box.width / box.height : 1
      paintBowl(image.data, bowlAtScroll(0), aspect, 0)
      ctx.putImageData(image, 0, 0)
    }
    paint()
    window.addEventListener('resize', paint)
    return () => window.removeEventListener('resize', paint)
  }, [])

  return (
    <div className={cn('hd-glow-static', props.className)} aria-hidden='true'>
      <canvas
        ref={canvasRef}
        width={GLOW_CANVAS.width}
        height={GLOW_CANVAS.height}
      />
    </div>
  )
}
