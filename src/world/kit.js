// Modelling kit: shared materials, a geometry batcher (one draw call per material per group)
// and the small props the airfield is dressed with.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const std = (color, rough = 0.82, metal = 0.02, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true, ...extra });

export const M = {
  wall: std('#efbd93'), cream: std('#f2e2d2'), white: std('#f1ecf1', 0.55, 0.05),
  trim: std('#43223c', 0.7), dark: std('#2a1b30', 0.75), roof: std('#d9a98c'),
  concrete: std('#b597a9', 0.9), deck: std('#8d6c83', 0.95), metal: std('#a99fb6', 0.4, 0.55),
  orange: std('#ff5a1f', 0.6), yellow: std('#ffc23c', 0.6), red: std('#d63f33', 0.65),
  blue: std('#3c5fc4', 0.6), navy: std('#232b5c', 0.55), teal: std('#2f8f8f', 0.55),
  leafA: std('#2f8a3b'), leafB: std('#6fb52f'), leafC: std('#1f6b3f'), trunk: std('#6a3d2b'),
  soil: std('#7a4a3e'), sand: std('#e9b774'), wood: std('#b7774b'), skin: std('#b97a56'),
  cloud: std('#f7e6ef', 1, 0, { emissive: '#6b3f66', emissiveIntensity: 0.25 }),
  water: std('#2fa3b5', 0.15, 0.2), rock: std('#6d5a73'), snow: std('#f4f1f8'),
  mirror: std('#d7dbe8', 0.18, 0.85),
  glass: std('#35606f', 0.12, 0.65),
  // Lit things. Their strength follows the time of day.
  lit: std('#ffd9a0', 0.4, 0, { emissive: '#ffb865', emissiveIntensity: 1.2 }),
  lamp: std('#ffd07a', 0.4, 0, { emissive: '#ff9a2e', emissiveIntensity: 2.6 }),
  blueLamp: std('#9fc4ff', 0.4, 0, { emissive: '#3f7bff', emissiveIntensity: 2.6 }),
  greenLamp: std('#aaffc8', 0.4, 0, { emissive: '#27e07a', emissiveIntensity: 2.4 }),
  redLamp: std('#ff9b8a', 0.4, 0, { emissive: '#ff2a18', emissiveIntensity: 2.6 }),
  whiteLamp: std('#ffffff', 0.4, 0, { emissive: '#dfe8ff', emissiveIntensity: 2.2 }),
  aurora: new THREE.MeshBasicMaterial({ color: '#5dffb0', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
};

const dummy = new THREE.Object3D();

export class Batch {
  constructor() { this.parts = new Map(); }
  add(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.set(sx, sy, sz); dummy.updateMatrix();
    g.applyMatrix4(dummy.matrix);
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat).push(g);
    return this;
  }
  // box sits ON y (y is its base), which is how buildings are thought about.
  box(mat, w, h, d, x = 0, y = 0, z = 0, ry = 0, r = 0, rx = 0, rz = 0) {
    const bevel = r || Math.min(0.28, Math.min(w, h, d) * 0.18);
    const g = bevel > 0.04 ? new RoundedBoxGeometry(w, h, d, 1, bevel) : new THREE.BoxGeometry(w, h, d);
    return this.add(mat, g, x, y + h / 2, z, rx, ry, rz);
  }
  cyl(mat, rt, rb, h, seg, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    return this.add(mat, new THREE.CylinderGeometry(rt, rb, h, seg), x, y + h / 2, z, rx, ry, rz);
  }
  ball(mat, r, x, y, z, detail = 1, sx = 1, sy = 1, sz = 1) {
    return this.add(mat, new THREE.IcosahedronGeometry(r, detail), x, y, z, 0, 0, 0, sx, sy, sz);
  }
  // a thin member between two points
  rod(mat, a, b, r = 0.12, seg = 6) {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va), len = d.length();
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    const c = va.add(vb).multiplyScalar(0.5);
    return this.add(mat, g, c.x, c.y, c.z);
  }
  build(x = 0, y = 0, z = 0, ry = 0) {
    const group = new THREE.Group();
    for (const [mat, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      const glows = mat.emissiveIntensity > 1 || mat.transparent;
      mesh.castShadow = !glows; mesh.receiveShadow = !mat.transparent;
      group.add(mesh);
      list.forEach((g) => g.dispose());
    }
    group.position.set(x, y, z); group.rotation.y = ry;
    return group;
  }
}

// deterministic scatter so every visit looks the same
export function rng(seed = 7) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export function pine(b, x, z, s = 1, y = 0, mat = M.leafA) {
  b.cyl(M.trunk, 0.35 * s, 0.45 * s, 1.4 * s, 6, x, y, z);
  [[2.5, 3], [2.0, 2.7], [1.45, 2.4]].forEach(([r, h], i) =>
    b.cyl(mat, 0.02, r * s, h * s, 7, x, y + (1.1 + i * 1.45) * s, z, i * 0.5));
}

export function palm(b, x, z, s = 1, y = 0) {
  let px = x, py = y;
  for (let i = 0; i < 5; i++) { b.cyl(M.trunk, 0.22 * s, 0.3 * s, 1.2 * s, 6, px, py, z, 0, 0, -0.09 * i); px += 0.1 * i * s; py += 1.1 * s; }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    b.add(M.leafB, new THREE.ConeGeometry(0.55 * s, 3.4 * s, 4), px + Math.cos(a) * 1.4 * s, py + 0.1, z + Math.sin(a) * 1.4 * s,
      Math.sin(a) * 1.85, 0, -Math.cos(a) * 1.85, 1, 1, 0.25);
  }
}

export function bush(b, x, z, s = 1, y = 0) {
  b.ball(M.leafC, 1.5 * s, x, y + 1.0 * s, z, 0, 1, 0.85, 1);
  b.ball(M.leafA, 1.1 * s, x + 1.3 * s, y + 0.8 * s, z + 0.4 * s, 0);
  b.ball(M.leafB, 0.9 * s, x - 1.1 * s, y + 0.7 * s, z + 0.6 * s, 0);
}

export function person(b, x, z, vest = M.yellow, ry = 0, y = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  for (const o of [-0.22, 0.22]) b.box(M.dark, 0.3, 0.9, 0.34, x + o * c, y, z - o * s, ry);
  b.box(vest, 0.85, 1.05, 0.55, x, y + 0.85, z, ry, 0.18);
  for (const o of [-0.55, 0.55]) b.box(M.navy, 0.22, 0.95, 0.25, x + o * c, y + 0.85, z - o * s, ry);
  b.ball(M.skin, 0.38, x, y + 2.3, z, 1);
  b.ball(M.dark, 0.39, x, y + 2.42, z - 0.04, 1, 1, 0.62, 1);
}

export function wheel(b, x, y, z, r = 0.7, w = 0.45, ry = 0) {
  b.add(M.dark, new THREE.CylinderGeometry(r, r, w, 12), x, y, z, Math.PI / 2, 0, ry);
  b.add(M.metal, new THREE.CylinderGeometry(r * 0.45, r * 0.45, w + 0.08, 8), x, y, z, Math.PI / 2, 0, ry);
}

// Glass curtain wall on the +z face of something. Some panes are lit.
export function glazing(b, x, y, z, w, h, cols, rows, ry = 0, seed = 3) {
  const rand = rng(seed + cols * 31), c = Math.cos(ry), s = Math.sin(ry);
  const at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  const [gx, gz] = at(0, 0);
  b.box(M.glass, w, h, 0.25, gx, y, gz, ry, 0.001);
  const pw = w / cols, ph = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (rand() > 0.34) continue;
    const [px, pz] = at(-w / 2 + pw * (i + 0.5), 0.14);
    b.box(M.lit, pw * 0.86, ph * 0.82, 0.05, px, y + ph * j + ph * 0.09, pz, ry, 0.001);
  }
  for (let i = 0; i <= cols; i++) { const [px, pz] = at(-w / 2 + pw * i, 0.2); b.box(M.cream, 0.16, h, 0.16, px, y, pz, ry, 0.001); }
  for (let j = 0; j <= rows; j++) { const [px, pz] = at(0, 0.2); b.box(M.cream, w + 0.16, 0.16, 0.16, px, y + ph * j - 0.08, pz, ry, 0.001); }
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function sign(text, w, h, { bg = '#2a1b30', fg = '#ffd9a0', glow = 0.9, size = 0.6 } = {}) {
  const map = canvasTexture(1024, Math.round((1024 * h) / w), (g, cw, ch) => {
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = ch * size;
    do { g.font = `700 ${px}px Satoshi, system-ui, sans-serif`; px -= 4; } while (g.measureText(text).width > cw * 0.9);
    g.fillText(text, cw / 2, ch / 2 + 2);
  });
  const mat = new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: glow, roughness: 0.6 });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}
