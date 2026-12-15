import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import * as T from 'three'
import { actor, part } from './actors'
import './dance.css'

// The last page: the eight letter-writers walk in, in letter order, and
// dance. Names come from each letter's signature at run time, never from
// the bundle. Looks are by letter number only.
type Look = {
  skin: string
  hair: string
  dress: string
  ribbon: string
  pants?: string
  boy?: boolean
  style?: 'bun' | 'bunR' | 'buns' | 'long' | 'short'
  move: 'dance' | 'out' | 'hop' | 'twirl'
}
const looks: Look[] = [
  {
    boy: true,
    skin: '#b76c46',
    hair: '#241b1d',
    dress: '#d98a2b',
    pants: '#3b2a4a',
    ribbon: '#fff',
    move: 'out',
  },
  {
    skin: '#efab79',
    hair: '#241b1d',
    dress: '#d74263',
    ribbon: '#ffcc55',
    style: 'buns',
    move: 'dance',
  },
  {
    boy: true,
    skin: '#ffd5b0',
    hair: '#452720',
    dress: '#1f8a8f',
    pants: '#2b2f4a',
    ribbon: '#fff',
    move: 'hop',
  },
  {
    boy: true,
    skin: '#efab79',
    hair: '#241b1d',
    dress: '#3fae78',
    pants: '#33304a',
    ribbon: '#fff',
    move: 'twirl',
  },
  {
    boy: true,
    skin: '#b76c46',
    hair: '#241b1d',
    dress: '#d0483c',
    pants: '#2d2a3a',
    ribbon: '#fff',
    move: 'dance',
  },
  {
    skin: '#ffd5b0',
    hair: '#452720',
    dress: '#7b64c9',
    ribbon: '#fbebda',
    style: 'long',
    move: 'twirl',
  },
  {
    skin: '#efab79',
    hair: '#241b1d',
    dress: '#e86fa8',
    ribbon: '#ffcc55',
    style: 'bun',
    move: 'hop',
  },
  {
    skin: '#efab79',
    hair: '#2a1b18',
    dress: '#5a4cb0',
    ribbon: '#ffcc55',
    style: 'bunR',
    move: 'out',
  },
]
export const inks = [
  '#8a4b20',
  '#a8325e',
  '#1d6a72',
  '#2f7a5e',
  '#b0443a',
  '#5f4aa0',
  '#b5467a',
  '#4d3f97',
]
const tune = [440, 554, 659, 880, 830, 659, 554, 493.88]
const LOOP = (Math.PI * 4) / 6,
  TAU = Math.PI * 2

function dress(root: T.Object3D, look: Look) {
  const body = root.children[0].children[0],
    head = body.children[0],
    bun = head.children.slice(2, 9)
  if (look.boy) {
    bun.forEach((m) => (m.visible = false))
    head.children.forEach((m) => {
      if (
        (m as T.Mesh).isMesh &&
        Math.abs(Math.abs(m.position.x) - 0.36) < 0.01
      )
        m.visible = false
    })
    part(head, look.hair, 0, 0.13, -0.03, 0.4, 0.31, 0.365)
    part(head, look.hair, 0.06, 0.33, 0.13, 0.21, 0.1, 0.17).rotation.z = -0.3
    body.children.slice().forEach((c) => {
      if ((c as T.Group).isGroup && Math.abs(c.position.y - 0.989) < 0.001)
        c.visible = false
      if ((c as T.Mesh).isMesh && c.position.y > 0.97 && c.position.y < 1)
        c.visible = false
      if ((c as T.Group).isGroup && Math.abs(c.position.y - 0.7) < 0.001)
        part(c, look.pants!, 0, -0.17, 0, 0.098, 0.2, 0.1)
    })
    part(body, look.dress, 0, 0.92, 0, 0.212, 0.15, 0.162)
    part(body, look.pants!, 0, 0.74, 0, 0.2, 0.12, 0.15)
  } else if (look.style === 'bunR' || look.style === 'buns') {
    const set =
      look.style === 'buns'
        ? bun.map((m) => {
            const c = m.clone()
            head.add(c)
            return c
          })
        : bun
    for (const m of set) {
      m.position.x *= -1
      m.rotation.z *= -1
    }
  } else if (look.style === 'long') {
    bun.forEach((m, i) => (m.visible = i === 1))
    part(head, look.hair, 0, -0.32, -0.13, 0.37, 0.56, 0.22)
    part(head, look.hair, 0, -0.05, -0.1, 0.405, 0.35, 0.33)
  }
  return head
}

function stage(
  canvas: HTMLCanvasElement,
  tags: (HTMLElement | null)[],
  calm: boolean,
  arrive: (n: number) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.setClearColor(0, 0)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 80)
  scene.add(new T.HemisphereLight('#fff5df', '#efb494', 1.93))
  const sun = new T.DirectionalLight('#ffefcd', 2.4)
  sun.position.set(4, 6, 4)
  const rim = new T.DirectionalLight('#ff8fd0', 1.6)
  rim.position.set(-3, 3, -4)
  const fill = new T.PointLight('#ffb26b', 8, 14)
  fill.position.set(0, 2, 4)
  scene.add(sun, rim, fill)
  const glow = document.createElement('canvas')
  glow.width = glow.height = 64
  const g = glow.getContext('2d')!,
    grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(1, '#fff0')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  const blob = new T.CanvasTexture(glow),
    plane = new T.PlaneGeometry()
  const dancers = looks.map((look) => {
    const root = actor(scene, false, look),
      head = dress(root, look)
    const shadow = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({
        color: '#14060f',
        map: blob,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
    )
    shadow.rotation.x = -Math.PI / 2
    scene.add(shadow)
    root.visible = calm
    return {
      root,
      head,
      shadow,
      look,
      spot: new T.Vector3(),
      from: new T.Vector3(),
      here: false,
    }
  })
  let width = 1,
    height = 1,
    picked = -1,
    rows = false,
    low: boolean[] = []
  const probe = new T.Vector3()
  // Fit every dancer, arms and hops included, inside the canvas with room for the name tags.
  function extents() {
    let x0 = 9,
      x1 = -9,
      y0 = 9,
      y1 = -9
    for (const d of dancers)
      for (const [dx, y, dz] of [
        [-0.62, 0, 0.35],
        [0.62, 0, 0.35],
        [-0.62, 2.75, 0],
        [0.62, 2.75, 0],
        [0, 0, -0.35],
      ]) {
        probe.set(d.spot.x + dx, y, d.spot.z + dz).project(camera)
        x0 = Math.min(x0, probe.x)
        x1 = Math.max(x1, probe.x)
        y0 = Math.min(y0, probe.y)
        y1 = Math.max(y1, probe.y)
      }
    return { x0, x1, y0, y1 }
  }
  function layout() {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    const aspect = width / height
    rows = aspect < 1.05 || width < 480
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = aspect
    camera.clearViewOffset()
    dancers.forEach((d, i) => {
      if (rows) {
        const j = i % 4,
          back = i < 4
        d.spot.set(
          (j - 1.5) * 1.08 + (back ? -0.27 : 0.27),
          0,
          back ? -2.6 : 1.3,
        )
      } else
        d.spot.set(
          (i - 3.5) * 1.22,
          0,
          -1.3 * Math.sin((Math.PI * (i + 0.5)) / 8) + 0.5,
        )
    })
    const tilt = rows ? 0.62 : 0.2,
      centre = rows ? -0.65 : 0
    // Room for names below the feet, and above the heads of the back row in portrait.
    const below = width < 1000 ? 66 : 40,
      above = rows ? (width < 1000 ? 60 : 34) : 8,
      side = Math.max(24, width * 0.05)
    const at = (dist: number) => {
      camera.position.set(
        0,
        1.25 + Math.sin(tilt) * dist,
        centre + Math.cos(tilt) * dist,
      )
      camera.lookAt(0, 1.25, centre)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      return extents()
    }
    let near = 4,
      far = 80
    for (let k = 0; k < 24; k++) {
      const mid = (near + far) / 2,
        e = at(mid),
        fits =
          ((e.x1 - e.x0) / 2) * width <= width - 2 * side &&
          ((e.y1 - e.y0) / 2) * height <= height - below - above
      if (fits) far = mid
      else near = mid
    }
    const dist = far,
      e = at(dist)
    // Centre the group, then nudge it up so the tags under the feet stay on the canvas.
    const ox = ((e.x0 + e.x1) / 2) * (width / 2),
      oy = -((e.y0 + e.y1) / 2) * (height / 2) + (below - above) / 2
    camera.setViewOffset(width, height, ox, oy, width, height)
    camera.updateProjectionMatrix()
    // Where neighbours stand closer than their names are wide, alternate the names up and down.
    const xs = dancers.map((d) => {
      probe.copy(d.spot).project(camera)
      return ((probe.x + 1) / 2) * width
    })
    const wide = tags.map(
      (t) => (t?.firstElementChild as HTMLElement)?.offsetWidth || 90,
    )
    low = dancers.map(() => false)
    for (const group of rows
      ? [
          [0, 1, 2, 3],
          [4, 5, 6, 7],
        ]
      : [[0, 1, 2, 3, 4, 5, 6, 7]]) {
      const order = group.slice().sort((a, b) => xs[a] - xs[b])
      const crowded = order.some(
        (a, k) =>
          k &&
          xs[a] - xs[order[k - 1]] < (wide[a] + wide[order[k - 1]]) / 2 + 6,
      )
      if (crowded) order.forEach((a, k) => (low[a] = k % 2 === 1))
    }
    const reach =
      Math.tan((camera.fov * Math.PI) / 360) * aspect * (dist + 2) + 1.6
    dancers.forEach((d, i) => {
      const side = d.spot.x < 0 || (d.spot.x === 0 && i < 4) ? -1 : 1
      d.from.set(side * reach, 0, d.spot.z + 0.4)
    })
  }
  layout()
  const resize = new ResizeObserver(() => {
    layout()
    if (calm) draw(0.3)
  })
  resize.observe(canvas)
  const v = new T.Vector3(),
    top = new T.Vector3()
  function place(i: number) {
    const d = dancers[i],
      tag = tags[i]
    if (!tag) return
    v.set(d.root.position.x, 0, d.root.position.z).project(camera)
    top.set(d.root.position.x, 2.45, d.root.position.z).project(camera)
    const x = ((v.x + 1) / 2) * width,
      y = ((1 - v.y) / 2) * height,
      y0 = ((1 - top.y) / 2) * height,
      h = Math.max(40, y - y0)
    tag.style.transform = `translate(${x}px, ${y0}px) translateX(-50%)`
    tag.style.setProperty('--h', h + 'px')
    tag.toggleAttribute('data-here', d.here)
    tag.toggleAttribute('data-up', rows && i < 4)
    tag.toggleAttribute('data-low', !!low[i])
  }
  function pose(i: number, t: number) {
    const d = dancers[i],
      { root, head, look } = d,
      q = (t / LOOP + i * 0.17) % 1,
      tt = q * LOOP,
      out = look.move === 'out',
      yaw = d.spot.x * -0.06
    root.userData.animate(
      tt,
      tt * 6,
      out ? 1 : 0,
      out ? '' : 'dance',
      out ? 1 : 0,
    )
    head.rotation.y = 0.16 * Math.sin(q * TAU)
    head.rotation.z = 0.08 * Math.sin(q * TAU * 2 + 1)
    root.rotation.y = yaw + (look.move === 'twirl' ? TAU * q : 0)
    root.position.copy(d.spot)
    root.position.y =
      look.move === 'hop'
        ? 0.26 * Math.abs(Math.sin(q * TAU * 2))
        : out
          ? 0.06 * Math.abs(Math.sin(q * TAU * 2))
          : 0
  }
  function draw(t: number) {
    dancers.forEach((d, i) => {
      if (calm) {
        d.here = d.root.visible = true
        pose(i, t)
      }
      d.shadow.visible = d.root.visible
      d.shadow.position.set(d.root.position.x, 0.003, d.root.position.z)
      const s = i === picked ? 1.7 : 1.25
      d.shadow.scale.set(s, s * 0.62, 1)
      ;(d.shadow.material as T.MeshBasicMaterial).color.set(
        i === picked ? '#f6d58e' : '#14060f',
      )
      ;(d.shadow.material as T.MeshBasicMaterial).opacity =
        i === picked ? 0.9 : 0.7
      place(i)
    })
    renderer.render(scene, camera)
  }
  let frame = 0,
    begin = performance.now(),
    count = calm ? 8 : 0
  const speed = 2.4
  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    if (document.hidden) return
    const t = (now - begin) / 1000
    dancers.forEach((d, i) => {
      const start = 0.4 + i * 0.55
      if (t < start) return
      d.root.visible = true
      const walk = d.from.distanceTo(d.spot) / speed,
        k = (t - start) / walk
      if (k < 1) {
        d.root.position.lerpVectors(d.from, d.spot, k)
        d.root.rotation.y = Math.atan2(d.spot.x - d.from.x, d.spot.z - d.from.z)
        d.root.userData.animate(t, (t - start) * 9, 1, '', 0)
        d.here = false
      } else {
        if (!d.here && i + 1 > count) {
          count = i + 1
          arrive(count)
        }
        d.here = true
        pose(i, t - start - walk)
      }
    })
    draw(t)
  }
  if (calm) {
    arrive(8)
    draw(0.3)
  } else frame = requestAnimationFrame(tick)
  canvas.addEventListener('webglcontextlost', () => cancelAnimationFrame(frame))
  return {
    pick(i: number) {
      picked = i
      if (calm) draw(0.3)
    },
    again() {
      if (calm) return
      begin = performance.now()
      count = 0
      dancers.forEach((d) => {
        d.here = false
        d.root.visible = false
      })
      arrive(0)
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      scene.traverse((o) => {
        const m = o as T.Mesh
        if (m.isMesh) {
          m.geometry.dispose()
          ;(Array.isArray(m.material) ? m.material : [m.material]).forEach(
            (x) => x.dispose(),
          )
        }
      })
      blob.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export default function Dance({ gift, open, home, note, calm }: any) {
  const canvas = useRef<HTMLCanvasElement>(null),
    tags = useRef<(HTMLButtonElement | null)[]>([]),
    engine = useRef<ReturnType<typeof stage> | null>(null),
    timers = useRef<number[]>([]),
    close = useRef<HTMLButtonElement>(null),
    floor = useRef<HTMLDivElement>(null),
    heading = useRef<HTMLElement>(null),
    actions = useRef<HTMLElement>(null)
  const [flat, setFlat] = useState(false),
    [here, setHere] = useState(calm ? 8 : 0),
    [pick, choose] = useState(-1)
  const letters: any[] = gift?.letters || []
  const name = (i: number) => {
    const l = letters[i]
    return (l && typeof l === 'object' && l.from) || 'Friend ' + (i + 1)
  }
  const text = (i: number) => {
    const l = letters[i]
    return typeof l === 'string'
      ? l
      : l?.text || 'This page is waiting for a letter.'
  }
  function play() {
    timers.current.forEach(clearTimeout)
    timers.current = tune.map((n, i) =>
      window.setTimeout(() => note(n), i * 310),
    )
  }
  // The dance floor is the band between the heading and the buttons.
  useLayoutEffect(() => {
    const room = floor.current!.parentElement!
    function fit() {
      const top = heading.current!.offsetTop + heading.current!.offsetHeight,
        end = actions.current!.offsetTop
      floor.current!.style.top = top + 6 + 'px'
      floor.current!.style.height = Math.max(160, end - top - 12) + 'px'
    }
    fit()
    const watch = new ResizeObserver(fit)
    for (const el of [room, heading.current!, actions.current!])
      watch.observe(el)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    try {
      engine.current = stage(canvas.current!, tags.current, calm, setHere)
    } catch {
      setFlat(true)
      setHere(8)
    }
    return () => {
      timers.current.forEach(clearTimeout)
      engine.current?.dispose()
      engine.current = null
    }
  }, [])
  useEffect(() => {
    engine.current?.pick(pick)
    if (pick >= 0) close.current?.focus({ preventScroll: true })
  }, [pick])
  return (
    <div className={'dance' + (flat ? ' flat' : '')}>
      <div className="night" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 97) + '%',
              animationDelay: -i * 2.1 + 's',
            }}
          />
        ))}
      </div>
      <header ref={heading}>
        <small>✦ The last page ✦</small>
        <h2>
          Happy birthday, <em>{gift?.name || 'Friend'}</em>
        </h2>
        <p>
          {here < 8
            ? 'Eight friends are on their way…'
            : 'Eight friends came to dance. Tap one to open their letter.'}
        </p>
      </header>
      <button
        className="again"
        onClick={() => (engine.current?.again(), play())}
      >
        ♪ One more dance
      </button>
      <div className="floor" ref={floor}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="friends">
          {looks.map((_, i) => (
            <button
              key={i}
              ref={(el) => {
                tags.current[i] = el
              }}
              className={pick === i ? 'picked' : ''}
              style={{ '--tint': inks[i] } as React.CSSProperties}
              onClick={() => choose(i)}
              aria-label={'Open letter ' + (i + 1) + ' from ' + name(i)}
            >
              <span>
                <b>{i + 1}</b>
                {name(i)}
              </span>
            </button>
          ))}
        </div>
      </div>
      {pick >= 0 && (
        <section
          className="dance-letter"
          role="region"
          aria-label={'Letter ' + (pick + 1) + ' from ' + name(pick)}
          style={{ '--tint': inks[pick] } as React.CSSProperties}
        >
          <button
            ref={close}
            className="shut"
            aria-label="Close letter"
            onClick={() => choose(-1)}
          >
            ×
          </button>
          <small>Letter {pick + 1} of 8</small>
          <h3>From {name(pick)}</h3>
          <div className="words">{text(pick)}</div>
        </section>
      )}
      <nav className="dance-actions" ref={actions}>
        <button className="gold" onClick={() => open('Wish')}>
          Make a wish
        </button>
        <button onClick={() => open('Letters')}>Read all eight letters</button>
        <button onClick={home}>Return to the title</button>
      </nav>
    </div>
  )
}
