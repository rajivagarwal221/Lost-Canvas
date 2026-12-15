import React, { useEffect, useRef } from 'react'

/** Shows a manual popover in the top layer and re-raises it whenever a modal
 *  dialog opens, so it stays above every page. Returns false when the browser
 *  has no popover support. */
export function stayOnTop(el: HTMLElement) {
  if (!('showPopover' in el)) return () => false
  const raise = () => {
    if (!el.isConnected) return
    if (el.matches(':popover-open')) el.hidePopover()
    el.showPopover()
  }
  raise()
  const watch = new MutationObserver((changes) => {
    if (changes.some((c) => (c.target as Element).matches('dialog[open]')))
      raise()
  })
  watch.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  })
  return () => {
    watch.disconnect()
    if (el.matches(':popover-open')) el.hidePopover()
    return true
  }
}

const HOT =
  'button:enabled, a[href], summary, label, select, [role="button"], input[type="range"], input[type="checkbox"], input[type="radio"]'
const TEXT =
  'input:not([type="range"], [type="checkbox"], [type="radio"], [type="button"]), textarea, [contenteditable]'
const SAMPLES = 12,
  LIFE = 420

/** A gold ink dot that follows a mouse, opens into a brush ring over things
 *  that can be pressed, and leaves a short fading paint trail. Touch screens
 *  and reduced motion keep the normal pointer. */
export function InkCursor({ calm }: { calm: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (
      calm ||
      !matchMedia('(pointer: fine)').matches ||
      !('showPopover' in el)
    )
      return
    const canvas = el.querySelector('canvas')!,
      dot = el.querySelector<HTMLElement>('.ink-dot')!,
      g = canvas.getContext('2d')!,
      root = document.documentElement
    const release = stayOnTop(el)
    root.classList.add('ink-cursor')
    let ratio = 1
    function size() {
      ratio = Math.min(2, devicePixelRatio || 1)
      canvas.width = innerWidth * ratio
      canvas.height = innerHeight * ratio
    }
    size()
    const trail: { x: number; y: number; t: number }[] = []
    let x = 0,
      y = 0,
      dx = 0,
      dy = 0,
      frame = 0,
      seen = false
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse') {
        el.classList.remove('on')
        seen = false
        return
      }
      x = e.clientX
      y = e.clientY
      if (!seen) {
        dx = x
        dy = y
        seen = true
        el.classList.add('on')
      }
      const target = e.target instanceof Element ? e.target : null
      const text = !!target?.closest(TEXT)
      el.classList.toggle('text', text)
      el.classList.toggle('hot', !text && !!target?.closest(HOT))
      trail.push({ x, y, t: e.timeStamp || performance.now() })
      if (trail.length > SAMPLES) trail.shift()
      wake()
    }
    function draw(now: number) {
      frame = 0
      dx += (x - dx) * 0.38
      dy += (y - dy) * 0.38
      dot.style.transform = `translate(${dx}px, ${dy}px)`
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
      g.clearRect(0, 0, innerWidth, innerHeight)
      while (trail.length && now - trail[0].t > LIFE) trail.shift()
      g.lineCap = 'round'
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1],
          b = trail[i],
          fade = 1 - (now - b.t) / LIFE
        g.strokeStyle = `rgba(233, 184, 92, ${0.5 * fade})`
        g.lineWidth = 0.6 + (i / trail.length) * 3.4 * fade
        g.beginPath()
        g.moveTo(a.x, a.y)
        g.lineTo(b.x, b.y)
        g.stroke()
      }
      if (trail.length > 1 || Math.abs(x - dx) + Math.abs(y - dy) > 0.2) wake()
    }
    const press = () => el.classList.add('press'),
      lift = () => el.classList.remove('press'),
      leave = (e: MouseEvent) => {
        if (!e.relatedTarget) {
          el.classList.remove('on')
          seen = false
        }
      }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', press)
    addEventListener('pointerup', lift)
    addEventListener('resize', size)
    document.addEventListener('mouseout', leave)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', press)
      removeEventListener('pointerup', lift)
      removeEventListener('resize', size)
      document.removeEventListener('mouseout', leave)
      root.classList.remove('ink-cursor')
      release()
    }
  }, [calm])
  return (
    <div className="ink-layer" popover="manual" aria-hidden="true" ref={ref}>
      <canvas />
      <span className="ink-dot">
        <b />
        <i />
      </span>
    </div>
  )
}
