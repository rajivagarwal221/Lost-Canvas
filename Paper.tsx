import React, { useEffect, useRef } from 'react'
import { paper, ease } from './fold'
import { stayOnTop } from './cursor'
export function Turn() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext('2d')!
    const face = document.createElement('canvas')
    face.width = 770
    face.height = 996
    const fg = face.getContext('2d')!,
      gradient = fg.createLinearGradient(0, 0, 770, 0)
    gradient.addColorStop(0, '#cbb592')
    gradient.addColorStop(0.4, '#f5e7cc')
    gradient.addColorStop(1, '#fff5e3')
    fg.fillStyle = gradient
    fg.fillRect(0, 0, 770, 996)
    fg.strokeStyle = '#b59355'
    fg.lineWidth = 2
    fg.strokeRect(25, 25, 720, 946)
    fg.fillStyle = '#b88846'
    fg.textAlign = 'center'
    fg.font = '64px Georgia'
    fg.fillText('✦', 385, 498)
    let frame = 0
    const start = performance.now()
    function draw(now: number) {
      const t = ease((now - start) / 560)
      g.clearRect(0, 0, 770, 996)
      if (t >= 1) return
      g.save()
      g.translate(0, 498)
      g.scale(2, 2)
      paper(g, face, t * Math.PI * 0.82, Math.sin(t * Math.PI) * 0.59, false)
      g.restore()
      frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <canvas
      ref={ref}
      className="turn"
      width="770"
      height="996"
      aria-hidden="true"
    />
  )
}
const NUMERALS = ['i', 'ii', 'iii', 'iv', 'v']
/** A full-screen leaf that turns away between the cover and a world. It
 *  covers the change of scene, holds the chapter name for a beat, then
 *  turns from its spine (left going in, right coming back). */
export function Leaf({
  title,
  chapter,
  back,
  done,
}: {
  title: string
  chapter: number
  back: boolean
  done: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!,
      c = el.querySelector('canvas')!,
      g = c.getContext('2d')!
    const release = stayOnTop(el)
    const ratio = Math.min(2, devicePixelRatio || 1),
      W = innerWidth,
      H = innerHeight
    c.width = W * ratio
    c.height = H * ratio
    const face = document.createElement('canvas')
    face.width = W * ratio
    face.height = H * ratio
    const f = face.getContext('2d')!
    f.scale(ratio, ratio)
    const wash = f.createRadialGradient(
      W * 0.5,
      H * 0.45,
      0,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.75,
    )
    wash.addColorStop(0, '#163a33')
    wash.addColorStop(1, '#081c19')
    f.fillStyle = wash
    f.fillRect(0, 0, W, H)
    const inset = Math.min(28, W * 0.04)
    f.strokeStyle = 'rgba(233, 184, 92, 0.45)'
    f.lineWidth = 1
    f.strokeRect(inset, inset, W - inset * 2, H - inset * 2)
    f.textAlign = 'center'
    f.textBaseline = 'middle'
    const big = Math.min(W * 0.11, H * 0.16, 120)
    f.fillStyle = '#cfc5ae'
    f.font = `500 ${Math.max(11, big * 0.13)}px Inter, sans-serif`
    f.letterSpacing = '0.24em'
    f.fillText(
      (back ? 'The folio' : 'Chapter ' + NUMERALS[chapter]).toUpperCase(),
      W / 2,
      H / 2 - big * 0.85,
    )
    f.letterSpacing = '0px'
    f.fillStyle = '#f4ebdd'
    f.font = `300 ${big}px "Cormorant Garamond", Georgia, serif`
    f.fillText(title, W / 2, H / 2, W - inset * 4)
    f.fillStyle = '#e9b85c'
    f.font = `${big * 0.32}px Georgia, serif`
    f.fillText('✦', W / 2, H / 2 + big * 0.85)
    const start = performance.now(),
      HOLD = 240,
      TURN = 860
    let frame = 0
    function draw(now: number) {
      const t = ease((now - start - HOLD) / TURN)
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
      if (now - start >= HOLD + TURN) return finish()
      g.translate(back ? c.width : 0, c.height / 2)
      g.scale(((back ? -1 : 1) * c.width) / 385, c.height / 498)
      paper(g, face, t * Math.PI * 0.92, Math.sin(t * Math.PI) * 0.59, back)
      frame = requestAnimationFrame(draw)
    }
    let finished = false
    function finish() {
      if (finished) return
      finished = true
      done()
    }
    draw(start)
    const guard = setTimeout(finish, HOLD + TURN + 400)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(guard)
      release()
    }
  }, [])
  return (
    <div className="leaf" popover="manual" aria-hidden="true" ref={ref}>
      <canvas />
    </div>
  )
}
