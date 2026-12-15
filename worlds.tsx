import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { count, worlds } from './story'
import { WorldMark } from './marks'
import { Vignette } from './Painting'

gsap.registerPlugin(Flip)

type Props = { save: any; start: (i: number) => void; calm: boolean }

// Where the golden path enters the painting, as a share of its width/height.
const TRAILHEAD = [0.38, 1.02]

function curve(points: number[][]) {
  // Catmull-Rom through every point, written as cubic Bézier segments.
  let d = `M${points[0][0]},${points[0][1]}`
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [
      points[i - 1] ?? points[i],
      points[i],
      points[i + 1],
      points[i + 2] ?? points[i + 1],
    ]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1.join(',')} ${c2.join(',')} ${p2.join(',')}`
  }
  return d
}

/** The painted atlas: three depth planes that follow the mouse, pins that
 *  pop in one by one, and a dashed gold road drawn to the pin in focus. */
export function Atlas({ save, start, calm }: Props) {
  const box = useRef<HTMLDivElement>(null),
    road = useRef<SVGSVGElement>(null),
    id = useId().replace(/:/g, '')
  useLayoutEffect(() => {
    if (calm) return
    const pins = box.current!.querySelectorAll('.pins button')
    const pops = [...pins].map((pin, i) =>
      pin.animate(
        [
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1 },
        ],
        {
          duration: 620,
          delay: 320 + i * 90,
          easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          fill: 'backwards',
        },
      ),
    )
    return () => pops.forEach((a) => a.cancel())
  }, [calm])
  function tilt(e: React.PointerEvent) {
    if (calm || e.pointerType !== 'mouse') return
    const r = box.current!.getBoundingClientRect()
    box.current!.style.setProperty(
      '--px',
      String(((e.clientX - r.left) / r.width) * 2 - 1),
    )
    box.current!.style.setProperty(
      '--py',
      String(((e.clientY - r.top) / r.height) * 2 - 1),
    )
  }
  function settle() {
    box.current!.style.removeProperty('--px')
    box.current!.style.removeProperty('--py')
  }
  function draw(to: number) {
    const svg = road.current!,
      r = box.current!.getBoundingClientRect(),
      pins = box.current!.querySelectorAll<HTMLElement>('.pins button')
    const stops = [[TRAILHEAD[0] * r.width, TRAILHEAD[1] * r.height]]
    for (let i = 0; i <= to; i++) {
      const p = pins[i]
      stops.push([p.offsetLeft, p.offsetTop])
    }
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`)
    const d = curve(stops)
    svg.querySelectorAll('path').forEach((path) => path.setAttribute('d', d))
    svg.classList.add('shown')
    if (calm) return
    const reveal = svg.querySelector('mask path')!
    reveal.getAnimations().forEach((a) => a.cancel())
    reveal.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 520 + to * 160,
      easing: 'cubic-bezier(0.5, 0, 0.2, 1)',
      fill: 'forwards',
    })
  }
  const hide = () => road.current!.classList.remove('shown')
  return (
    <div
      className="atlas"
      ref={box}
      onPointerMove={tilt}
      onPointerLeave={settle}
    >
      <img src="/atlas.webp" alt="The five worlds joined by a thread of gold" />
      <img className="layer mid" src="/atlas.webp" alt="" aria-hidden="true" />
      <img className="layer near" src="/atlas.webp" alt="" aria-hidden="true" />
      <svg className="road" ref={road} aria-hidden="true">
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse">
            <path pathLength={1} />
          </mask>
        </defs>
        <path className="glow" mask={`url(#${id})`} />
        <path className="dash" mask={`url(#${id})`} />
      </svg>
      <div className="pins">
        {worlds.map((w, i) => (
          <button
            key={i}
            aria-label={'Visit ' + w.name}
            disabled={i > save.open}
            onClick={() => start(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && draw(i)}
            onPointerLeave={hide}
            onFocus={() => draw(i)}
            onBlur={hide}
          >
            {count(save.won, i) >= 2 ? '✓' : i + 1}
          </button>
        ))}
      </div>
      <div className="album">
        <small>Stickers</small>
        {worlds.map((w, i) => (
          <i
            className={count(save.won, i) === 5 ? 'earned' : ''}
            key={i}
            title={w.name + ' · Win all five games'}
          >
            <WorldMark world={i} />
          </i>
        ))}
      </div>
    </div>
  )
}

/** The list of worlds as an accordion: the row under the mouse or keyboard
 *  focus opens with a FLIP height animation, its name floods with the
 *  world's colour and a small live scene of that world plays behind it. */
export function WorldList({ save, start, calm }: Props) {
  const list = useRef<HTMLDivElement>(null),
    flip = useRef<Flip.FlipState | null>(null),
    intent = useRef(0),
    stage = useRef<{
      mount: (el: HTMLElement, i: number) => void
      dispose: () => void
    } | null>(null)
  const [open, setOpen] = useState(Math.min(save.open, worlds.length - 1)),
    [ready, setReady] = useState(false)
  function choose(i: number, wait = 90) {
    clearTimeout(intent.current)
    if (i > save.open) return
    intent.current = window.setTimeout(() => {
      if (i === open) return
      if (!calm) flip.current = Flip.getState(list.current!.children)
      setOpen(i)
    }, wait)
  }
  useLayoutEffect(() => {
    const state = flip.current
    flip.current = null
    if (!state) return
    const tween = Flip.from(state, {
      duration: 0.6,
      ease: 'expo.out',
      scale: false,
      simple: true,
    })
    return () => {
      tween.kill()
    }
  }, [open])
  useEffect(() => {
    if (calm) return
    let live = true
    import('./vignettes')
      .then((m) => {
        if (!live) return
        stage.current = m.createStage()
        setReady(!!stage.current)
      })
      .catch(() => {})
    return () => {
      live = false
      clearTimeout(intent.current)
      stage.current?.dispose()
      stage.current = null
    }
  }, [calm])
  useEffect(() => {
    const host =
      list.current?.children[open]?.querySelector<HTMLElement>('.stage')
    if (ready && host) stage.current?.mount(host, open)
  }, [open, ready])
  return (
    <div
      className="map"
      ref={list}
      onPointerLeave={() => clearTimeout(intent.current)}
    >
      {worlds.map((item, i) => {
        const done = count(save.won, i),
          locked = i > save.open
        return (
          <button
            key={i}
            disabled={locked}
            className={i === open && !locked ? 'open' : undefined}
            style={
              {
                '--sky': item.sky,
                '--ink-world': item.ink,
              } as React.CSSProperties
            }
            onClick={() => start(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && choose(i)}
            onFocus={() => choose(i, 0)}
          >
            <span className="mini">
              <Vignette id={i} />
            </span>
            <span
              className="seal"
              style={{
                background:
                  'conic-gradient(' +
                  item.ink +
                  ' ' +
                  Math.min(100, done * 50) +
                  '%,#cfc3aa 0)',
              }}
            >
              <i>
                <WorldMark world={i} />
              </i>
            </span>
            <span>
              <b className="name">{item.name}</b>
              <small>
                {locked
                  ? 'Restore ' + worlds[i - 1].name + ' to reach here'
                  : item.line}
              </small>
            </span>
            <span className={done === 5 ? 'sticker' : ''}>
              {done === 5 ? '★' : done >= 2 ? '✉' : locked ? '◇' : done + '/2'}
            </span>
            <span className="stage" aria-hidden="true">
              {i === open && !locked && <Vignette id={i} />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
