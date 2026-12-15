// Small looping three.js scenes that play behind an open row of the worlds
// list: fireflies, drifting pages, willow sway, moon ripple and a star
// spiral. One renderer is shared and moved into whichever row is open.
import * as THREE from 'three'

type Scene = { scene: THREE.Scene; update: (t: number) => void }

const glow = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: { scale: { value: 1 } },
  vertexShader: `
    attribute float size;
    attribute vec4 tint;
    uniform float scale;
    varying vec4 v;
    void main() {
      v = tint;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = size * scale / -mv.z;
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    varying vec4 v;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.0, d);
      gl_FragColor = vec4(v.rgb, v.a * a * a);
    }`,
})

function points(n: number) {
  const g = new THREE.BufferGeometry()
  g.setAttribute(
    'position',
    new THREE.BufferAttribute(new Float32Array(n * 3), 3),
  )
  g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n), 1))
  g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(n * 4), 4))
  const mesh = new THREE.Points(g, glow)
  mesh.frustumCulled = false
  return {
    mesh,
    pos: g.attributes.position as THREE.BufferAttribute,
    size: g.attributes.size as THREE.BufferAttribute,
    tint: g.attributes.tint as THREE.BufferAttribute,
  }
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const hex = (c: string) => new THREE.Color(c)

function fireflies(): Scene {
  const scene = new THREE.Scene(),
    n = 70,
    p = points(n),
    seeds = Array.from({ length: n }, () => [
      rand(-8.5, 8.5),
      rand(-1.8, 1.8),
      rand(-3, 2),
      rand(0, 99),
    ]),
    c = hex('#ffd36b')
  seeds.forEach((_, i) => p.size.setX(i, rand(18, 42)))
  scene.add(p.mesh)
  return {
    scene,
    update(t) {
      seeds.forEach(([x, y, z, s], i) => {
        p.pos.setXYZ(
          i,
          x + Math.sin(t * 0.35 + s) * 0.9,
          y + Math.sin(t * 0.55 + s * 2) * 0.5,
          z + Math.cos(t * 0.3 + s * 3) * 0.5,
        )
        const blink = Math.max(0, Math.sin(t * 1.6 + s * 9))
        p.tint.setXYZW(i, c.r, c.g, c.b, 0.2 + 0.8 * blink * blink)
      })
      p.pos.needsUpdate = p.tint.needsUpdate = true
    },
  }
}

function pages(): Scene {
  const scene = new THREE.Scene()
  const face = document.createElement('canvas')
  face.width = 64
  face.height = 86
  const f = face.getContext('2d')!
  f.fillStyle = '#f4ebdd'
  f.fillRect(0, 0, 64, 86)
  f.strokeStyle = 'rgba(155, 89, 64, 0.45)'
  for (let y = 16; y < 80; y += 8) {
    f.beginPath()
    f.moveTo(8, y)
    f.lineTo(y % 24 ? 56 : 40, y)
    f.stroke()
  }
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(face),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  })
  const geometry = new THREE.PlaneGeometry(0.62, 0.84)
  const leaves = Array.from({ length: 15 }, () => {
    const m = new THREE.Mesh(geometry, material)
    scene.add(m)
    return {
      m,
      x: rand(-8.5, 8.5),
      y: rand(-3, 3),
      z: rand(-4, -0.5),
      s: rand(0, 99),
    }
  })
  const dust = points(40),
    c = hex('#ffbd95'),
    motes = Array.from({ length: 40 }, () => [
      rand(-8.5, 8.5),
      rand(-3, 3),
      rand(-2, 2),
      rand(0, 99),
    ])
  motes.forEach((_, i) => dust.size.setX(i, rand(8, 18)))
  scene.add(dust.mesh)
  return {
    scene,
    update(t) {
      for (const l of leaves) {
        const y = ((l.y + t * 0.3 + 3) % 6) - 3
        l.m.position.set(l.x + Math.sin(t * 0.4 + l.s) * 0.8, y, l.z)
        l.m.rotation.set(
          t * 0.5 + l.s,
          t * 0.3 + l.s * 2,
          Math.sin(t * 0.6 + l.s) * 0.6,
        )
      }
      motes.forEach(([x, y, z, s], i) => {
        dust.pos.setXYZ(
          i,
          x + Math.sin(t * 0.2 + s) * 0.4,
          ((y + t * 0.15 + 3) % 6) - 3,
          z,
        )
        dust.tint.setXYZW(i, c.r, c.g, c.b, 0.25 + 0.35 * Math.sin(t + s) ** 2)
      })
      dust.pos.needsUpdate = dust.tint.needsUpdate = true
    },
  }
}

function willow(): Scene {
  const scene = new THREE.Scene(),
    strands = 26,
    segments = 24
  const material = new THREE.LineBasicMaterial({
    color: '#9feade',
    transparent: true,
    opacity: 0.5,
  })
  const tips = points(strands * 4),
    c = hex('#c8fff4')
  scene.add(tips.mesh)
  const lines = Array.from({ length: strands }, (_, i) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array((segments + 1) * 3), 3),
    )
    const line = new THREE.Line(g, material)
    line.frustumCulled = false
    scene.add(line)
    return {
      pos: g.attributes.position as THREE.BufferAttribute,
      x: -8.6 + (17.2 * i) / strands + rand(-0.2, 0.2),
      z: rand(-2.5, 1),
      length: rand(1.6, 3.6),
      s: rand(0, 99),
    }
  })
  for (let i = 0; i < strands * 4; i++) tips.size.setX(i, i % 4 === 3 ? 34 : 14)
  return {
    scene,
    update(t) {
      lines.forEach((l, i) => {
        for (let k = 0; k <= segments; k++) {
          const u = k / segments
          const sway = Math.sin(t * 0.8 + l.s - u * 1.6) * u * u * 0.7
          const x = l.x + sway,
            y = 2.2 - u * l.length
          l.pos.setXYZ(k, x, y, l.z)
          if (k % 8 === 0 && k) {
            const j = i * 4 + k / 8 - 1
            tips.pos.setXYZ(j, x, y, l.z)
            tips.tint.setXYZW(
              j,
              c.r,
              c.g,
              c.b,
              0.25 + 0.2 * Math.sin(t * 2 + l.s + k),
            )
          }
        }
        const j = i * 4 + 3
        tips.pos.setXYZ(j, l.pos.getX(segments), l.pos.getY(segments), l.z)
        tips.tint.setXYZW(
          j,
          c.r,
          c.g,
          c.b,
          0.55 + 0.45 * Math.sin(t * 1.3 + l.s) ** 2,
        )
        l.pos.needsUpdate = true
      })
      tips.pos.needsUpdate = tips.tint.needsUpdate = true
    },
  }
}

function moon(): Scene {
  const scene = new THREE.Scene(),
    c = hex('#d8c4ff')
  const halo = points(2)
  halo.pos.setXYZ(0, 7, 0.9, -2)
  halo.size.setX(0, 420)
  halo.tint.setXYZW(0, c.r, c.g, c.b, 0.35)
  halo.pos.setXYZ(1, 7, 0.9, -2)
  halo.size.setX(1, 120)
  halo.tint.setXYZW(1, 1, 0.98, 0.94, 1)
  scene.add(halo.mesh)
  const rings = Array.from({ length: 6 }, () => {
    const g = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 97 }, (_, k) => {
        const a = (k / 96) * Math.PI * 2
        return new THREE.Vector3(Math.cos(a), Math.sin(a), 0)
      }),
    )
    const m = new THREE.LineBasicMaterial({ color: c, transparent: true })
    const line = new THREE.Line(g, m)
    scene.add(line)
    return { line, m }
  })
  const glint = points(30),
    glints = Array.from({ length: 30 }, () => [
      rand(5.6, 8.2),
      rand(-1.6, -0.5),
      rand(0, 99),
    ])
  glints.forEach((_, i) => glint.size.setX(i, rand(10, 24)))
  scene.add(glint.mesh)
  return {
    scene,
    update(t) {
      rings.forEach(({ line, m }, i) => {
        const k = (t * 0.12 + i / rings.length) % 1,
          r = 0.3 + k * 6
        line.position.set(5.6, -1.15, -1)
        line.scale.set(r * 0.8, r * 0.12, 1)
        m.opacity = (1 - k) ** 1.6 * 0.7
      })
      glints.forEach(([x, y, s], i) => {
        glint.pos.setXYZ(i, x + Math.sin(t + s) * 0.2, y, -1.5)
        glint.tint.setXYZW(
          i,
          1,
          0.96,
          1,
          Math.max(0, Math.sin(t * 2.4 + s * 5)) * 0.8,
        )
      })
      glint.pos.needsUpdate = glint.tint.needsUpdate = true
    },
  }
}

function spiral(): Scene {
  const scene = new THREE.Scene(),
    n = 650,
    p = points(n),
    group = new THREE.Group()
  group.add(p.mesh)
  group.rotation.x = -1.05
  group.position.set(4, 0.2, -1)
  scene.add(group)
  const blue = hex('#99bfff'),
    white = new THREE.Color(1, 1, 1),
    seeds: number[] = []
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(Math.random()) * 5,
      arm = (i % 2) * Math.PI,
      a = r * 1.5 + arm + rand(-0.35, 0.35) / (0.4 + r * 0.3)
    p.pos.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, rand(-0.15, 0.15))
    p.size.setX(i, rand(3, 9) * (r < 0.8 ? 1.8 : 1))
    const c = blue.clone().lerp(white, Math.max(0, 1 - r / 2.2))
    p.tint.setXYZW(i, c.r, c.g, c.b, 0.6)
    seeds.push(rand(0, 99))
  }
  return {
    scene,
    update(t) {
      p.mesh.rotation.z = t * 0.09
      for (let i = 0; i < n; i++)
        p.tint.setW(i, 0.25 + 0.45 * Math.sin(t * 1.8 + seeds[i]) ** 2)
      p.tint.needsUpdate = true
    },
  }
}

const builders = [fireflies, pages, willow, moon, spiral]

export function createStage() {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  } catch {
    return null
  }
  const ratio = Math.min(2, devicePixelRatio || 1)
  renderer.setPixelRatio(ratio)
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.className = 'stage-gl'
  const camera = new THREE.PerspectiveCamera(42, 2, 0.1, 50)
  camera.position.z = 8
  const scenes: (Scene | undefined)[] = []
  let current: Scene | undefined,
    frame = 0,
    host: HTMLElement | null = null
  const start = performance.now()
  const resize = new ResizeObserver(() => {
    if (!host) return
    const { width, height } = host.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Keep about 16 units of width in view whatever the row's shape.
    camera.fov = (2 * Math.atan(1 / camera.aspect) * 180) / Math.PI
    camera.updateProjectionMatrix()
    glow.uniforms.scale.value = height * ratio * 0.035
  })
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (!current || document.hidden) return
    current.update((now - start) / 1000)
    renderer.render(current.scene, camera)
  }
  return {
    mount(el: HTMLElement, world: number) {
      if (host) resize.unobserve(host)
      host = el
      current = scenes[world] ??= builders[world]()
      el.append(canvas)
      resize.observe(el)
      if (!frame) frame = requestAnimationFrame(draw)
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      canvas.remove()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
