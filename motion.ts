// Shared motion for the folio: the ink bleed that dissolves the opening
// sheet, and the title rise and gilding on the cover.
import { gsap } from 'gsap'

const vertex = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`

// Parchment that dissolves outward from `origin`. The front is broken up
// with fractal noise so it reads as wet ink soaking through paper, with a
// darker tide line just inside the edge.
const fragment = `#version 300 es
precision highp float;
uniform vec2 res;
uniform vec2 origin;
uniform float t;
out vec4 color;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= .5; }
  return v;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  float reach = length(res);
  float d = distance(px, origin) / reach;
  float n = fbm(px / 70.) * .38 + fbm(px / 18.) * .06;
  float front = t * 1.55 - .2;
  float m = d + n - front;
  float alpha = smoothstep(0., .012, m);
  float tide = 1. - smoothstep(0., .045, m);
  vec2 uv = px / res;
  vec3 paper = mix(vec3(1., .992, .96), vec3(.95, .9, .815), smoothstep(.1, .9, distance(uv, vec2(.35, .48))));
  // The sheet is already washed with the gold drop when the bleed begins.
  paper *= vec3(.94, .805, .553);
  vec3 ink = vec3(.5, .33, .12);
  vec3 c = mix(paper, ink, tide * .5);
  color = vec4(c * alpha, alpha);
}`

/**
 * Dissolves a canvas-sized sheet of parchment outward from a point.
 * Resolves true when finished, or false at once when WebGL 2 is
 * unavailable, so the caller can fall back to a fade.
 */
export function inkBleed(
  canvas: HTMLCanvasElement,
  origin: { x: number; y: number },
  duration = 1600,
  onStart?: () => void,
): Promise<boolean> {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true })
  if (!gl) return Promise.resolve(false)
  const r = canvas.getBoundingClientRect()
  const scale = Math.min(devicePixelRatio || 1, 1.5)
  canvas.width = Math.max(1, Math.round(r.width * scale))
  canvas.height = Math.max(1, Math.round(r.height * scale))
  gl.viewport(0, 0, canvas.width, canvas.height)
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    return Promise.resolve(false)
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  const at = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  gl.uniform2f(
    gl.getUniformLocation(program, 'res'),
    canvas.width,
    canvas.height,
  )
  gl.uniform2f(
    gl.getUniformLocation(program, 'origin'),
    (origin.x - r.left) * scale,
    (origin.y - r.top) * scale,
  )
  const time = gl.getUniformLocation(program, 't')
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  return new Promise((done) => {
    const begin = performance.now()
    const frame = (now: number) => {
      const k = Math.min(1, (now - begin) / duration)
      // Ink spreads quickly, then slows as the paper soaks it up.
      gl.uniform1f(time, 1 - Math.pow(1 - k, 2.2))
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (onStart) {
        onStart()
        onStart = undefined
      }
      if (k < 1 && canvas.isConnected) requestAnimationFrame(frame)
      else {
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        done(true)
      }
    }
    requestAnimationFrame(frame)
  })
}

/** Raises each character of the title out of its line, then gilds the
 *  emphasised word from left to right. */
export function riseTitle(title: HTMLElement) {
  const chars = title.querySelectorAll<HTMLElement>('.ch')
  const gilded = title.querySelectorAll<HTMLElement>('em .ch')
  const tl = gsap.timeline()
  tl.from(chars, {
    yPercent: 115,
    duration: 0.9,
    ease: 'expo.out',
    stagger: 0.024,
    clearProps: 'transform',
  })
  tl.fromTo(
    gilded,
    { color: '#f4ebdd' },
    { color: '#f6d58e', duration: 0.35, ease: 'power1.out', stagger: 0.05 },
    '-=0.35',
  )
  return tl
}
