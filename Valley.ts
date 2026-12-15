import * as T from 'three'
import { actor } from './actors'
import { sites, W, H, lanterns } from './country'
import { buildLand, scale, floor, offsets } from './valleyLand'
const V = T.Vector3
const { sin, cos, atan2, PI } = Math
export function valley(
  canvas: HTMLCanvasElement,
  save: any,
  calm: boolean,
  travel: (x: number, y: number) => void,
  lost: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    !!debug &&
    /swiftshader|llvmpipe|software/i.test(
      gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
    )
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.08, 360)
  const { ground, sails, focus } = buildLand(scene, save, software)
  const fog = new T.FogExp2('#ffe9bf', 0.018)
  const light = new T.DirectionalLight('#ffdfa0', 2.35)
  light.position.set(-18, 22, -9)
  scene.add(new T.HemisphereLight('#fff9e8', '#b29e81', 1.94), light)
  const sky = new T.Mesh(
    new T.SphereGeometry(269, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 viewDir;void main(){viewDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 viewDir;void main(){
 vec3 v=normalize(viewDir);float d=distance(v,normalize(vec3(-.32,.19,-1.)));
 vec3 col=mix(vec3(1.,.84,.57),vec3(.23,.64,.89),smoothstep(.01,.45,v.y));
 col+=vec3(1.,.61,.15)*(.4*exp(-d*6.)+1.-smoothstep(.047,.052,d));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  const mira = actor(scene, false, save.style),
    pip = actor(scene, true, save.style)
  const shadows = [mira, pip].map((_, i) => {
    const m = new T.Mesh(
      new T.CircleGeometry(i ? 0.54 : 0.68, 24),
      new T.MeshBasicMaterial({
        color: '#381f1b',
        transparent: true,
        opacity: 0.31,
        depthWrite: false,
      }),
    )
    m.rotation.x = -PI / 2
    scene.add(m)
    return m
  })
  const motes = new T.BufferGeometry()
  motes.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 600 }, (_, i) =>
        i % 3 === 1 ? Math.random() * 5 : Math.random() * 35 - 17,
      ),
      3,
    ),
  )
  const sparks = new T.Points(
    motes,
    new T.PointsMaterial({ color: '#fff18d', size: 0.079 }),
  )
  scene.add(sparks)
  const bearing = new V(),
    ray = new T.Raycaster()
  let yaw = Number.isFinite(save.bearing) ? save.bearing : 0,
    pitch = 0.31,
    manual = 0,
    jump = 0,
    stride = 0,
    phase = 0,
    last = 0,
    atlas = false,
    dirty = true,
    first = true
  let arrival = -1
  let dog = false,
    stay = false,
    flip = false
  const keys = new Set<string>()
  function action(e: KeyboardEvent) {
    if (e.repeat) return
    const key = e.key.toLowerCase()
    keys.add(key)
    if (key === 'q') {
      dog = !dog
      stay = false
    }
    if (key === 'v') stay = true
    if (key === 'g') stay = false
    if (['r', 'f'].includes(key) && !jump) {
      jump = 0.74
      flip = key === 'f'
    }
    dirty = true
  }
  function release(e: KeyboardEvent) {
    keys.delete(e.key.toLowerCase())
    dirty = true
  }
  window.addEventListener('keydown', action)
  window.addEventListener('keyup', release)
  const pointer = { x: 0, y: 0, drag: false }
  function down(e: PointerEvent) {
    canvas.setPointerCapture(e.pointerId)
    pointer.x = e.clientX
    pointer.y = e.clientY
    pointer.drag = false
  }
  function move(e: PointerEvent) {
    if (atlas || !canvas.hasPointerCapture(e.pointerId)) return
    const dx = e.clientX - pointer.x,
      dy = e.clientY - pointer.y
    if (!pointer.drag && Math.hypot(dx, dy) < 5) return
    arrival = -1
    pointer.drag = true
    manual = performance.now() + 2000
    yaw -= dx * 0.007
    pitch = T.MathUtils.clamp(pitch - dy * 0.004, 0.1, 0.84)
    pointer.x = e.clientX
    pointer.y = e.clientY
    dirty = true
  }
  function up(e: PointerEvent) {
    if (pointer.drag) return
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - r.left)) / r.width - 1,
        1 - (2 * (e.clientY - r.top)) / r.height,
      ),
      camera,
    )
    const hit = ray.intersectObject(ground)[0]?.point
    if (!hit) return
    const x = hit.x / scale,
      y = hit.z / scale
    if (x < 20 || x > W - 20 || y < 20 || y > H - 20) return
    const p =
      (!atlas && lanterns.find((p) => Math.hypot(x - p.x, y - p.y) < 30)) ||
      sites.find((p) => Math.hypot(x - p.x, y - p.y) < 120)
    travel(p?.x ?? x, p?.y ?? y)
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('webglcontextlost', lost)
  // Some GPUs drop the drawing buffer while the tab or window is away.
  const wake = () => {
    dirty = true
    idle = 0
  }
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('focus', wake)
  window.addEventListener('pageshow', wake)
  let gone = false
  const resize = new ResizeObserver(() => {
    dirty = true
  })
  resize.observe(canvas)
  let lastDraw = 0
  let quality = software ? 0.75 : Math.min(devicePixelRatio, 1.5),
    idle = 0
  function draw(
    px: number,
    py: number,
    dx: number,
    dy: number,
    automated: boolean,
    map: boolean,
    now: number,
    dt: number,
    marker: HTMLElement,
  ) {
    if (gone) return
    if (gl.isContextLost()) {
      gone = true
      lost()
      return
    }
    const moving = !!(dx || dy)
    if (moving || map !== atlas || jump || keys.has('b')) idle = 0
    else idle += dt
    if (!dirty && idle > (calm || map ? 0.35 : 1.2) && (calm || map)) return
    atlas = map
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    if (dirty || first) {
      renderer.setPixelRatio(
        Math.min(quality, Math.sqrt((software ? 255000 : 1500000) / (w * h))),
      )
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      dirty = false
    }
    if (
      last &&
      moving &&
      now - last < 1000 &&
      now - last > 115 &&
      quality > 0.7
    ) {
      quality = 0.68
      dirty = true
    }
    last = now
    const x = px * scale,
      z = py * scale,
      y = floor(x, z)
    const lead = dog ? pip : mira,
      friend = dog ? mira : pip
    focus.set(x, y + 1, z)
    const angle = atan2(dx, dy)
    if (moving)
      arrival = automated
        ? sites.findIndex((p) => Math.hypot(p.x - px, p.y - py) < 32)
        : -1
    if (arrival >= 0 && arrival !== 10 && now > manual && !map) {
      const face = atan2(-offsets[arrival], 6.2)
      yaw += atan2(sin(face - yaw), cos(face - yaw)) * (1 - Math.exp(-5 * dt))
      lead.rotation.y = yaw + PI
    }
    if (moving) {
      if (arrival < 0 && automated && now > manual)
        yaw +=
          atan2(sin(angle + PI - yaw), cos(angle + PI - yaw)) *
          (1 - Math.exp(-4 * dt))
      lead.rotation.y +=
        atan2(sin(angle - lead.rotation.y), cos(angle - lead.rotation.y)) *
        (1 - Math.exp(-15 * dt))
      stride += dt * (automated ? 16 : 11)
    } else if (first) lead.rotation.y = yaw + PI
    if (jump) jump = Math.max(0, jump - dt)
    phase += dt
    lead.position.set(x, y + 0.11 + sin((jump / 0.74) * PI) * 1.35, z)
    const dogX = x + cos(yaw) * 1.12 + sin(yaw) * 0.32,
      dogZ = z - sin(yaw) * 1.12 + cos(yaw) * 0.32
    if (!stay || first)
      friend.position.lerp(
        new V(dogX, floor(dogX, dogZ) + 0.13, dogZ),
        first ? 1 : 1 - Math.exp(-14 * dt),
      )
    friend.rotation.y = lead.rotation.y
    ;[lead, friend].forEach((body, i) => {
      body.userData.animate(
        phase,
        stride + i,
        moving && (!i || !stay) ? 1 : 0,
        i
          ? ''
          : jump && flip
            ? 'flip'
            : keys.has('b')
              ? 'dance'
              : keys.has('c')
                ? 'crouch'
                : '',
        i ? 0 : jump / 0.74,
      )
      shadows[i].position.set(
        body.position.x,
        floor(body.position.x, body.position.z) + 0.105,
        body.position.z,
      )
    })
    if (!calm) sails.rotation.z = phase * 0.48 + 0.52
    sparks.position.set(x, 1 + 0.48 * sin(phase), z)
    scene.fog = map ? null : fog
    if (map) {
      const dist = Math.max(H, W / camera.aspect) * scale * 1.03
      sky.scale.setScalar(4)
      camera.far = 1500
      camera.position.set((W * scale) / 2, dist, (H * scale) / 2 + 0.01)
      camera.lookAt((W * scale) / 2, 0, (H * scale) / 2)
    } else {
      const distance = camera.aspect < 0.82 ? 8.5 : 7.4
      sky.scale.setScalar(1)
      camera.far = 360
      camera.position.set(
        x + sin(yaw) * distance * cos(pitch),
        y + 1.45 + distance * sin(pitch),
        z + cos(yaw) * distance * cos(pitch),
      )
      camera.lookAt(x - sin(yaw) * 3, y + 0.52, z - cos(yaw) * 3)
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    sky.position.copy(camera.position)
    const p = sites[save.readLetters]
    marker.hidden = true
    if (map || p) {
      const a = map ? x : p.x * scale,
        b = map ? z : p.y * scale
      bearing.set(a, floor(a, b) + (map ? 1 : 3.45), b).project(camera)
      if (
        bearing.z < 1 &&
        bearing.z > 0 &&
        Math.abs(bearing.x) < 0.91 &&
        Math.abs(bearing.y) < 0.89 &&
        (map || Math.hypot(x - a, z - b) > 6.9)
      ) {
        marker.hidden = false
        marker.style.left = (bearing.x + 1) * 50 + '%'
        marker.style.top = (1 - bearing.y) * 50 + '%'
      }
    }
    if (software && !dirty && !first && !moving && !jump && now - lastDraw < 90)
      return
    lastDraw = now
    renderer.render(scene, camera)
    first = false
  }
  return {
    draw,
    get ready() {
      return !first
    },
    get yaw() {
      return yaw
    },
    jump: () => {
      if (!jump) {
        jump = 0.74
        flip = false
      }
    },
    dispose() {
      window.removeEventListener('keydown', action)
      window.removeEventListener('keyup', release)
      resize.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('webglcontextlost', lost)
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('focus', wake)
      window.removeEventListener('pageshow', wake)
      const assets = new Set<T.Material | T.BufferGeometry>()
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          assets.add(o.geometry)
          assets.add(o.material)
          if (o instanceof T.InstancedMesh) o.dispose()
        }
      })
      assets.forEach((a) => a.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
