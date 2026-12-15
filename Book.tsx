import React, {
  lazy,
  Suspense,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import { createRoot } from 'react-dom/client'
import { Butterfly, LockedBook } from './lock'
import { copy, count, key, load, reward, wardrobe, worlds } from './story'
import { sites } from './country'
import { input, clear } from './input'
import '@fontsource/cormorant-garamond/latin-300.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/caveat/latin-500.css'
import './tokens.css'
import './birthday.css'
import './book.css'
import { Leaf, Turn } from './Paper'
import { InkCursor } from './cursor'
import { WorldMark } from './marks'
import { riseTitle } from './motion'
import { gsap } from 'gsap'
const Walk = lazy(() => import('./Walk')),
  Challenge = lazy(() => import('./Challenge')),
  Ending = lazy(() => import('./Ending'))
const paths = {
  book: 'M12 6Q8 2 2 5V20Q8 17 12 21Q16 17 22 20V5Q16 2 12 6V21',
  shirt: 'M8 3L2 6L4 11L7 10V21H17V10L20 11L22 6L16 3Q12 10 8 3Z',
  sound: 'M11 4L5 9H2V15H5L11 20ZM15 8Q19 12 15 16M18 5Q25 12 18 19',
  mute: 'M11 4L5 9H2V15H5L11 20ZM16 9L22 15M16 15L22 9',
  help: 'M9 9A3 3 0 1 1 13 12Q12 12 12 14M12 17V17.3M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12',
  close: 'M5 5L19 19M19 5L5 19',
  arrow: 'M3 12H21L14 5M21 12L14 19',
  map: 'M2 6L9 3L15 6L22 3V18L15 21L9 18L2 21ZM9 3V18M15 6V21',
  butterfly:
    'M12 13C5 -2 -3 5 4 13C0 19 8 24 12 14C16 24 24 19 20 13C27 5 19 -2 12 13ZM12 13L10 5M12 13L14 5',
}
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
function Page({ close, children, name, calm }: any) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    const prior = document.activeElement
    el.showModal()
    el.scrollTop = 0
    const tween = gsap.from(
      el,
      calm
        ? { opacity: 0, duration: 0.15 }
        : {
            rotationY: -56,
            transformPerspective: 1050,
            transformOrigin: 'left',
            opacity: 0,
            duration: 0.66,
            ease: 'expo.out',
          },
    )
    return () => {
      tween.kill()
      el.close()
      if (prior instanceof HTMLElement && prior.isConnected)
        prior.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      aria-label={name}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <button className="close icon" aria-label="Close" onClick={close}>
        <Icon name="close" />
      </button>
      {children}
      {!calm && <Turn />}
    </dialog>
  )
}
import { score, rustle, tone, bark } from './score'
import { Painting, Vignette } from './Painting'
import { Opening } from './Opening'
import './edition.css'
import './folio.css'
// One line of the cover title, split into characters that rise out of a
// clipped line. Screen readers use the heading's aria-label instead.
function Line({ text, gilded }: { text: string; gilded?: boolean }) {
  const chars = Array.from(text, (c, i) => (
    <span className="ch" key={i}>
      {c === ' ' ? '\u00a0' : c}
    </span>
  ))
  return (
    <span className="line" aria-hidden="true">
      {gilded ? <em>{chars}</em> : chars}
    </span>
  )
}
function Hero({ open, save, patch, note, calm, intro, resume }: any) {
  const ref = useRef<HTMLDivElement>(null),
    title = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    if (intro || calm || !title.current) return
    const tl = riseTitle(title.current)
    return () => {
      tl.kill()
    }
  }, [intro, calm])
  useEffect(() => {
    if (calm) return
    function tilt(e: DeviceOrientationEvent) {
      ref.current?.style.setProperty(
        '--pan',
        Math.max(-10, Math.min(10, (e.gamma ?? 0) * 0.5)) + 'px',
      )
    }
    if (save.tilt) window.addEventListener('deviceorientation', tilt)
    return () => window.removeEventListener('deviceorientation', tilt)
  }, [save.tilt, calm])
  return (
    <div
      ref={ref}
      className={intro ? 'hero waiting' : 'hero'}
      onPointerMove={(e) => {
        if (!calm && e.pointerType === 'mouse')
          ref.current?.style.setProperty(
            '--pan',
            (e.clientX / innerWidth - 0.5) * -14 + 'px',
          )
      }}
    >
      <div className="artwork">
        <Painting style={save.style} />
      </div>
      <div className="radiance" />
      <div className="mist" />
      {Array.from({ length: 32 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + '%',
            top: ((i * 63) % 94) + '%',
            animationDelay: -i * 0.86 + 's',
          }}
        />
      ))}
      <header>
        <span className="imprint">
          <Icon name="book" /> A story in five worlds
        </span>
        <nav>
          <button
            className="icon"
            aria-label={save.sound ? 'Mute sound' : 'Enable sound'}
            onClick={() => {
              if (!save.sound) tone(660, save.effects)
              patch({ sound: !save.sound })
            }}
          >
            <Icon name={save.sound ? 'sound' : 'mute'} />
          </button>
          <button
            className="icon"
            aria-label="Help and settings"
            onClick={() => open('Controls')}
          >
            <Icon name="help" />
          </button>
        </nav>
      </header>
      <section className="front">
        <div className="flourish">
          <Butterfly reveal={() => open('Lock')} chime={note}>
            <Icon name="butterfly" />
          </Butterfly>
        </div>
        <p className="kicker">a sketchbook made for one person —</p>
        <h1 aria-label={copy.title} ref={title}>
          <Line text="The Lost" />
          <Line text="Canvas" gilded />
        </h1>
        <svg className="quill" viewBox="0 0 390 27" aria-hidden="true">
          <path
            pathLength="1"
            d="M8 23 Q147 -6 382 11 Q242 4 92 22"
            stroke="currentColor"
            strokeLinecap="round"
            fill="none"
            strokeWidth="2"
          />
        </svg>
        <div className="sub">{copy.subtitle}</div>
        <p>{copy.invitation}</p>
        <button
          className="gold begin"
          onPointerMove={(e) => {
            if (calm || e.pointerType !== 'mouse') return
            const r = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.translate =
              ((e.clientX - r.left) / r.width - 0.5) * 10 +
              'px ' +
              ((e.clientY - r.top) / r.height - 0.5) * 7 +
              'px'
          }}
          onPointerLeave={(e) => (e.currentTarget.style.translate = '')}
          onClick={resume}
        >
          <Icon name="book" />
          {save.won.length || save.readLetters || save.solved >= 0
            ? 'Continue the story'
            : 'Open the sketchbook'}
          <Icon name="arrow" />
        </button>
        <div className="links">
          <button onClick={() => open('Worlds')}>
            <Icon name="map" />
            Worlds
          </button>
          <span className="divider" aria-hidden="true">
            ✦
          </span>
          <button onClick={() => open('Wardrobe')}>
            <Icon name="shirt" />
            Wardrobe
          </button>
        </div>
      </section>
      <div className="folio-meta">8 letters · 5 worlds · 25 games</div>
      <div className="folio-index">
        <span>01</span>
        <div>
          {worlds.map((w, i) => (
            <i key={i} className={i <= save.open ? 'painted' : ''} />
          ))}
        </div>
        05
      </div>
    </div>
  )
}
function Joystick() {
  const look = useRef(0),
    origin = useRef([0, 0])
  function steer(e: React.PointerEvent) {
    const [x, y] = origin.current,
      dx = e.clientX - x,
      dy = e.clientY - y,
      r = Math.max(40, Math.hypot(dx, dy))
    input.x = dx / r
    input.z = dy / r
    const thumb = e.currentTarget.firstElementChild as HTMLElement
    thumb.style.translate = input.x * 32 + 'px ' + input.z * 32 + 'px'
  }
  return (
    <>
      <div
        className="look"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          look.current = e.clientX
        }}
        onPointerMove={(e) => {
          if (e.buttons) {
            input.yaw += (look.current - e.clientX) * 0.009
            look.current = e.clientX
          }
        }}
      />
      <div
        className="padzone"
        onPointerDown={(e) => {
          const el = e.currentTarget,
            r = el.getBoundingClientRect()
          el.setPointerCapture(e.pointerId)
          origin.current = [e.clientX, e.clientY]
          el.style.setProperty('--x', e.clientX - r.left + 'px')
          el.style.setProperty('--y', e.clientY - r.top + 'px')
          steer(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) steer(e)
        }}
        onLostPointerCapture={(e) => {
          input.x = input.z = 0
          e.currentTarget.removeAttribute('style')
          e.currentTarget.firstElementChild!.removeAttribute('style')
        }}
      >
        <i />
      </div>
      <button
        className="jump"
        onClick={() => {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }))
          window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }))
        }}
      >
        Jump
      </button>
    </>
  )
}
function App() {
  const prompt = useRef<HTMLButtonElement>(null)
  const [save, set] = useState(load)
  const calm =
    save.calm ?? matchMedia('(prefers-reduced-motion: reduce)').matches
  const [intro, show] = useState(!save.visited && !calm)
  const [panel, open] = useState(''),
    [world, enter] = useState(-1),
    [near, approach] = useState(-1),
    [game, choose] = useState(0),
    [gain, earn] = useState(0)
  const [site, locate] = useState(-1)
  // A full-screen leaf turns whenever the cover gives way to a world or back.
  const [leaf, turnLeaf] = useState<{ key: number; world: number } | null>(null)
  const shown = useRef(world)
  useEffect(() => {
    if (shown.current === world) return
    shown.current = world
    if (!calm) turnLeaf((l) => ({ key: (l?.key ?? 0) + 1, world }))
  }, [world])
  const [walking, explore] = useState(false)
  const [gift, unlock] = useState<any>(),
    [flat, flatten] = useState(false),
    [hidden, hide] = useState(document.hidden)
  const fallback = () => {
    flatten(true)
    approach(-1)
  }
  const available = useRef<boolean | undefined>(undefined)
  function canRender() {
    if (available.current === undefined) {
      try {
        const gl = document.createElement('canvas').getContext('webgl2')
        available.current = !!gl
        gl?.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {
        available.current = false
      }
    }
    return available.current
  }
  const w = worlds[world],
    wins = count(save.won, world),
    restored = worlds.filter((_, i) => count(save.won, i) >= 2).length
  const note = (pitch: number) => tone(pitch, save.sound ? save.effects : 0)
  function patch(fields: any) {
    set((s: any) => ({ ...s, ...fields }))
  }
  useEffect(() => {
    if (!save.blocked)
      try {
        localStorage.setItem(key, JSON.stringify(save))
      } catch {
        patch({ blocked: true })
      }
  }, [save])
  useEffect(() => {
    const stop = () => {
      show(false)
      patch({ visited: true })
    }
    const timer = setTimeout(stop, intro ? 8500 : 0)
    const change = () => hide(document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', change)
    }
  }, [])
  useEffect(() => {
    if (
      !save.sound ||
      hidden ||
      ['Letters', 'Envelope', 'Puzzle', 'Stop', 'Wish'].includes(panel)
    )
      return
    return score(
      panel === 'Closing' ? 5 : Math.max(0, world),
      panel === 'Candles' ? save.music * 0.16 : save.music,
    )
  }, [save.sound, save.music, world, panel, hidden])
  useEffect(() => {
    if (!save.sound || !panel) return
    rustle(save.effects)
    if (panel === 'Trail') bark(save.effects)
    if (panel === 'Won') {
      const timers = [523, 659, 784, 1046].map((pitch, i) =>
        setTimeout(() => note(pitch), 110 * i),
      )
      return () => timers.forEach(clearTimeout)
    }
  }, [panel])
  useEffect(() => {
    if (world < 0) return
    let active = true
    const load = () =>
      import('./Challenge')
        .then((m) => (active ? m.prepareGame(world) : undefined))
        .catch(() => {})
    load()
    const timer = setTimeout(() => {
      if (active && wins > 0 && world < 4)
        import('./Challenge')
          .then((m) => m.prepareGame(world + 1))
          .catch(() => {})
    }, 1600)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [world, wins])
  function play(n: number) {
    choose(world * 5 + n)
    open('Game')
  }
  function close() {
    if (panel === 'Roam') {
      enter(-1)
      explore(false)
      open('')
      clear()
      return
    }
    if (panel === 'Game' || panel === 'Won') return open('Roam')
    if (['Puzzle', 'Stop', 'Envelope', 'Letters'].includes(panel))
      return open('Roam')
    if (w) explore(true)
    open('')
    clear()
  }
  useEffect(() => {
    if (panel || intro) {
      clear()
      return
    }
    function press(e: KeyboardEvent) {
      if (e.key === 'Escape' && w) open('Controls')
      if (e.key.toLowerCase() === 'j') open('Worlds')
      if (e.key.toLowerCase() === 'e' && w)
        near >= 0 ? play(near) : open('Games')
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [panel, world, near, intro])
  function resume() {
    open('Roam')
  }
  function visit(i: number) {
    locate(i)
    if (i >= 10) open('Stop')
    else if (i === save.solved && i === save.readLetters)
      open(gift ? 'Envelope' : 'Lock')
    else open('Puzzle')
  }
  function start(i: number, station?: number) {
    if (panel === 'Roam') patch({ open: Math.max(save.open, i) })
    explore(false)
    enter(i)
    clear()
    approach(-1)
    if (station !== undefined) {
      choose(station)
      open('Game')
      return
    }
    if (!save.controls) {
      patch({ controls: true })
      open('Controls')
    } else open('Games')
  }
  function walk(preview = false) {
    if ((flat || !canRender()) && preview)
      return (
        <div className="booth-print">
          <Painting style={save.style} />
        </div>
      )
    if (flat || !canRender())
      return (
        <div
          className="flat"
          style={{
            filter:
              'grayscale(' + (preview ? 0 : 1 - Math.min(1, wins / 2)) + ')',
          }}
        />
      )
    return (
      <Boundary fallback={fallback}>
        <Suspense fallback={<p>Sketching the next page…</p>}>
          <Walk
            key={world}
            world={Math.max(0, world)}
            outfit={save.style}
            won={save.won}
            prompt={prompt}
            paused={!!panel && panel !== 'Won' && !preview}
            wins={wins}
            preview={preview}
            calm={calm}
            near={approach}
            fallback={fallback}
          />
        </Suspense>
      </Boundary>
    )
  }
  const home = () => {
    enter(-1)
    explore(false)
    unlock(undefined)
    open('')
    clear()
  }
  const pages = Array.from({ length: 8 }, (_, i) => (
    <b key={i} className={i < save.readLetters ? 'filled' : ''} />
  ))
  return (
    <main
      className={calm ? 'calm' : ''}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) note(540)
      }}
    >
      {!w ? (
        <div inert={intro}>
          <Hero {...{ open, save, patch, note, calm, intro, resume }} />
        </div>
      ) : (
        <div
          className="field"
          style={{ '--chapter': w.ink } as React.CSSProperties}
        >
          {walking && panel !== 'Roam' ? (
            walk()
          ) : (
            <div className="flat">
              <Vignette id={world} />
              <div
                key={wins}
                className="bleed"
                style={{ opacity: 1 - Math.min(1, wins / 2) }}
              >
                <Vignette id={world} />
              </div>
            </div>
          )}
          {walking && !flat && canRender() && <Joystick />}
          <div className="hud">
            <button onClick={() => open('Worlds')}>
              <small>Worlds · 0{world + 1}</small>
              {w.name}
              <small>
                {wins >= 2 ? 'Page restored' : wins + ' / 2 games won'}
              </small>
            </button>
            <button aria-label="Letters" onClick={() => open('Letters')}>
              {pages}
            </button>
            <button
              className="icon"
              aria-label="Controls"
              onClick={() => open('Controls')}
            >
              <Icon name="help" />
            </button>
          </div>
          <button
            ref={prompt}
            className={'gold play' + (near >= 0 ? ' projected' : '')}
            onClick={() => (near < 0 ? open('Games') : play(near))}
          >
            {near < 0
              ? 'Choose a game'
              : (matchMedia('(pointer:coarse)').matches ? '' : 'E · ') +
                'Play ' +
                w.games[near]}
          </button>
        </div>
      )}
      <InkCursor calm={calm} />
      {save.blocked && <aside>{copy.storage}</aside>}
      {panel && (
        <Page
          key={panel}
          name={panel}
          calm={calm || panel === 'Roam'}
          close={close}
        >
          {panel === 'Controls' && (
            <>
              <small>Mira & Pip</small>
              <h2>Controls</h2>
              <p>
                Follow each clue to a landmark. Tap the landscape or use arrow
                keys to walk. Atlas shows the whole route. Investigate to earn
                each letter. Walk up to the amber lanterns to play. Q switches
                companions, V waits and G follows.
              </p>
              <p>
                In the five game areas, win two different games to restore each
                page. Drag to look. Use the thumb pad or WASD to walk. Shift
                runs, X brakes, Space jumps, F flips, R leaps, C crouches and B
                dances.
              </p>
              <p>
                Q switches companions. V waits, G follows. E plays, J opens
                Worlds and Esc pauses.
              </p>
              {typeof DeviceOrientationEvent !== 'undefined' &&
                matchMedia('(pointer:coarse)').matches && (
                  <label>
                    <input
                      type="checkbox"
                      checked={!!save.tilt}
                      onChange={async (e) => {
                        const on = e.target.checked
                        try {
                          const permission = (DeviceOrientationEvent as any)
                            .requestPermission
                          const allowed =
                            !permission ||
                            !on ||
                            (await permission.call(DeviceOrientationEvent)) ===
                              'granted'
                          patch({ tilt: on && allowed, tiltError: !allowed })
                        } catch {
                          patch({ tilt: false, tiltError: true })
                        }
                      }}
                    />{' '}
                    Cover tilt {save.tiltError && '· Permission required'}
                  </label>
                )}
              <label>
                <input
                  type="checkbox"
                  checked={calm}
                  onChange={() => patch({ calm: !calm })}
                />{' '}
                Calm mode
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!!save.sound}
                  onChange={() => patch({ sound: !save.sound })}
                />{' '}
                Sound
              </label>
              {['music', 'effects'].map((k) => (
                <label key={k}>
                  {k}
                  <input
                    type="range"
                    value={save[k]}
                    step=".05"
                    min="0"
                    max="1"
                    onChange={(e) => patch({ [k]: +e.target.value })}
                  />
                </label>
              ))}
              <button
                className="gold"
                onClick={() => (w ? open('Games') : close())}
              >
                Got it
              </button>
              {w && <button onClick={home}>Return to title</button>}
              <p>
                <a href="/legacy.html">Detective Journal</a>
              </p>
            </>
          )}
          {panel === 'Worlds' && (
            <>
              <div className="atlas">
                <img
                  src="/atlas.webp"
                  alt="The five worlds joined by a thread of gold"
                />
                <div className="pins">
                  {worlds.map((w, i) => (
                    <button
                      key={i}
                      aria-label={'Visit ' + w.name}
                      disabled={i > save.open}
                      onClick={() => start(i)}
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
              <div className="directory">
                <small>✦ {save.colour} colour ✦</small>
                <h2>Worlds</h2>
                <div className="map">
                  {worlds.map((item, i) => {
                    const done = count(save.won, i),
                      locked = i > save.open
                    return (
                      <button
                        key={i}
                        disabled={locked}
                        onClick={() => start(i)}
                      >
                        <span
                          className="mini"
                          style={{ filter: done < 2 ? 'grayscale(1)' : 'none' }}
                        >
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
                          {item.name}
                          <small>
                            {locked
                              ? 'Restore ' +
                                worlds[i - 1].name +
                                ' to reach here'
                              : item.line}
                          </small>
                        </span>
                        <span className={done === 5 ? 'sticker' : ''}>
                          {done === 5
                            ? '★'
                            : done >= 2
                              ? '✉'
                              : locked
                                ? '◇'
                                : done + '/2'}
                        </span>
                      </button>
                    )
                  })}
                </div>
                {restored === 5 && (
                  <button
                    className="gold"
                    onClick={() => open(gift ? 'Trail' : 'Lock')}
                  >
                    The letter trail
                  </button>
                )}
                <div className="row">
                  <button onClick={() => open('Letters')}>
                    Letters · {save.readLetters}/8
                  </button>
                  <button onClick={resume}>Open world</button>
                  <button onClick={home}>Title</button>
                </div>
              </div>
            </>
          )}
          {panel === 'Wardrobe' && (
            <>
              <h2>Wardrobe</h2>
              <div className="booth">
                {walk(true)}
                <div
                  className="dab"
                  key={JSON.stringify(save.style)}
                  style={{ background: save.style.dress }}
                />
              </div>
              {Object.entries(wardrobe).map(([part, colors]) => (
                <div className="swatches" key={part}>
                  {part}
                  {colors.map((color, i) => (
                    <button
                      key={color}
                      style={{ background: color }}
                      aria-pressed={save.style[part] === color}
                      aria-label={
                        part +
                        ' ' +
                        {
                          dress: ['orange', 'rose', 'teal', 'violet'],
                          ribbon: ['red', 'gold', 'cream', 'green'],
                          coat: ['chestnut', 'honey', 'brown', 'cream'],
                          collar: ['navy', 'teal', 'red', 'orange'],
                          skin: ['peach', 'tan', 'umber', 'brown'],
                          hair: ['black', 'brown', 'auburn', 'blonde'],
                        }[part]![i]
                      }
                      onClick={() =>
                        patch({ style: { ...save.style, [part]: color } })
                      }
                    />
                  ))}
                </div>
              ))}
            </>
          )}
          {panel === 'Games' && (
            <>
              <div className="chapter-art">
                <Vignette id={world} />
              </div>
              <small>
                Page 0{world + 1} · {wins}/5
              </small>
              <h2>{w.name}</h2>
              <p className="chapter-line">{w.line}</p>
              <p>
                {wins >= 2
                  ? 'Colour restored. Follow the clue in the open world.'
                  : 'Win two different games to restore this page.'}
              </p>
              <div className="list">
                {w.games.map((name, i) => (
                  <button key={i} onClick={() => play(i)}>
                    <i aria-hidden="true">{w.symbols.split(' ')[i]}</i>
                    {name}
                    <span>{save.won.includes(world * 5 + i) ? '✓' : '→'}</span>
                  </button>
                ))}
              </div>
              <button
                className="gold"
                onClick={() => {
                  if (!canRender() || flat) return close()
                  patch({
                    campX: sites[world].x,
                    campY: sites[world].y,
                    bearing: 0,
                  })
                  resume()
                }}
              >
                Explore
              </button>
              <button onClick={resume}>Open world</button>
              <button onClick={close}>Practice clearing</button>
              <button onClick={() => open('Worlds')}>Worlds</button>
            </>
          )}
          <ChunkBoundary key={panel}>
            <Suspense fallback={<p>Turning the page…</p>}>
              {panel === 'Game' && (
                <Challenge
                  id={game}
                  note={note}
                  win={(amount) => {
                    patch(reward(save, game, amount))
                    earn(amount)
                    open('Won')
                    note(880)
                  }}
                />
              )}
              {panel === 'Won' && (
                <>
                  <div className="chapter-art restored">
                    <Vignette id={world} />
                  </div>
                  <div className="bloom">{wins >= 2 ? '✉' : '✦'}</div>
                  <div className="splatter">
                    {Array.from({ length: 18 }, (_, i) => (
                      <i
                        key={i}
                        style={{
                          rotate: i * 20 + 'deg',
                          background: worlds[i % 5].ink,
                        }}
                      />
                    ))}
                  </div>
                  <h2>+{gain} colour</h2>
                  <p>
                    {wins === 5
                      ? 'A gold star for your collection!'
                      : wins >= 2
                        ? 'Page restored. Keep following the clues.'
                        : 'One more drawing to find.'}
                  </p>
                  <button
                    className="gold"
                    onClick={() => open(wins >= 2 ? 'Worlds' : 'Games')}
                  >
                    {wins >= 2 ? 'Worlds' : 'Next drawing'}
                  </button>
                  <button onClick={resume}>Open world</button>
                </>
              )}
              {panel === 'Lock' && (
                <LockedBook
                  unlock={(data: any) => {
                    unlock(data)
                    open(
                      save.solved === save.readLetters && save.readLetters < 8
                        ? 'Envelope'
                        : 'Trail',
                    )
                  }}
                />
              )}
              {[
                'Roam',
                'Stop',
                'Puzzle',
                'Envelope',
                'Trail',
                'Letters',
                'Book',
                'Candles',
                'Wish',
                'Closing',
              ].includes(panel) && (
                <Ending
                  {...{
                    gift,
                    save,
                    panel,
                    open,
                    home,
                    patch,
                    site,
                    visit,
                    start,
                    note,
                    calm,
                  }}
                />
              )}
            </Suspense>
          </ChunkBoundary>
        </Page>
      )}
      {intro && (
        <Opening
          volume={save.sound ? save.effects : 0}
          skip={() => {
            show(false)
            patch({ visited: true })
          }}
        />
      )}
      {leaf && (
        <Leaf
          key={leaf.key}
          title={leaf.world < 0 ? copy.title : worlds[leaf.world].name}
          chapter={leaf.world}
          back={leaf.world < 0}
          done={() => turnLeaf((l) => (l?.key === leaf.key ? null : l))}
        />
      )}
    </main>
  )
}
class ChunkBoundary extends React.Component<
  React.PropsWithChildren,
  { error: boolean }
> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    if (this.state.error)
      return (
        <>
          <h2>This page got caught in the wind.</h2>
          <p>Check your connection and reload to try again.</p>
          <button className="gold" onClick={() => location.reload()}>
            Reload
          </button>
        </>
      )
    return this.props.children
  }
}
class Boundary extends React.Component<any, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  componentDidCatch() {
    this.props.fallback()
  }
  render() {
    return this.state.error ? null : this.props.children
  }
}
createRoot(document.querySelector('#root')!).render(<App />)
