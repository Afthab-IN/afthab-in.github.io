import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export interface AircraftOptions {
  /** Show the landing gear down. Default false. */
  gearDown?: boolean
  /** Add small emissive navigation and strobe lights. Default true. */
  lights?: boolean
}

export interface AircraftParts {
  /** Rotate the two engine fans around their local X axes. */
  fans: THREE.Object3D[]
  /** Independently addressable navigation and strobe light meshes. */
  lights: THREE.Mesh[]
  /** Toggle visibility to show or hide the deployed landing gear. */
  gear: THREE.Object3D | null
}

export interface AircraftModel {
  group: THREE.Group
  parts: AircraftParts
  dispose: () => void
}

/* Geometry helpers */

const TAU = Math.PI * 2
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b)
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
type Point = THREE.Vector3
type Section = readonly [number, ...number[]]
type Bucket = Map<THREE.Material, THREE.BufferGeometry[]>
type Path = (t: number) => Point

// Shape-preserving Hermite interpolation. A zero or changing slope at a
// station gets a flat tangent, so lofts cannot overshoot their section values.
function profile(rows: readonly Section[], x: number, column: number): number {
  let i = 0
  while (i < rows.length - 2 && x > rows[i + 1][0]) i++
  const a = rows[i], b = rows[i + 1]
  const dx = b[0] - a[0], t = (x - a[0]) / dx
  const slope = (p: Section, q: Section) => (q[column] - p[column]) / (q[0] - p[0])
  const blend = (p: number, q: number) => p * q > 0 ? 2 * p * q / (p + q) : 0
  const s = slope(a, b)
  const m = i > 0 ? blend(slope(rows[i - 1], a), s) : s
  const n = i + 2 < rows.length ? blend(s, slope(b, rows[i + 2])) : s
  return mix(a[column], b[column], t * t * (3 - 2 * t))
    + dx * t * (1 - t) * ((1 - t) * m - t * n)
}

function surface(
  rows: number, columns: number, point: (i: number, j: number) => Point,
  { loop = false, flip = false, cap = false, tint }: {
    loop?: boolean; flip?: boolean; cap?: boolean
    tint?: (i: number, j: number, p: Point) => THREE.Color
  } = {},
): THREE.BufferGeometry {
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  const stride = loop ? columns : columns + 1
  const face = (a: number, b: number, c: number) => {
    if (flip) indices.push(a, c, b)
    else indices.push(a, b, c)
  }
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j < stride; j++) {
      const p = point(i, j)
      positions.push(p.x, p.y, p.z)
      if (tint) {
        const c = tint(i, j, p)
        colors.push(c.r, c.g, c.b)
      }
      if (i === rows || j === columns) continue
      const a = i * stride + j, b = i * stride + (j + 1) % stride
      face(a, a + stride, b)
      face(b, a + stride, b + stride)
    }
  }
  if (loop && cap) {
    for (const i of [0, rows]) {
      for (let j = 1; j < stride - 1; j++) {
        const a = i * stride
        if (i === 0) face(a, a + j, a + j + 1)
        else face(a, a + j + 1, a + j)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  if (tint) g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function add(batch: Bucket, m: THREE.Material, g: THREE.BufferGeometry, color = 0xffffff) {
  if (!(m instanceof THREE.MeshPhysicalMaterial) || m.anisotropy === 0) g.deleteAttribute('uv')
  if (m.vertexColors && !g.hasAttribute('color')) {
    const c = new THREE.Color(color)
    const rgb = new Float32Array(g.getAttribute('position').count * 3)
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i)
    g.setAttribute('color', new THREE.BufferAttribute(rgb, 3))
  }
  if (!g.index) {
    g.setIndex(Array.from({ length: g.getAttribute('position').count }, (_, i) => i))
  }
  const list = batch.get(m)
  if (list) list.push(g)
  else batch.set(m, [g])
}

function bake(batch: Bucket, root: THREE.Object3D) {
  for (const [m, list] of batch) {
    const g = list.length === 1 ? list[0] : mergeGeometries(list)
    if (!g) {
      for (const item of list) item.dispose()
      throw new Error('Airliner aircraft geometry could not be merged')
    }
    if (list.length > 1) for (const item of list) item.dispose()
    g.computeBoundingSphere()
    const mesh = new THREE.Mesh(g, m)
    mesh.name = m.name
    root.add(mesh)
  }
  batch.clear()
}

function rod(a: Point, b: Point, r0: number, r1 = r0, sides = 10) {
  const direction = b.clone().sub(a)
  const g = new THREE.CylinderGeometry(r1, r0, direction.length(), sides)
  const rotation = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), direction.normalize())
  g.applyQuaternion(rotation)
  const mid = a.clone().lerp(b, 0.5)
  return g.translate(mid.x, mid.y, mid.z)
}

function ribbon(steps: number, a: Path, b: Path, outward: Point) {
  const reverse = a(0.51).sub(a(0.49)).cross(b(0.5).sub(a(0.5))).dot(outward) < 0
  return surface(steps, 1, (i, j) => (j ? b : a)(i / steps), { flip: reverse })
}

/* Materials. All colour and finish are generated locally. */

function finishes() {
  const physical = (name: string, p: THREE.MeshPhysicalMaterialParameters) =>
    Object.assign(new THREE.MeshPhysicalMaterial(p), { name })
  const standard = (name: string, p: THREE.MeshStandardMaterialParameters) =>
    Object.assign(new THREE.MeshStandardMaterial(p), { name })
  return {
    paint: physical('Ceramic enamel', { vertexColors: true, roughness: 0.31, metalness: 0.08,
      clearcoat: 0.72, clearcoatRoughness: 0.24, envMapIntensity: 1.1 }),
    brass: standard('Satin brass', { color: 0xb88736, roughness: 0.35, metalness: 0.73 }),
    steel: physical('Brushed intake alloy', { color: 0xadb6bc, metalness: 0.78,
      roughness: 0.36, anisotropy: 0.29, anisotropyRotation: Math.PI / 2, envMapIntensity: 1.03 }),
    titanium: standard('Smoked titanium', { color: 0x5f6c74, metalness: 0.69,
      roughness: 0.42, envMapIntensity: 1.13 }),
    ink: standard('Duct and bay graphite', { color: 0x242d36, metalness: 0.28, roughness: 0.56 }),
    seam: standard('Fine panel joints', { color: 0x92979a, metalness: 0.08, roughness: 0.63 }),
    glass: physical('Smoked blue glazing', { color: 0x152b3a, metalness: 0.20,
      roughness: 0.19, clearcoat: 0.85, clearcoatRoughness: 0.14, envMapIntensity: 0.85 }),
    rubber: standard('Tyre rubber', { color: 0x171a20, roughness: 0.87 }),
  }
}
type Finish = ReturnType<typeof finishes>

/* Fuselage loft. Stations are X, centre Y, half-width and half-height. */

const BODY: readonly Section[] = [
  [-1.849, 0.071, 0.006, 0.007], [-1.81, 0.067, 0.025, 0.025],
  [-1.71, 0.052, 0.050, 0.048], [-1.54, 0.031, 0.088, 0.084],
  [-1.33, 0.011, 0.135, 0.132], [-1.10, 0.001, 0.163, 0.177],
  [-0.88, 0, 0.174, 0.189], [-0.47, 0, 0.175, 0.192],
  [0.20, 0, 0.175, 0.192], [0.72, 0, 0.175, 0.192],
  [1.10, 0, 0.174, 0.190], [1.35, -0.003, 0.163, 0.175],
  [1.49, -0.013, 0.144, 0.149], [1.62, -0.033, 0.116, 0.111],
  [1.73, -0.057, 0.089, 0.078], [1.81, -0.065, 0.056, 0.047],
  [1.837, -0.067, 0.039, 0.031], [1.846, -0.068, 0.023, 0.019],
  [1.8495, -0.068, 0.008, 0.007], [1.85, -0.068, 0.001, 0.001],
]

function hull(x: number, angle: number, lift = 0, fairing = true) {
  const c = Math.cos(angle), s = Math.sin(angle)
  const blend = fairing ? Math.exp(-Math.pow((x + 0.18) / 0.54, 4)) : 0
  const belly = Math.max(0, -c)
  const width = profile(BODY, x, 2) * (1 - 0.048 * c + 0.029 * Math.cos(4 * angle))
  const y = profile(BODY, x, 1) + profile(BODY, x, 3) * c * (1 - 0.10 * belly ** 4)
  const brow = 0.008 * Math.exp(-Math.pow((x - 1.475) / 0.135, 2)) * Math.max(0, c) ** 3
  return v(x, y + brow - 0.022 * blend * belly ** 2 + lift * c,
    (width + lift + 0.055 * blend * belly ** 0.9) * s)
}

function fuselage(batch: Bucket, m: Finish) {
  const xs: number[] = []
  for (let i = 0; i < BODY.length - 1; i++) {
    const start = BODY[i][0], end = BODY[i + 1][0]
    const n = Math.ceil((end - start) / (start > -0.9 && end < 1.50 ? 0.058 : 0.027))
    for (let j = 0; j < n; j++) xs.push(mix(start, end, j / n))
  }
  xs.push(1.85)
  const bone = new THREE.Color(0xf3efe5), grey = new THREE.Color(0xadb6bb)
  const shade = new THREE.Color()
  add(batch, m.paint, surface(xs.length - 1, 96, (i, j) => hull(xs[i], TAU * j / 96), {
    loop: true, flip: true, cap: true,
    tint: (i, j) => shade.copy(bone).lerp(grey, smooth(0.25, 0.57, -Math.cos(TAU * j / 96)))
      .multiplyScalar(1 + 0.006 * Math.sin(xs[i] * 83) * Math.cos(j * 1.18)),
  }))
}

/* Flying surfaces. Station columns are span, leading X, chord, rise,
   half-thickness and trailing-edge lift. */

const WING: readonly Section[] = [
  [0.106, 0.445, 1.235, -0.102, 0.065, 0.022],
  [0.240, 0.377, 1.163, -0.101, 0.057, 0.020],
  [0.490, 0.253, 0.965, -0.074, 0.042, 0.012],
  [0.650, 0.170, 0.827, -0.056, 0.033, 0.009],
  [0.905, 0.015, 0.595, -0.029, 0.024, 0.005],
  [1.270, -0.188, 0.444, 0.010, 0.017, 0.002],
  [1.478, -0.297, 0.337, 0.050, 0.013, 0.002],
  [1.546, -0.338, 0.295, 0.089, 0.012, 0.001],
  [1.588, -0.387, 0.255, 0.150, 0.009, 0],
  [1.622, -0.440, 0.211, 0.230, 0.007, 0],
  [1.647, -0.507, 0.148, 0.305, 0.005, 0],
  [1.650, -0.561, 0.012, 0.326, 0.0015, 0],
]
const STABILIZER: readonly Section[] = [
  [0.049, -1.082, 0.673, 0.042, 0.032, 0],
  [0.210, -1.204, 0.577, 0.060, 0.024, 0.002],
  [0.510, -1.416, 0.411, 0.085, 0.016, 0.004],
  [0.674, -1.535, 0.305, 0.102, 0.010, 0.004],
  [0.699, -1.573, 0.020, 0.109, 0.002, 0.001],
]
const FIN: readonly Section[] = [
  [0.039, -0.635, 1.104, 0, 0.068, 0],
  [0.149, -0.698, 1.026, 0, 0.059, 0],
  [0.228, -0.854, 0.881, 0, 0.047, 0],
  [0.344, -1.004, 0.754, 0, 0.036, 0],
  [0.563, -1.157, 0.630, 0, 0.026, 0],
  [0.806, -1.341, 0.498, 0, 0.016, 0],
  [0.861, -1.402, 0.431, 0, 0.011, 0],
  [0.880, -1.485, 0.252, 0, 0.006, 0],
  [0.882, -1.560, 0.075, 0, 0.0015, 0],
]

function foil(rows: readonly Section[], span: number, angle: number, side: number,
  lift = 0, upright = false) {
  const c = Math.cos(angle), s = Math.sin(angle), chord = (1 - c) / 2
  const rise = profile(rows, span, 3)
  const slope = rows === WING
    ? profile(rows, Math.min(1.650, span + 0.001), 3)
      - profile(rows, Math.max(0.106, span - 0.001), 3) : 0
  const roll = Math.atan2(slope, 0.002)
  const height = s * (0.86 + 0.27 * c) * profile(rows, span, 4)
    * (s < 0 ? 0.72 : 1) + lift * Math.sign(s)
  const x = profile(rows, span, 1) - profile(rows, span, 2) * chord
  const y = rise + height * Math.cos(roll) + chord * profile(rows, span, 5)
  const z = span - height * Math.sin(roll)
  return upright ? v(x, z, -y) : v(x, y, z * side)
}

function flyingSurface(batch: Bucket, m: Finish, rows: readonly Section[], side: number,
  upright = false) {
  const spans: number[] = []
  for (let i = 0; i < rows.length - 1; i++) {
    const n = Math.ceil((rows[i + 1][0] - rows[i][0]) / 0.031)
    for (let j = 0; j < n; j++) spans.push(mix(rows[i][0], rows[i + 1][0], j / n))
  }
  spans.push(rows[rows.length - 1][0])
  const upper = new THREE.Color(0xe9e9e4), lower = new THREE.Color(0xaeb9be)
  const gold = new THREE.Color(0xbf9249), shade = new THREE.Color()
  add(batch, m.paint, surface(spans.length - 1, 40,
    (i, j) => foil(rows, spans[i], TAU * j / 40, side, 0, upright), {
      loop: true, cap: true, flip: side > 0,
      tint: (i, j) => shade.copy(upper).lerp(lower, upright ? 0 : smooth(0, 0.48, -Math.sin(TAU * j / 40)))
        .lerp(gold, rows === WING ? smooth(1.460, 1.530, spans[i]) : 0),
    }))
}

function panel(batch: Bucket, mat: THREE.Material, rows: readonly Section[], side: number,
  span0: number, span1: number, chord0: number, chord1: number, lower = false, upright = false) {
  const angle = (chord: number) => Math.acos(1 - 2 * chord) * (lower ? -1 : 1)
  const outward = upright ? v(0, 0, lower ? 1 : -1) : v(0, lower ? -1 : 1, 0)
  if (span0 === span1) {
    const p = (t: number, offset: number) =>
      foil(rows, span0 + offset, angle(mix(chord0, chord1, t)), side, 0.0006, upright)
    add(batch, mat, ribbon(10, t => p(t, -0.0015), t => p(t, 0.0015), outward))
  } else {
    const p = (t: number, offset: number) =>
      foil(rows, mix(span0, span1, t), angle(mix(chord0, chord1, t) + offset), side, 0.0006, upright)
    add(batch, mat, ribbon(36, t => p(t, -0.0017), t => p(t, 0.0017), outward))
  }
}

function wings(batch: Bucket, m: Finish, side: number) {
  flyingSurface(batch, m, WING, side)
  panel(batch, m.seam, WING, side, 0.232, 1.467, 0.13, 0.14)
  panel(batch, m.seam, WING, side, 0.244, 0.965, 0.69, 0.72)
  panel(batch, m.seam, WING, side, 0.965, 1.470, 0.77, 0.72)
  panel(batch, m.seam, WING, side, 0.965, 0.965, 0.72, 0.989)
  for (const span of [0.270, 0.49, 0.65, 0.76, 0.87, 0.959, 1.467]) {
    panel(batch, m.seam, WING, side, span, span, span > 0.48 && span < 0.96 ? 0.50 : 0.70,
      span > 0.64 && span < 0.90 ? 0.71 : 0.983)
  }
  panel(batch, m.seam, WING, side, 0.49, 0.959, 0.50, 0.50)
  panel(batch, m.seam, WING, side, 0.24, 1.46, 0.73, 0.75, true)
  for (const span of [0.339, 0.585, 0.817]) {
    const p = foil(WING, span, -2.20, side), y = p.y - 0.009
    const px = p.x - 0.009
    const canoe: readonly Section[] = [
      [-0.255, 0.002, 0.002], [-0.197, 0.013, 0.014], [-0.111, 0.026, 0.027],
      [0.002, 0.027, 0.024], [0.100, 0.014, 0.013], [0.120, 0.002, 0.002],
    ]
    add(batch, m.paint, surface(20, 20, (i, j) => {
      const x = mix(-0.255, 0.120, i / 20), a = TAU * j / 20
      return v(px + x, y + Math.cos(a) * profile(canoe, x, 1) + x * 0.065,
        p.z + Math.sin(a) * profile(canoe, x, 2))
    }, { loop: true, cap: true, flip: true }), 0xc5cdcf)
  }
}

function tail(batch: Bucket, m: Finish) {
  flyingSurface(batch, m, FIN, 1, true)
  for (const lower of [false, true]) {
    panel(batch, m.seam, FIN, 1, 0.199, 0.856, 0.734, 0.715, lower, true)
    panel(batch, m.seam, FIN, 1, 0.275, 0.275, 0.731, 0.991, lower, true)
    const a = (t: number, offset: number) =>
      foil(FIN, mix(0.216, 0.851, t), Math.acos(1 - 2 * (0.255 + 0.065 * t + offset))
        * (lower ? -1 : 1), 1, 0.0009, true)
    add(batch, m.brass, ribbon(34, t => a(t, -0.012), t => a(t, 0.012), v(0, 0, lower ? 1 : -1)))
  }
  for (const side of [-1, 1]) {
    flyingSurface(batch, m, STABILIZER, side)
    panel(batch, m.seam, STABILIZER, side, 0.125, 0.674, 0.70, 0.69)
    panel(batch, m.seam, STABILIZER, side, 0.125, 0.674, 0.70, 0.69, true)
  }
  add(batch, m.titanium, rod(v(-1.857, 0.073, 0), v(-1.809, 0.069, 0), 0.012, 0.017, 24))
  add(batch, m.ink, rod(v(-1.8577, 0.073, 0), v(-1.856, 0.073, 0), 0.0085, 0.0085, 24))
}

/* Nacelles and fan rotors. A through-profile rolls the inlet lip into
   the duct and shares the same normals across every material boundary. */

type Ring = readonly [x: number, radius: number]

function turned(rows: readonly Ring[], cut: number, end: number, y: number, z: number) {
  const count = 56
  const g = surface(end - cut, count, (i, j) => {
    const [x, r] = rows[cut + i], a = TAU * j / count
    return v(x, y + r * Math.cos(a), z + r * Math.sin(a))
  }, { flip: true })
  const normals = g.getAttribute('normal')
  const uv: number[] = []
  let distance = 0
  for (let i = cut; i <= end; i++) {
    const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)]
    const n = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (i > cut) distance += Math.hypot(rows[i][0] - rows[i - 1][0], rows[i][1] - rows[i - 1][1])
    for (let j = 0; j <= count; j++) {
      const t = TAU * j / count
      uv.push(distance, j / count)
      normals.setXYZ((i - cut) * (count + 1) + j, (a[1] - b[1]) / n,
        (b[0] - a[0]) * Math.cos(t) / n, (b[0] - a[0]) * Math.sin(t) / n)
    }
  }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return g
}

function engine(batch: Bucket, m: Finish, side: number) {
  const y = -0.135, z = side * 0.575
  const nacelle: readonly Ring[] = [
    [-0.333, 0.101], [-0.285, 0.112], [-0.205, 0.125], [-0.143, 0.133],
    [-0.061, 0.146], [0.048, 0.151], [0.184, 0.153], [0.281, 0.152],
    [0.347, 0.147], [0.379, 0.139], [0.399, 0.126], [0.406, 0.113],
    [0.404, 0.102], [0.396, 0.094], [0.381, 0.088], [0.353, 0.084],
    [0.300, 0.084], [0.240, 0.088], [0.174, 0.093],
  ]
  const exhaust: readonly Ring[] = [
    [0.001, 0.108], [-0.098, 0.115], [-0.204, 0.114], [-0.289, 0.105],
    [-0.332, 0.101], [-0.341, 0.094], [-0.338, 0.083], [-0.315, 0.080],
    [-0.280, 0.078], [-0.266, 0.053],
  ]
  const core: readonly Ring[] = [
    [-0.487, 0.001], [-0.476, 0.014], [-0.434, 0.027], [-0.369, 0.042],
    [-0.322, 0.053], [-0.281, 0.060], [-0.220, 0.063],
  ]
  add(batch, m.paint, turned(nacelle, 0, 8, y, z), 0xe9e7df)
  add(batch, m.steel, turned(nacelle, 8, 14, y, z))
  add(batch, m.ink, turned(nacelle, 14, 18, y, z))
  // The exhaust returns toward the nose along its inner wall.
  const nozzle = [...exhaust].reverse()
  add(batch, m.ink, turned(nozzle, 0, 3, y, z))
  add(batch, m.steel, turned(nozzle, 3, 5, y, z))
  add(batch, m.titanium, turned(core, 0, 6, y, z))
  add(batch, m.ink, rod(v(0.169, y, z), v(0.187, y, z), 0.094, 0.094, 48))
  // The pylon has a thin aft edge and sweeps up into the wing.
  const pylon: readonly Section[] = [
    [0.004, 0.253, 0.401, 0, 0.042, 0],
    [0.070, 0.196, 0.562, 0, 0.036, 0],
    [0.123, 0.102, 0.647, 0, 0.019, 0],
  ]
  add(batch, m.paint, surface(14, 24, (i, j) => {
    const p = foil(pylon, mix(0.004, 0.123, i / 14), TAU * j / 24, 1, 0, true)
    return v(p.x, p.y - 0.134, p.z + z)
  }, { loop: true, cap: true, flip: true }), 0xd6dcda)

  const rotor = new THREE.Group()
  rotor.name = side > 0 ? 'FanR' : 'FanL'
  rotor.position.set(0.233, y, z)
  const fan: Bucket = new Map()
  const spinner: readonly Ring[] = [
    [-0.046, 0.026], [-0.010, 0.027], [0.016, 0.021],
    [0.046, 0.014], [0.065, 0.006], [0.071, 0.0008],
  ]
  add(fan, m.titanium, turned(spinner, 0, 5, 0, 0))
  for (let blade = 0; blade < 22; blade++) {
    add(fan, m.titanium, surface(7, 10, (i, j) => {
      const t = i / 7, a = j * TAU / 10
      const r = mix(0.020, 0.085, t), chord = (1 - Math.cos(a)) / 2
      const theta = blade * TAU / 22 + 0.54 * t ** 1.75 + (chord - 0.5) * mix(0.50, 0.25, t)
      const x = mix(0.015, 0.038, t) - mix(0.047, 0.038, t) * chord
        - Math.sin(a) * mix(0.0035, 0.0016, t)
      return v(x, r * Math.cos(theta), r * Math.sin(theta))
    }, { loop: true, cap: true, flip: true }))
  }
  bake(fan, rotor)
  return rotor
}

/* Glazing, engraving and small fittings */

function glazing(batch: Bucket, m: Finish, side: number) {
  const window = (x: number, angle: number, rx: number, ry: number,
    lift: number, material: THREE.Material) => {
    add(batch, material, surface(2, 16, (i, j) => {
      const t = i / 2, a = TAU * j / 16
      const u = Math.cos(a), w = Math.sin(a)
      return hull(x + t * rx * Math.sign(u) * Math.abs(u) ** 0.68,
        side * (angle + t * ry * Math.sign(w) * Math.abs(w) ** 0.68), lift)
    }, { loop: true, flip: side > 0 }))
  }
  for (let i = 0; i < 33; i++) {
    const x = 1.055 - i * 0.069
    if (i === 11 || i === 12 || i === 31) continue
    window(x, 1.11, 0.0180, 0.117, 0.0015, m.seam)
    window(x, 1.11, 0.0147, 0.100, 0.0021, m.glass)
  }
  // Each pane has independent upper and lower corner stations on the loft.
  for (const [upperAft, upperFore, lowerAft, lowerFore] of [
    [[1.534, 0.790], [1.637, 0.063], [1.602, 1.017], [1.718, 0.070]],
    [[1.403, 1.001], [1.515, 0.818], [1.417, 1.248], [1.582, 1.045]],
    [[1.300, 1.029], [1.384, 1.020], [1.325, 1.233], [1.394, 1.260]],
  ]) {
    for (const inset of [0, 0.073]) {
      add(batch, inset === 0 ? m.seam : m.glass, surface(12, 8, (i, j) => {
        const u = mix(inset, 1 - inset, i / 12), t = mix(inset, 1 - inset, j / 8)
        return hull(mix(mix(upperAft[0], upperFore[0], u), mix(lowerAft[0], lowerFore[0], u), t),
          side * mix(mix(upperAft[1], upperFore[1], u), mix(lowerAft[1], lowerFore[1], u), t),
          inset === 0 ? 0.0016 : 0.0025)
      }, { flip: side > 0 }))
    }
  }
  const flank = (steps: number, mat: THREE.Material, a: Path, b: Path) =>
    add(batch, mat, ribbon(steps, a, b, v(0, 0, side)))
  const trim = (t: number, offset: number) => {
    const x = mix(-1.373, 1.564, t)
    return hull(x, side * (1.442 + 0.105 * smooth(1.12, 1.57, x)
      - 0.14 * (1 - smooth(-1.38, -1.04, x)) + offset * Math.sin(Math.PI * t) ** 0.20), 0.0014)
  }
  flank(96, m.brass, t => trim(t, -0.023), t => trim(t, 0.023))

  for (const [x, half, top, bottom] of [
    [1.181, 0.044, 0.909, 1.481], [-1.115, 0.044, 0.919, 1.501],
    [0.254, 0.031, 0.976, 1.368], [0.330, 0.030, 0.976, 1.368],
  ]) {
    const outline = (t: number, inset: number) => {
      const u = Math.cos(TAU * t), w = Math.sin(TAU * t)
      return hull(x + (half - inset) * Math.sign(u) * Math.abs(u) ** 0.24,
        side * (mix(top, bottom, 0.5) + ((bottom - top) / 2 - inset * 5.6)
          * Math.sign(w) * Math.abs(w) ** 0.26), 0.00175)
    }
    flank(56, m.seam, t => outline(t, 0), t => outline(t, 0.0019))
    flank(5, m.titanium, t => hull(x - 0.022 + t * 0.013, side * 1.332, 0.0023),
      t => hull(x - 0.022 + t * 0.013, side * 1.354, 0.0023))
  }

  for (const [x, a] of [[1.430, 1.53], [1.552, 1.65], [1.390, 1.67]]) {
    add(batch, m.steel, rod(hull(x, side * a, -0.0005), hull(x + 0.030, side * a, 0.010), 0.0017, 0.0012, 8))
  }
}

function fittings(batch: Bucket, m: Finish) {
  const radome = (t: number, offset: number) => {
    const a = TAU * t
    return hull(1.692 + 0.038 * Math.cos(a) + offset, a, 0.00115)
  }
  add(batch, m.seam, surface(1, 88, (i, j) => radome(j / 88, i ? 0.0010 : -0.0010),
    { loop: true, flip: true }))
  for (const [x, y, s] of [[0.69, 0.191, 1], [0.04, 0.192, 1], [-0.86, 0.186, 1], [0.91, -0.170, -1]]) {
    const a = v(x, y - s * 0.004, 0), b = v(x - 0.073, y, 0)
    const c = v(x - 0.037, y + s * 0.044, 0), d = v(x - 0.059, y + s * 0.038, 0)
    const rows: readonly Section[] = [
      [0, a.x, a.x - b.x, 0, 0.007, 0], [0.83, c.x, c.x - d.x + 0.014, 0, 0.005, 0],
      [1, c.x - 0.008, c.x - d.x, 0, 0.002, 0],
    ]
    add(batch, m.paint, surface(5, 12, (i, j) => {
      const p = foil(rows, i / 5, TAU * j / 12, 1, 0, true)
      return v(p.x, a.y + p.y * (c.y - a.y), p.z * s)
    }, { loop: true, flip: true, cap: true }), 0xdbe0de)
  }
  for (const side of [-1, 1]) {
    for (const span of [1.20, 1.31, 1.42]) {
      const a = foil(WING, span, Math.PI, side)
      add(batch, m.titanium, rod(a, v(a.x - 0.039, a.y + 0.001, a.z), 0.0017, 0.0010, 6))
    }
  }
}

/* Optional gear and addressable lights */

function landingGear(m: Finish) {
  const root = new THREE.Group()
  root.name = 'Gear'
  const batch: Bucket = new Map()
  for (const [x, z, nose] of [[1.188, 0, 1], [-0.396, -0.231, 0], [-0.396, 0.231, 0]]) {
    const radius = nose ? 0.036 : 0.044, axleY = -0.294 + radius
    const width = nose ? 0.016 : 0.026, baseY = nose ? -0.153 : -0.105
    const pivot = v(x + 0.015, baseY, z)
    const axle = v(x - 0.015, axleY, z)
    const collar = pivot.clone().lerp(axle, 0.56)
    add(batch, m.steel, rod(pivot, collar, 0.018, 0.015))
    add(batch, m.steel, rod(collar, axle, 0.011))
    add(batch, m.titanium, rod(v(x - 0.127, baseY + 0.009, z), collar, 0.0075, 0.010))
    add(batch, m.titanium, rod(v(axle.x, axleY, z - width * 1.75),
      v(axle.x, axleY, z + width * 1.75), 0.0105))
    add(batch, m.ink, new THREE.SphereGeometry(1, 20, 10).scale(nose ? 0.081 : 0.100,
      0.011, nose ? 0.042 : 0.061).translate(x - 0.038, baseY - 0.008, z))
    for (const side of [-1, 1]) {
      const wheelZ = z + side * width * 1.18
      const tyre = new THREE.LatheGeometry([
        new THREE.Vector2(radius * 0.59, -width * 0.55),
        new THREE.Vector2(radius * 0.83, -width * 0.54),
        new THREE.Vector2(radius * 0.96, -width * 0.38),
        new THREE.Vector2(radius, -width * 0.20),
        new THREE.Vector2(radius, width * 0.20),
        new THREE.Vector2(radius * 0.96, width * 0.38),
        new THREE.Vector2(radius * 0.83, width * 0.54),
        new THREE.Vector2(radius * 0.59, width * 0.55),
      ], 26).rotateX(Math.PI / 2).translate(axle.x, axleY, wheelZ)
      // This lathe runs from the negative sidewall to the positive one.
      add(batch, m.rubber, tyre)
      add(batch, m.steel, rod(v(axle.x, axleY, wheelZ - width * 0.57),
        v(axle.x, axleY, wheelZ + width * 0.57), radius * 0.60, radius * 0.60, 22))
      const capZ = wheelZ + side * width * 0.58
      add(batch, m.titanium, rod(v(axle.x, axleY, capZ - 0.0019),
        v(axle.x, axleY, capZ + 0.0019), radius * 0.32, radius * 0.32, 14))
      if (nose || side * z > 0) {
        const door = new THREE.SphereGeometry(1, 16, 10).scale(nose ? 0.074 : 0.093,
          nose ? 0.025 : 0.037, 0.004).rotateX(side * 0.22)
        add(batch, m.paint, door.translate(x - 0.020, baseY - 0.028,
          z + side * (nose ? 0.043 : 0.060)), 0xc6cdd0)
      }
    }
  }
  bake(batch, root)
  return root
}

function lamps(group: THREE.Group) {
  const lights: THREE.Mesh[] = []
  const lamp = (name: string, p: Point, color: number, size: number) => {
    const m = new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 1.15, roughness: 0.28,
    })
    const o = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 8).scale(1.36, 0.66, 0.82), m)
    o.name = name
    o.position.copy(p)
    group.add(o)
    lights.push(o)
  }
  lamp('NavL', foil(WING, 1.623, 0, -1), 0xff372f, 0.0080)
  lamp('NavR', foil(WING, 1.623, 0, 1), 0x58efbd, 0.0080)
  lamp('StrobeL', foil(WING, 1.627, Math.PI, -1), 0xe4efff, 0.006)
  lamp('StrobeR', foil(WING, 1.627, Math.PI, 1), 0xe4efff, 0.006)
  lamp('Tail light', v(-1.825, 0.092, 0), 0xfff1da, 0.0065)
  lamp('Belly beacon', v(-0.236, -0.195, 0), 0xff4035, 0.006)
  return lights
}

/* Assembly and disposal */

export function buildAircraft(options: AircraftOptions = {}): AircraftModel {
  const group = new THREE.Group()
  group.name = 'Airliner'
  const m = finishes(), batch: Bucket = new Map()
  fuselage(batch, m)
  tail(batch, m)
  fittings(batch, m)
  const fans: THREE.Object3D[] = []
  for (const side of [-1, 1]) {
    wings(batch, m, side)
    glazing(batch, m, side)
    fans.push(engine(batch, m, side))
  }
  bake(batch, group)
  const gear = landingGear(m)
  gear.visible = options.gearDown ?? false
  group.add(...fans, gear)
  const lights = options.lights === false ? [] : lamps(group)

  // Snapshot ownership so disposal remains complete after caller reparenting.
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>(Object.values(m))
  group.traverse(object => {
    if (object instanceof THREE.Mesh && object.geometry instanceof THREE.BufferGeometry) {
      geometries.add(object.geometry)
      if (object.material instanceof THREE.Material) materials.add(object.material)
    }
  })
  let released = false
  return {
    group, parts: { fans, lights, gear },
    dispose: () => {
      if (released) return
      released = true
      geometries.forEach(g => g.dispose())
      materials.forEach(material => material.dispose())
    },
  }
}

/** Counts visible model geometry before frustum culling, in one render pass.
 *  Size is the tight world-space box of that same visible geometry.
 */
export function aircraftStats(m: AircraftModel): { triangles: number; drawCalls: number; size: THREE.Vector3 } {
  let triangles = 0, drawCalls = 0
  const bounds = new THREE.Box3(), p = new THREE.Vector3()
  const world = (object: THREE.Object3D, parent: THREE.Matrix4) => {
    if (!object.matrixWorldAutoUpdate) return object.matrixWorld
    const local = object.matrixAutoUpdate
      ? new THREE.Matrix4().compose(object.position, object.quaternion, object.scale) : object.matrix
    return new THREE.Matrix4().multiplyMatrices(parent, local)
  }
  const ancestry = (object: THREE.Object3D | null): THREE.Matrix4 =>
    object ? world(object, ancestry(object.parent)) : new THREE.Matrix4()
  const visit = (object: THREE.Object3D, parent: THREE.Matrix4) => {
    if (!object.visible) return
    const matrix = world(object, parent)
    if (object instanceof THREE.Mesh && object.material instanceof THREE.Material && object.material.visible) {
      const g: THREE.BufferGeometry = object.geometry, pos = g.getAttribute('position')
      triangles += (g.index?.count ?? pos.count) / 3
      drawCalls++
      for (let i = 0; i < pos.count; i++) {
        bounds.expandByPoint(p.fromBufferAttribute(pos, i).applyMatrix4(matrix))
      }
    }
    for (const child of object.children) visit(child, matrix)
  }
  visit(m.group, ancestry(m.group.parent))
  return { triangles, drawCalls, size: bounds.getSize(new THREE.Vector3()) }
}
