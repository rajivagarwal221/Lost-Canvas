import React, { useState, useEffect, useRef, lazy } from 'react'
import { copy } from './story'
import { Roam } from './Roam'
import { sites } from './country'
import { Puzzle } from './puzzles'
import './journey.css'
import { Candles, Stop } from './birthday'
const Dance = lazy(() => import('./Dance'))

type Letter = {
  from?: string
  text?: string
  photo?: string
  voice?: string
  transcript?: string
  doodle?: string
  question?: string
  answer?: string
}
function LetterPage({
  item,
  calm,
  children,
}: {
  children?: React.ReactNode
  item: Letter
  calm: boolean
}) {
  const [opened, reveal] = useState(false),
    // sealed → cracked → open → rising, then the letter itself
    [stage, setStage] = useState<'sealed' | 'cracked' | 'open' | 'rising'>(
      'sealed',
    ),
    envelope = useRef<HTMLDivElement>(null),
    [answered, solve] = useState(!item.question || !item.answer),
    [wrong, warn] = useState(false)
  const [length, write] = useState(0)
  const start = useRef(0),
    text = item.text || 'This page is waiting for a letter.'
  function breakSeal() {
    if (stage !== 'sealed') return
    if (calm) return reveal(true)
    setStage('cracked')
  }
  useEffect(() => {
    if (stage === 'sealed') return
    const next = { cracked: 'open', open: 'rising', rising: '' }[stage],
      wait = { cracked: 420, open: 700, rising: 900 }[stage]
    const timer = setTimeout(
      () => (next ? setStage(next as typeof stage) : reveal(true)),
      wait,
    )
    return () => clearTimeout(timer)
  }, [stage])
  useEffect(() => {
    if (!opened || length >= text.length || calm) return
    const timer = setTimeout(() => write(length + 1), 36)
    return () => clearTimeout(timer)
  }, [opened, length, calm, text])
  if (!answered)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const guess = String(new FormData(e.currentTarget).get('guess'))
            .trim()
            .toLowerCase()
          if (guess && guess === item.answer?.trim().toLowerCase()) solve(true)
          else warn(true)
        }}
      >
        <label>
          To unlock this letter, solve this…<p>{item.question}</p>
          <input name="guess" type="text" required />
        </label>
        {wrong && <p role="alert">Try another answer, says Pip.</p>}
        <button className="gold">Check answer</button>
      </form>
    )
  if (!opened)
    return (
      <div
        ref={envelope}
        className={'envelope ' + stage}
        onPointerMove={(e) => {
          // Tilt toward the pointer, at most 6 degrees.
          if (calm || e.pointerType !== 'mouse' || stage !== 'sealed') return
          const r = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty(
            '--tilt-x',
            ((e.clientY - r.top) / r.height - 0.5) * -12 + 'deg',
          )
          e.currentTarget.style.setProperty(
            '--tilt-y',
            ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg',
          )
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty('--tilt-x')
          e.currentTarget.style.removeProperty('--tilt-y')
        }}
      >
        <div className="env-pocket">
          <div className="env-paper" aria-hidden="true" />
          <div className="env-lip" aria-hidden="true" />
          <div className="env-flap" aria-hidden="true" />
          <button
            className="wax"
            aria-label="Break seal"
            disabled={stage !== 'sealed'}
            onPointerDown={(e) => {
              start.current = e.clientX
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              if (e.buttons && Math.abs(e.clientX - start.current) > 35)
                breakSeal()
            }}
            onClick={breakSeal}
          >
            <span className="whole">LC</span>
            <span className="shard" />
            <span className="shard" />
            <span className="shard" />
            {Array.from({ length: 12 }, (_, i) => (
              <i
                key={i}
                style={{ '--a': i * 30 + 'deg' } as React.CSSProperties}
              />
            ))}
          </button>
        </div>
        <p>Slide or tap the seal</p>
      </div>
    )
  return (
    <>
      <article className="letter">
        <button autoFocus onClick={() => write(text.length)} aria-label={text}>
          {calm ? text : text.slice(0, length)}
        </button>
        {item.photo && <img alt="A memory from your friend" src={item.photo} />}
        {item.doodle && <p>{item.doodle}</p>}
        {item.voice && item.transcript && (
          <>
            <audio controls src={item.voice} />
            <details>
              <summary>Transcript</summary>
              {item.transcript}
            </details>
          </>
        )}
        <p>— {item.from || 'Your friend'}</p>
      </article>
      {(calm || length >= text.length) && children}
    </>
  )
}
function Wish({ finish }: any) {
  const timer = useRef<number>(0)
  const cancel = () => {
    clearTimeout(timer.current)
    timer.current = 0
  }
  const start = () => {
    if (!timer.current && !document.hidden)
      timer.current = window.setTimeout(finish, 1500)
  }
  useEffect(() => {
    document.addEventListener('visibilitychange', cancel)
    return () => {
      document.removeEventListener('visibilitychange', cancel)
      cancel()
    }
  }, [])
  return (
    <>
      <h2>Make a wish</h2>
      <p>Hold for a moment, until the lights rise.</p>
      <button
        className="gold wish"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          start()
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onBlur={cancel}
        onKeyDown={(e) => {
          if (['Enter', ' '].includes(e.key)) start()
        }}
        onKeyUp={cancel}
      >
        Hold to wish
      </button>
    </>
  )
}
import { Painting, tones } from './Painting'
import Garden from './Garden'
import { Folio } from './Folio'
async function poster(gift: any, style: any) {
  const c = document.createElement('canvas')
  c.width = 2400
  c.height = 2160
  const g = c.getContext('2d')!,
    image = new Image()
  image.src = '/lanterns.webp'
  await Promise.all([image.decode(), document.fonts.ready])
  g.fillStyle = '#fff5df'
  g.fillRect(0, 0, c.width, c.height)
  g.save()
  g.translate(72, 72)
  g.scale(2256 / 1536, 2256 / 1536)
  g.drawImage(image, 0, 0)
  g.globalCompositeOperation = 'color'
  for (const { path, color, opacity } of tones(style, true)) {
    g.globalAlpha = opacity
    g.fillStyle = color
    g.fill(new Path2D(path), 'evenodd')
  }
  g.restore()
  g.strokeStyle = '#b58436'
  g.lineWidth = 3
  g.strokeRect(40, 40, c.width - 80, c.height - 80)
  g.textAlign = 'center'
  g.fillStyle = '#133932'
  g.font = '600 141px "Cormorant Garamond"'
  g.fillText('Happy birthday, ' + gift.name, 1200, 1770, 2180)
  g.font = '500 81px Caveat'
  g.fillText(copy.home, 1200, 1900, 2180)
  g.font = '38px Inter'
  g.fillStyle = '#734f26'
  g.fillText(
    'T H E   L O S T   C A N V A S     ✦     ' +
      (gift.date || new Date().toLocaleDateString()),
    1200,
    2040,
    2120,
  )
  const a = document.createElement('a')
  a.download = 'my-canvas.png'
  const blob = await new Promise<Blob | null>((resolve) => c.toBlob(resolve))
  if (!blob) throw Error('PNG unavailable')
  a.href = URL.createObjectURL(blob)
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
export default function Ending({
  panel,
  open,
  gift,
  site,
  visit,
  start,
  save,
  patch,
  note,
  home,
  calm,
}: any) {
  const [index, select] = useState(-1),
    [error, warn] = useState(false)
  const total = save.readLetters
  const timers = useRef<number[]>([])
  const stopTune = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const [slow, practice] = useState(false)
  const item = (i: number) => {
    const memory = gift?.memories?.[i],
      letter = gift?.letters?.[i]
    return {
      ...memory,
      ...letter,
      text:
        typeof letter === 'string'
          ? letter
          : letter?.text || letter?.letter || memory?.letter || memory?.text,
    }
  }
  useEffect(() => {
    if (gift) {
      const image = new Image()
      image.src = '/lanterns.webp'
    }
  }, [gift])
  const portrait = (
    <div className="portrait">
      <Painting ending style={save.style} />
      {gift?.portrait && (
        <img className="cameo" src={gift.portrait} alt={gift.name} />
      )}
    </div>
  )
  const back = <button onClick={() => open('Roam')}>Open world</button>
  if (panel === 'Roam')
    return <Roam {...{ save, patch, open, visit, start, calm, gift }} />
  if (panel === 'Stop') {
    const memories = Array.from({ length: Math.min(total, 3) }, (_, i) => ({
      ...item(i),
      letter: item(i).text,
      text: gift?.memories?.[i]?.text || item(i).text,
    }))
    return (
      <>
        {site < 12 && (!gift || !total) ? (
          <p>Return with your first opened letter to see your keepsakes.</p>
        ) : (
          <Stop
            stage={site - 10}
            memories={memories}
            tone={note}
            finish={() => open('Roam')}
            stopTune={stopTune}
            playTune={(notes: number[]) => {
              stopTune()
              timers.current = notes.map((n, i) =>
                window.setTimeout(() => note(n), i * 310),
              )
            }}
          />
        )}
        {back}
      </>
    )
  }
  if (panel === 'Puzzle' && site <= total && site < 8) {
    const win = () => {
      note(880)
      if (site < total) return open('Roam')
      patch({ solved: site })
      open(gift ? 'Envelope' : 'Lock')
    }
    return (
      <div className="letter-game">
        <small>
          {sites[site].name} ·{' '}
          {site < total ? 'Replay' : 'Letter 0' + (site + 1)}
        </small>
        <h2>{sites[site].task}</h2>
        {site < 6 && !slow ? (
          <Puzzle index={site} win={win} tone={note} />
        ) : (
          <Sequence index={site} win={win} note={note} />
        )}
        {site === 2 && (
          <button onClick={() => practice(!slow)}>
            {slow ? 'Timed waltz' : 'Untimed waltz'}
          </button>
        )}
        {back}
      </div>
    )
  }
  if (panel === 'Envelope' && gift && save.solved === total && total < 8)
    return (
      <>
        <small>{sites[total].name}</small>
        <h2>Letter {total + 1}</h2>
        <LetterPage item={item(total)} calm={calm}>
          <p>
            {total === 7
              ? 'Eight voices, one last wish. Pip is waiting in the garden.'
              : sites[total + 1].clue}
          </p>
          <button
            className="gold"
            onClick={() => {
              patch({ readLetters: total + 1, solved: -1 })
              open(total === 7 ? 'Trail' : 'Roam')
            }}
          >
            {total === 7 ? 'Follow Pip' : 'Keep the clue'}
          </button>
        </LetterPage>
      </>
    )
  if (panel === 'Letters')
    return (
      <>
        <small>✦ Eight friends, eight secrets ✦</small>
        <h2>{index < 0 ? 'Letters' : 'Letter ' + (index + 1)}</h2>
        {index < 0 ? (
          <>
            <div className="shelf">
              {sites.slice(0, 8).map((p, i) => (
                <button
                  key={i}
                  disabled={i >= total && i !== save.solved}
                  onClick={() =>
                    !gift
                      ? open('Lock')
                      : i === total
                        ? open('Envelope')
                        : select(i)
                  }
                >
                  <span>{i < total ? '✉' : '◇'}</span>
                  <small>
                    {i < total ? item(i).from || p.name : 'Letter ' + (i + 1)}
                  </small>
                </button>
              ))}
            </div>
            <p>{total} / 8 letters read</p>
            {total < 8 && <p>{sites[total].clue}</p>}
          </>
        ) : (
          <>
            <LetterPage
              item={{ ...item(index), question: undefined }}
              calm={calm}
            />
            <button onClick={() => select(-1)}>All letters</button>
          </>
        )}
        {back}
        {total === 8 && (
          <button onClick={() => open(gift ? 'Trail' : 'Lock')}>
            Follow Pip
          </button>
        )}
      </>
    )
  if (panel === 'Trail' || !gift || total < 8)
    return (
      <>
        <small>✦ Eight friends, eight secrets ✦</small>
        <h2>The Friendship Garden</h2>
        <p>
          {total === 8
            ? 'Eight letters, all in your hands. Follow the golden paws to the cake.'
            : sites[total].clue}
        </p>
        {total === 8 ? (
          <Garden {...{ save, patch, note, calm }} />
        ) : (
          <button className="gold" onClick={() => open('Roam')}>
            Open world
          </button>
        )}
        <p>
          <button onClick={() => open('Letters')}>
            Read letters · {total}/8
          </button>
        </p>
        {total === 8 && save.trail >= 3 && (
          <button className="gold" onClick={() => open('Book')}>
            Turn the last page
          </button>
        )}
      </>
    )
  if (panel === 'Book')
    return (
      <>
        <Folio name={gift.name} calm={calm} note={note}>
          <div className="sky">
            <h2>{gift.name}</h2>
            {portrait}
          </div>
          <p className="quote">{copy.ending}</p>
          <button className="gold" onClick={() => open('Candles')}>
            Light the candles
          </button>
        </Folio>
      </>
    )
  if (panel === 'Candles')
    return (
      <>
        <h2>Five wishes</h2>
        <Candles tone={note} finish={() => open('Dance')} />
      </>
    )
  if (panel === 'Dance') return <Dance {...{ gift, open, home, note, calm }} />
  if (panel === 'Wish')
    return (
      <Wish
        finish={() => {
          open('Closing')
          note(1046)
        }}
      />
    )
  return (
    <>
      <div className="lanterns">
        {Array.from({ length: 14 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 23) % 99) + '%',
              animationDelay: i * 0.2 + 's',
            }}
          />
        ))}
      </div>
      <h2 className="happy">Happy birthday, {gift.name}</h2>
      {portrait}
      <p className="quote">{copy.home}</p>
      <button
        className="gold"
        onClick={() => poster(gift, save.style).catch(() => warn(true))}
      >
        Download your canvas
      </button>
      {error && (
        <p role="alert">
          The canvas couldn’t be saved. Try a screenshot instead.
        </p>
      )}
      <div className="row">
        <button onClick={() => open('Dance')}>One more dance</button>
        <button onClick={() => open('Letters')}>Read your eight letters</button>
        <button onClick={() => open('Worlds')}>Replay the games</button>
        <button onClick={home}>Return to the title</button>
      </div>
    </>
  )
}

function Sequence({ index, win, note }: any) {
  const [step, set] = useState(0),
    [wrong, warn] = useState(false)
  const stamps = index === 7
  const keys = stamps
    ? ['Mill', 'Library', 'Grove', 'Tower', 'Kennels', 'Bells', 'Music box']
    : index === 2
      ? ['A', 'S', 'D']
      : ['Low', 'Middle', 'High']
  const order = stamps
    ? [0, 1, 2, 3, 4, 5, 6]
    : index === 2
      ? [0, 1, 2, 1, 0, 2, 2, 1, 0, 1, 2, 0]
      : [0, 2, 1, 0, 1, 2]
  const [playing, play] = useState(-1)
  useEffect(() => {
    if (playing < 0) return
    note([392, 494, 587][order[playing]])
    const timer = setTimeout(
      () => play(playing === order.length - 1 ? -1 : playing + 1),
      580,
    )
    return () => clearTimeout(timer)
  }, [playing])
  return (
    <>
      <p>
        {stamps
          ? 'Put the seven stamps in the order you found the letters.'
          : index === 2
            ? 'Play the waltz at your own pace.'
            : 'Listen to the music box and repeat the six notes. Watch the keys for a silent clue.'}
      </p>
      {index === 6 && (
        <button
          className="gold"
          disabled={playing >= 0}
          onClick={() => {
            set(0)
            warn(false)
            play(0)
          }}
        >
          Play refrain
        </button>
      )}
      {index === 2 && <p>{order.map((k) => keys[k]).join(' · ')}</p>}
      <div>
        {(stamps ? [3, 5, 1, 6, 0, 2, 4] : [0, 1, 2]).map((k) => (
          <button
            className={order[playing] === k ? 'gold' : ''}
            disabled={playing >= 0 || (stamps && k < step)}
            key={k}
            onClick={() => {
              note([392, 494, 587][k % 3])
              warn(k !== order[step])
              if (k !== order[step]) set(0)
              else if (step === order.length - 1) win()
              else set(step + 1)
            }}
          >
            {keys[k]}
          </button>
        ))}
      </div>
      <p role="status">
        {playing >= 0
          ? keys[order[playing]]
          : wrong
            ? 'Start again from the first mark.'
            : step + ' / ' + order.length}
      </p>
      {stamps && (
        <details>
          <summary>Check your travel journal</summary>
          {keys.join(' → ')}
        </details>
      )}
    </>
  )
}
