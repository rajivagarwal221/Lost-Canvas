import { useRef, useEffect } from 'react'
import { copy } from './story'
import { rustle } from './score'
import { inkBleed } from './motion'

// Timeline in ms: the drawing traces, a gold drop falls and spreads, then
// the sheet dissolves outward from the glowing book in the painting.
const TRACE = 3400,
  BLEED_AT = 3900,
  BLEED = 1300
export function Opening({
  skip,
  volume,
}: {
  skip: () => void
  volume: number
}) {
  const sheet = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const marks = sheet.current!.querySelectorAll('path')
    // A light underdrawing remains visible before the graphite strokes land.
    const svg = sheet.current!.querySelector('svg')!
    const under = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    under.setAttribute('opacity', '.12')
    marks.forEach((path) => under.append(path.cloneNode(true)))
    svg.prepend(under)
    const lengths = Array.from(marks, (p) => p.getTotalLength())
    const scale = TRACE / lengths.reduce((a, b) => a + b, 0)
    let elapsed = 0
    marks.forEach((p, i) => {
      const n = lengths[i]
      p.style.strokeDasharray = String(n)
      p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], {
        duration: n * scale,
        delay: elapsed,
        fill: 'both',
      })
      elapsed += n * scale
    })
    const sounds = Array.from({ length: 5 }, (_, i) =>
      setTimeout(() => rustle(volume, true), i * 675),
    )
    const el = sheet.current!
    const bleed = setTimeout(async () => {
      // The colour seeps from the book: right of centre on wide screens,
      // above the sheet on tall ones.
      const tall = innerHeight > innerWidth
      const ok = await inkBleed(
        el.querySelector('canvas')!,
        {
          x: innerWidth * (tall ? 0.5 : 0.64),
          y: innerHeight * (tall ? 0.3 : 0.52),
        },
        BLEED,
        () => el.classList.add('bleeding'),
      )
      if (!ok) {
        el.classList.add('fading')
        await new Promise((r) => setTimeout(r, 600))
      }
      if (el.isConnected) skip()
    }, BLEED_AT)
    return () => {
      under.remove()
      sounds.forEach(clearTimeout)
      clearTimeout(bleed)
    }
  }, [])
  return (
    <div ref={sheet} className="opening">
      <canvas className="ink-sheet" aria-hidden="true" />
      <small>The Lost Canvas</small>
      <svg
        viewBox="0 0 520 310"
        fill="none"
        stroke="#473b28"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M25 274Q222 247 491 274M43 280Q174 263 232 282M288 283Q365 263 462 282" />
        <path d="M123 159C69 51 181 18 231 96Q253 129 220 171M136 75C98 13 197 3 182 60M129 51Q129 23 155 28M126 79Q148 53 182 61L201 40L202 67L182 60M126 78Q103 120 121 138" />
        <path d="M206 92Q190 128 143 129C120 104 111 150 142 153Q157 183 195 181Q239 178 228 121ZM135 135L141 143M158 128Q170 117 182 125M204 117L218 120M167 140Q176 129 184 141M205 136Q214 125 220 137M187 157Q199 165 209 151M158 151L173 148M210 145L221 145" />
        <path d="M161 177L155 191Q130 187 125 226Q122 236 89 256Q119 267 175 255L189 210L181 184M152 191Q151 206 179 206M131 213Q134 187 154 170M119 248L129 233M104 253L125 235" />
        <path d="M174 199Q225 188 266 225Q309 183 363 195L322 263Q287 253 265 268Q243 253 197 265L174 199ZM181 206Q232 204 266 231Q291 202 356 201M263 227L264 263M152 200Q139 231 191 231Q211 210 217 234Q217 248 190 244Q139 250 134 224" />
        <path d="M337 186Q301 162 331 136Q356 134 358 120C366 79 431 87 441 135Q455 171 420 192M398 101Q434 83 456 128C496 207 430 175 420 145L404 108M420 190Q467 199 447 257L375 263Q358 263 377 246L368 215Q342 238 339 231M434 224Q406 222 405 251M450 241Q478 239 476 207Q508 243 446 254" />
        <path d="M329 137Q357 143 330 157ZM372 135C367 115 383 117 380 136Q375 141 372 135M345 165Q368 175 375 152M354 184Q390 207 423 177M358 191Q394 211 421 182M391 199a7 7 0 1 0 1 0" />
        <path d="M260 176Q314 127 268 113Q233 101 257 84M265 83Q225 19 247 20Q275 22 265 76Q327 19 322 49Q310 79 265 83Q292 106 303 74M265 80L280 33M263 84L239 101" />
      </svg>
      <p>{copy.opening}</p>
      <button onClick={skip}>Skip intro →</button>
      <i />
    </div>
  )
}
