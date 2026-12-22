// The workshop miniatures: one small diorama per project, each on a stone plinth.
// Builders get a Batch for everything still, and `live` for parts that move.
import * as THREE from 'three';
import { M, pine, palm, bush, person, canvasTexture, rng } from './kit.js';

const f = (color, rough = 0.8, metal = 0.02, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true, ...extra });

const P = {
  stone: f('#3b3242', 0.86), stoneTop: f('#574a5e', 0.8), gold: f('#e0b25c', 0.32, 0.8),
  land: f('#9b8a7e'), paving: f('#d8c7b4'), grass: f('#5f9e3c'), grassB: f('#7cb546'),
  blossom: f('#f5a3c7'), flower: f('#b07ae0'), terracotta: f('#c9643f'), plaster: f('#f3dfc6'),
  ice: f('#79d3df', 0.15, 0.15), snowLeaf: f('#eef2f8'), log: f('#7b4a31'), rockB: f('#857a8c'),
  gopuram: f('#e8b464'), gopuram2: f('#d0724a'), gopuram3: f('#7fb3a6'),
  brass: f('#d09a4c', 0.3, 0.8), jupiter: f('#d8a676'), saturn: f('#ead39b'), earth: f('#3d7fd4'), mars: f('#c5553b'), neptune: f('#5b8ff0'),
  sun: f('#ffd56e', 0.4, 0, { emissive: '#ffa630', emissiveIntensity: 2.4 }),
  seabed: f('#5d7a8c'), cave: f('#2c3a63', 0.9), coral: f('#ff6e86'), coralB: f('#ff9d45'), coralC: f('#c46cff'), weed: f('#3fbf86'), fish: f('#ffd23a'),
  suit: f('#efece6', 0.6), visor: f('#e8b33c', 0.2, 0.9), envelope: f('#f4f0f4', 0.55, 0.05),
  canvas: f('#f6eee2', 0.9), cushion: f('#c8452f'), page: f('#f6ecd8', 0.9), cover: f('#8e2a2e', 0.7), mushroom: f('#e2413a'),
  screenBlue: f('#7fc6ff', 0.3, 0, { emissive: '#3a8dff', emissiveIntensity: 1.3 }),
  water2: f('#43c3d6', 0.15, 0.2),
};

const glowBeam = (color, opacity = 0.32) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

function tex(w, h, draw) { return canvasTexture(w, h, draw); }
const mapped = (t, extra = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, ...extra });

/* ---------- the plinth every miniature stands on ---------- */
export function plinth(b) {
  b.cyl(P.stone, 6.15, 6.35, 0.55, 8, 0, 0, 0, Math.PI / 8);
  b.cyl(P.stone, 5.85, 6.05, 1.25, 8, 0, 0.55, 0, Math.PI / 8);
  b.cyl(P.gold, 5.98, 5.98, 0.14, 8, 0, 1.36, 0, Math.PI / 8);
  b.cyl(P.stoneTop, 5.8, 5.9, 0.3, 8, 0, 1.8, 0, Math.PI / 8);
  b.cyl(P.gold, 5.84, 5.84, 0.08, 8, 0, 1.76, 0, Math.PI / 8);
  // a small gold diamond on the face toward the visitor
  const z = 5.95 * Math.cos(Math.PI / 8) + 0.02;
  b.box(P.gold, 0.5, 0.5, 0.1, 0, 0.74, z, 0, 0.02, 0, Math.PI / 4);
  b.box(P.stone, 0.26, 0.26, 0.12, 0, 0.86, z + 0.01, 0, 0.01, 0, Math.PI / 4);
}
export const PLINTH_TOP = 2.1;

/* ---------- small helpers ---------- */
const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

function snowyPine(b, x, z, s, y) {
  pine(b, x, z, s, y, M.leafC);
  [[1.5, 1.0], [1.15, 2.45], [0.8, 3.9]].forEach(([r, h]) => b.cyl(P.snowLeaf, 0.02, r * s, 0.7 * s, 7, x, y + (h + 1.1) * s, z));
}
function tree(b, x, z, s, y, leaf = P.blossom) {
  b.cyl(M.trunk, 0.16 * s, 0.24 * s, 1.4 * s, 6, x, y, z);
  b.ball(leaf, 1.0 * s, x, y + 1.9 * s, z, 0);
  b.ball(leaf, 0.75 * s, x + 0.6 * s, y + 1.6 * s, z + 0.3 * s, 0);
  b.ball(leaf, 0.7 * s, x - 0.5 * s, y + 1.7 * s, z - 0.4 * s, 0);
}
function rocks(b, list, mat = M.rock) { for (const [x, y, z, r] of list) b.ball(mat, r, x, y, z, 0, 1, 0.7, 1); }

/* ---------- the twelve ---------- */

const builders = {
  // Chennai: the Marina lighthouse, a temple gopuram, Central station's clock tower, the beach and the sea
  'chennai-live': (b, live) => {
    b.box(P.land, 9, 0.5, 9, -0.6, 0, 0);
    b.box(M.water, 3.0, 0.42, 9, 3.4, 0, 0); b.box(P.water2, 2.6, 0.44, 8.6, 3.6, 0, 0);
    b.box(M.sand, 1.7, 0.52, 9, 1.35, 0, 0); b.box(M.white, 0.18, 0.47, 9, 2.25, 0, 0, 0, 0.02);
    b.box(M.dark, 0.7, 0.53, 9, 0.15, 0, 0, 0, 0.02);
    for (let i = 0; i < 5; i++) { const z = -3.6 + i * 1.8; b.rod(M.metal, [-0.3, 0.5, z], [-0.3, 1.6, z], 0.04); b.ball(M.lamp, 0.12, -0.3, 1.65, z, 0); }
    // lighthouse, banded, with a gallery and lantern
    const lx = 1.25, lz = -3.0;
    for (let i = 0; i < 6; i++) b.cyl(i % 2 ? M.white : M.red, 0.56 - i * 0.05, 0.6 - i * 0.05, 0.95, 10, lx, 0.5 + i * 0.95, lz);
    b.cyl(M.dark, 0.6, 0.5, 0.12, 12, lx, 6.2, lz); b.cyl(M.lamp, 0.3, 0.3, 0.5, 10, lx, 6.32, lz); b.cyl(M.red, 0.04, 0.38, 0.4, 10, lx, 6.82, lz);
    live((p) => {
      p.add(glowBeam('#ffd890', 0.28), new THREE.ConeGeometry(0.7, 5.5, 16, 1, true), 2.75, 0, 0, 0, 0, Math.PI / 2);
    }, (o, t) => { o.rotation.y = t * 1.2; }, [lx, 6.57, lz]);
    // gopuram of a temple, tiers of colour climbing to a barrel roof
    const gx = -2.7, gz = -2.2;
    b.box(P.plaster, 2.8, 0.9, 1.9, gx, 0.5, gz);
    b.box(M.dark, 0.6, 0.7, 0.1, gx, 0.5, gz + 0.96, 0, 0.02);
    for (let i = 0; i < 6; i++) {
      const w = 2.5 - i * 0.32, d = 1.6 - i * 0.18;
      b.box([P.gopuram, P.gopuram2, P.gopuram3][i % 3], w, 0.55, d, gx, 1.4 + i * 0.55, gz, 0, 0.06);
      for (let k = 0; k < 4; k++) b.box(P.plaster, 0.12, 0.3, 0.06, gx - w / 2 + 0.3 + k * (w - 0.6) / 3, 1.5 + i * 0.55, gz + d / 2 + 0.02, 0, 0.01);
    }
    b.add(P.gopuram2, new THREE.CylinderGeometry(0.32, 0.32, 0.9, 10, 1, false, 0, Math.PI), gx, 4.7, gz, 0, 0, Math.PI / 2);
    for (const dx of [-0.3, 0, 0.3]) b.cyl(P.gold, 0.02, 0.09, 0.32, 6, gx + dx, 5.0, gz);
    // Central station, red with a clock tower
    const cx = -2.6, cz = 1.9;
    b.box(M.red, 3.6, 1.3, 1.4, cx, 0.5, cz); b.box(P.plaster, 3.7, 0.12, 1.5, cx, 1.8, cz, 0, 0.02);
    for (const dx of [-1.6, 1.6]) { b.box(M.red, 0.5, 1.9, 0.5, cx + dx, 0.5, cz); b.cyl(P.plaster, 0.02, 0.36, 0.5, 4, cx + dx, 2.4, cz, Math.PI / 4); }
    b.box(M.red, 0.85, 3.3, 0.85, cx, 0.5, cz); b.box(P.plaster, 0.95, 0.14, 0.95, cx, 3.8, cz, 0, 0.02);
    b.cyl(M.trim, 0.02, 0.7, 0.9, 4, cx, 3.94, cz, Math.PI / 4);
    b.add(M.lit, new THREE.CircleGeometry(0.28, 14), cx, 3.2, cz + 0.44);
    for (let i = 0; i < 6; i++) b.box(M.lit, 0.26, 0.4, 0.06, cx - 1.25 + i * 0.5, 0.85, cz + 0.71, 0, 0.01);
    // a few city blocks and palms
    const r = rng(2);
    for (let i = 0; i < 6; i++) b.box([P.plaster, M.wall, M.teal, M.cream][i % 4], 0.9, 0.8 + r() * 1.6, 0.9, -4.3 + (i % 2) * 1.05, 0.5, -0.4 + Math.floor(i / 2) * 1.0 - 1.2);
    palm(b, -0.55, 3.6, 0.32, 0.5); palm(b, -0.6, -0.6, 0.28, 0.5);
    // a catamaran on the water
    b.box(M.white, 0.9, 0.22, 0.4, 3.6, 0.46, 2.4, 0.2, 0.08);
    b.add(M.white, new THREE.ConeGeometry(0.5, 1.4, 3), 3.65, 1.4, 2.4, 0, 0.2, 0, 1, 1, 0.12);
  },

  // Burj Khalifa: a Y-shaped tower stepping back in a spiral to the spire, above the lake and its fountains
  burj: (b, live) => {
    b.cyl(P.paving, 4.7, 4.8, 0.4, 24, 0, 0, 0);
    b.box(M.water, 7.6, 0.44, 2.4, 0, 0, 2.6, 0, 0.3); b.box(P.water2, 7.2, 0.46, 2.0, 0, 0, 2.6, 0, 0.3);
    const tx = 0, tz = -1.0;
    b.cyl(M.mirror, 0.42, 0.55, 9.6, 6, tx, 0.4, tz);
    for (let w = 0; w < 3; w++) {
      const a = w * (Math.PI * 2 / 3) + 0.4;
      for (let k = 0; k < 10; k++) {
        const len = 1.3 - k * 0.12, top = 0.4 + (k + 1) * 0.8 + w * 0.27;
        const h = 0.8, cx = tx + Math.cos(a) * (0.35 + len / 2), cz = tz + Math.sin(a) * (0.35 + len / 2);
        b.box(M.mirror, len, h, 0.56 - k * 0.03, cx, top - h, cz, -a, 0.03);
        b.box(M.lit, len * 0.96, 0.06, 0.58 - k * 0.03, cx, top - 0.14, cz, -a, 0.005);
      }
    }
    b.cyl(M.mirror, 0.3, 0.5, 1.6, 6, tx, 10, tz); b.cyl(M.metal, 0.02, 0.28, 3.4, 6, tx, 11.6, tz);
    b.ball(M.redLamp, 0.08, tx, 15.05, tz, 0);
    // the downtown around it
    for (const [x, z, h, w] of [[-3.1, -2.4, 4.2, 1.0], [-3.4, -0.4, 2.6, 1.2], [2.9, -2.6, 3.6, 1.1], [3.4, -0.6, 2.2, 1.0], [-1.9, -3.5, 3.0, 0.9], [1.7, -3.6, 4.6, 0.8]]) {
      b.box(M.mirror, w, h, w, x, 0.4, z, 0.2, 0.04);
      for (let k = 1; k < h / 0.6; k++) b.box(M.lit, w * 1.01, 0.05, w * 1.01, x, 0.4 + k * 0.6, z, 0.2, 0.001);
    }
    palm(b, -3.8, 1.2, 0.3, 0.4); palm(b, 3.9, 1.0, 0.28, 0.4); palm(b, -1.4, 0.8, 0.25, 0.4); palm(b, 1.6, 0.7, 0.25, 0.4);
    // fountain jets that rise and fall
    for (let i = 0; i < 9; i++) {
      const x = -3 + i * 0.75;
      live((p) => p.cyl(glowBeam('#e8f6ff', 0.6), 0.02, 0.1, 1, 6, 0, 0, 0), (o, t) => { o.scale.y = 0.6 + 1.6 * Math.abs(Math.sin(t * 1.7 + i * 0.6)); }, [x, 0.46, 2.6]);
    }
  },

  // Aurora: a frozen lake, a cabin with smoke, snow on the pines, and the lights moving overhead
  aurora: (b, live, add) => {
    b.cyl(M.snow, 4.6, 4.8, 0.6, 14, 0, 0, 0);
    b.cyl(P.ice, 2.7, 2.7, 0.64, 18, 0.8, 0, 1.0);
    for (let i = 0; i < 5; i++) b.box(M.white, 0.04, 0.02, 1.2 + i * 0.3, 0.2 + i * 0.4, 0.64, 1 + (i % 2) * 0.4, i * 0.7, 0.001);
    b.add(M.rock, new THREE.ConeGeometry(2.4, 4.2, 6), 2.2, 2.7, -2.8); b.add(M.snow, new THREE.ConeGeometry(1.05, 1.6, 6), 2.2, 4.0, -2.8, 0, 0.1, 0);
    b.add(P.rockB, new THREE.ConeGeometry(1.8, 3.0, 6), -0.2, 2.1, -3.4); b.add(M.snow, new THREE.ConeGeometry(0.8, 1.1, 6), -0.2, 3.1, -3.4, 0, 0.3, 0);
    for (const [x, z, s] of [[-3.5, -0.6, 0.5], [-2.8, 1.9, 0.42], [-3.6, 1.0, 0.36], [3.6, 1.2, 0.44], [3.2, -0.5, 0.36], [-1.4, 3.4, 0.34], [0.9, -2.0, 0.4]]) snowyPine(b, x, z, s, 0.6);
    // the cabin
    const cx = -1.4, cz = -1.2;
    b.box(P.log, 2.2, 1.3, 1.6, cx, 0.6, cz, 0.3, 0.05);
    for (const s of [-1, 1]) b.box(M.snow, 2.6, 0.16, 1.2, cx + Math.sin(0.3) * s * 0.0, 2.05, cz, 0.3, 0.04, s * 0.62);
    b.box(M.lit, 0.4, 0.4, 0.05, cx + 0.3, 1.1, cz + 0.82, 0.3, 0.01); b.box(M.dark, 0.4, 0.8, 0.05, cx - 0.45, 0.6, cz + 0.79, 0.3, 0.01);
    b.box(M.concrete, 0.3, 0.9, 0.3, cx + 0.6, 2.0, cz - 0.3, 0.3, 0.03);
    for (let i = 0; i < 5; i++) b.box(M.wood, 0.4, 0.06, 1.6, -0.2 + i * 0.42, 0.66, 1.0, 0, 0.01);
    // smoke that rises and fades
    for (let i = 0; i < 4; i++) {
      live((p) => p.ball(M.cloud, 0.22, 0, 0, 0, 0), (o, t) => {
        const k = (t * 0.35 + i / 4) % 1;
        o.position.set(cx + 0.6 + k * 0.6, 3.0 + k * 2.4, cz - 0.3); o.scale.setScalar(0.4 + k * 1.6 * (1 - k * 0.6));
      });
    }
    // two ribbons of aurora, gently waving
    const aTex = tex(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,90,210,0)'); gr.addColorStop(0.35, 'rgba(160,110,255,.55)'); gr.addColorStop(0.7, 'rgba(70,255,170,.95)'); gr.addColorStop(1, 'rgba(70,255,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const aMat = new THREE.MeshBasicMaterial({ map: aTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const [y, z0, ph] of [[6.6, -2.4, 0], [7.4, -1.2, 2]]) {
      const geo = new THREE.PlaneGeometry(9, 2.6, 40, 1), pos = geo.attributes.position, base = pos.array.slice();
      const m = new THREE.Mesh(geo, aMat); m.position.set(0, y, z0);
      add(m, (o, t) => {
        for (let i = 0; i < pos.count; i++) {
          const x = base[i * 3];
          pos.array[i * 3 + 2] = Math.sin(x * 0.7 + t * 0.8 + ph) * 0.9 + Math.sin(x * 1.6 - t * 0.5) * 0.3;
          pos.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(x * 0.9 + t * 0.6 + ph) * 0.25;
        }
        pos.needsUpdate = true;
      });
    }
  },

  // Oasis: a pool among dunes, palms, rocks, a shade cloth and lanterns
  oasis: (b) => {
    b.cyl(M.sand, 4.6, 4.9, 0.8, 10, 0, 0, 0);
    b.ball(M.sand, 2.8, -1.4, 0.6, -3.0, 1, 1.6, 0.75, 0.9); b.ball(M.sand, 2.2, 2.6, 0.4, -3.2, 1, 1.4, 0.7, 0.9);
    b.cyl(M.water, 2.2, 2.2, 0.84, 18, -0.4, 0, 1.0); b.cyl(P.water2, 1.9, 1.9, 0.86, 18, -0.4, 0, 1.0);
    rocks(b, [[-2.4, 0.9, 0.2, 0.55], [-2.6, 0.85, 1.6, 0.42], [1.4, 0.9, 2.4, 0.5], [1.7, 0.85, 0.6, 0.36], [-1.0, 0.9, 3.0, 0.4], [-3.4, 1.0, -1.4, 0.7], [3.3, 1.0, 2.2, 0.6]]);
    palm(b, -2.8, -1.0, 0.62, 0.8); palm(b, -1.8, -2.2, 0.48, 0.8); palm(b, 3.4, -1.0, 0.55, 0.8); palm(b, 0.6, -1.6, 0.4, 0.8);
    bush(b, -3.2, 2.4, 0.4, 0.8); bush(b, 2.6, 3.2, 0.35, 0.8);
    // shade cloth on four posts, a rug and cushions under it
    const sx = 2.4, sz = 0.6;
    for (const [dx, dz] of [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]]) b.cyl(M.wood, 0.06, 0.07, 2.4, 6, sx + dx, 0.8, sz + dz);
    b.box(P.canvas, 2.4, 0.08, 1.9, sx, 3.1, sz, 0, 0.03, 0.08, 0);
    b.box(M.red, 1.8, 0.06, 1.4, sx, 0.82, sz, 0, 0.02); b.box(P.cushion, 0.6, 0.3, 0.5, sx - 0.5, 0.86, sz - 0.3, 0.2, 0.1); b.box(M.yellow, 0.5, 0.28, 0.45, sx + 0.5, 0.86, sz - 0.35, -0.3, 0.1);
    for (const dx of [-1, 1]) { b.rod(M.dark, [sx + dx, 3.1, sz + 0.8], [sx + dx, 2.7, sz + 0.8], 0.02); b.box(M.lamp, 0.2, 0.28, 0.2, sx + dx, 2.42, sz + 0.8, 0, 0.04); }
  },

  // The Scale of Everything: an orrery, the sun burning in the middle and the planets on their arms
  scale: (b, live) => {
    b.cyl(M.dark, 4.4, 4.6, 0.4, 24, 0, 0, 0);
    b.add(P.brass, new THREE.TorusGeometry(4.3, 0.09, 6, 48), 0, 0.42, 0, Math.PI / 2, 0, 0);
    b.cyl(P.brass, 0.9, 1.3, 0.5, 16, 0, 0.4, 0); b.cyl(P.brass, 0.18, 0.24, 2.4, 10, 0, 0.9, 0);
    b.add(P.brass, new THREE.TorusGeometry(1.4, 0.06, 6, 32), 0, 3.3, 0, Math.PI / 2, 0, 0);
    b.ball(P.sun, 1.05, 0, 3.3, 0, 2);
    for (const r of [2.2, 3.0, 3.8]) b.add(P.brass, new THREE.TorusGeometry(r, 0.035, 5, 64), 0, 3.3 + (r - 3) * 0.3, 0, Math.PI / 2, 0, 0);
    const planets = [[1.6, 0.25, M.mirror, 1.4, 3.1], [2.2, 0.38, P.earth, 0.9, 3.1], [3.0, 0.32, P.mars, 0.6, 3.6], [3.8, 0.7, P.jupiter, 0.35, 3.9], [4.3, 0.55, P.saturn, 0.25, 5.2]];
    planets.forEach(([r, size, mat, speed, y], i) => {
      live((p) => {
        p.rod(P.brass, [0, 3.0, 0], [r, 3.0, 0], 0.035);
        p.rod(P.brass, [r, 3.0, 0], [r, y - size, 0], 0.035);
        p.ball(mat, size, r, y, 0, 2);
        if (i === 4) p.add(P.saturn, new THREE.TorusGeometry(size * 1.7, size * 0.18, 4, 32), r, y, 0, 1.25, 0, 0.3, 1, 1, 0.3);
        if (i === 1) p.ball(M.mirror, 0.1, r + 0.6, y + 0.2, 0, 0);
      }, (o, t) => { o.rotation.y = i * 1.3 + t * speed * 0.5; });
    });
  },

  // The Deep: a cave under the sea, coral and weed, an old wreck, fish, and a little yellow submarine
  deep: (b, live, add) => {
    b.cyl(P.seabed, 4.6, 4.8, 0.5, 16, 0, 0, 0);
    // the cave wall around the back
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.05 + i * 0.112), r = 4.2;
      b.ball(i % 2 ? P.cave : M.navy, 1.3 + (i % 3) * 0.25, Math.cos(a) * r, 1.2 + (i % 2) * 0.4, Math.sin(a) * r, 0, 1, 1.6, 1);
      b.ball(P.cave, 1.0 + (i % 2) * 0.3, Math.cos(a) * r * 0.95, 3.6 + (i % 3) * 0.5, Math.sin(a) * r * 0.95, 0, 1, 1.4, 1);
    }
    b.add(new THREE.MeshStandardMaterial({ color: '#2a8fd6', transparent: true, opacity: 0.18, roughness: 0.1, depthWrite: false }),
      new THREE.CylinderGeometry(4.5, 4.5, 6, 20, 1, true), 0, 3.5, 0);
    // corals, weed, a starfish and rocks
    for (const [x, z, mat, s] of [[-2.6, 1.6, P.coral, 1], [-1.6, 2.6, P.coralB, 0.8], [2.4, 2.0, P.coralC, 0.9], [3.0, 0.4, P.coral, 0.7], [1.2, 3.0, P.coralB, 0.6]]) {
      for (let k = 0; k < 5; k++) { const a = k * 1.3; b.rod(mat, [x, 0.5, z], [x + Math.cos(a) * 0.5 * s, 0.5 + (0.9 + (k % 2) * 0.5) * s, z + Math.sin(a) * 0.4 * s], 0.09 * s, 5); b.ball(mat, 0.14 * s, x + Math.cos(a) * 0.5 * s, 0.5 + (0.9 + (k % 2) * 0.5) * s, z + Math.sin(a) * 0.4 * s, 0); }
    }
    for (const [x, z, h] of [[-3.2, -0.4, 2.6], [-2.9, 0.4, 2.0], [3.4, -0.9, 2.8], [2.2, -1.6, 2.2], [-0.8, -2.4, 1.8]]) b.cyl(P.weed, 0.02, 0.22, h, 5, x, 0.5, z);
    for (let k = 0; k < 5; k++) b.box(M.orange, 0.12, 0.06, 0.5, 0.4, 0.52, 3.2, k * 1.257, 0.02);
    rocks(b, [[-0.8, 0.6, 2.8, 0.5], [0.4, 0.6, 2.2, 0.35], [3.6, 0.7, 1.4, 0.5]], P.rockB);
    // the wreck
    b.box(M.wood, 2.6, 0.9, 1.0, 1.8, 0.4, -1.6, 0.5, 0.06, 0, 0.25); b.box(M.wood, 0.14, 2.0, 0.14, 1.4, 0.8, -1.4, 0, 0.02, 0.3, 0.4);
    for (let i = 0; i < 3; i++) b.box(M.dark, 0.5, 0.1, 1.1, 1.0 + i * 0.8, 1.3 - i * 0.2, -1.6, 0.5, 0.02, 0, 0.25);
    // the submarine, bobbing with its lamps on
    live((p) => {
      p.add(M.yellow, new THREE.CapsuleGeometry(0.85, 1.9, 4, 14), 0, 0, 0, 0, 0, Math.PI / 2);
      p.box(M.yellow, 0.9, 0.7, 0.6, -0.2, 0.6, 0, 0, 0.2); p.rod(M.metal, [-0.1, 1.2, 0], [-0.1, 1.7, 0], 0.05); p.box(M.metal, 0.3, 0.1, 0.1, 0.03, 1.68, 0, 0, 0.02);
      p.ball(M.glass, 0.62, 1.55, 0.1, 0, 1);
      for (const x of [-0.6, 0.2]) { p.add(M.metal, new THREE.TorusGeometry(0.24, 0.06, 6, 14), x, 0.05, 0.82); p.add(M.lit, new THREE.CircleGeometry(0.2, 12), x, 0.05, 0.84); }
      p.add(M.orange, new THREE.ConeGeometry(0.5, 0.6, 4), -1.95, 0, 0, 0, 0, Math.PI / 2, 1, 1, 0.3);
      for (const s of [-1, 1]) p.add(glowBeam('#bfefff', 0.1), new THREE.ConeGeometry(0.7, 3.2, 14, 1, true), 3.4, -0.35, s * 0.35, 0, 0, Math.PI / 2 + 0.18);
      p.box(M.lamp, 0.16, 0.16, 0.16, 2.05, -0.2, 0.35, 0, 0.04); p.box(M.lamp, 0.16, 0.16, 0.16, 2.05, -0.2, -0.35, 0, 0.04);
    }, (o, t) => { o.position.y = 3.4 + Math.sin(t * 0.9) * 0.3; o.rotation.z = Math.sin(t * 0.7) * 0.06; o.rotation.y = -0.35 + Math.sin(t * 0.3) * 0.12; }, [-0.4, 3.4, 0.4]);
    // a little school of fish
    live((p) => { for (let k = 0; k < 5; k++) { const a = k * 1.26; p.add(P.fish, new THREE.ConeGeometry(0.16, 0.5, 5), Math.cos(a) * 2.6, 0.4 * Math.sin(k * 2), Math.sin(a) * 2.6, Math.PI / 2, -a, 0, 1, 1, 0.6); } },
      (o, t) => { o.rotation.y = -t * 0.5; }, [0, 5.0, 0]);
    for (let i = 0; i < 5; i++) live((p) => p.ball(M.mirror, 0.09 + (i % 3) * 0.04, 0, 0, 0, 0), (o, t) => { const k = (t * 0.25 + i / 5) % 1; o.position.set(1.0 + Math.sin(k * 9 + i) * 0.15, 4.0 + k * 3.0, 0.4); o.scale.setScalar(1 - k * 0.4); });
  },

  // Free Fall: a stratospheric balloon and capsule high above the clouds, the jumper already falling
  freefall: (b, live) => {
    b.cyl(M.navy, 4.4, 4.6, 0.5, 16, 0, 0, 0);
    for (const [x, z, h] of [[-2.0, -1.8, 2.4], [0.8, -2.8, 3.0], [2.6, -1.2, 2.0]]) { b.add(M.rock, new THREE.ConeGeometry(h * 0.6, h, 6), x, 0.5 + h / 2, z); b.add(M.snow, new THREE.ConeGeometry(h * 0.24, h * 0.4, 6), x, 0.5 + h * 0.8, z); }
    const r = rng(9);
    for (let i = 0; i < 22; i++) { const a = i * 0.83, d = 1.4 + r() * 2.9; b.ball(M.cloud, 0.55 + r() * 0.5, Math.cos(a) * d, 1.0 + r() * 0.6, Math.sin(a) * d, 2, 1.4, 0.62, 1.15); }
    // balloon envelope, thin and tall like the real ones, the capsule hanging under it
    const bx = -2.0, bz = -1.6;
    b.add(P.envelope, lathe([[0.02, 0], [0.5, 0.6], [1.2, 2.0], [1.5, 3.1], [1.35, 3.9], [0.8, 4.4], [0.02, 4.6]], 16), bx, 6.6, bz);
    b.cyl(P.envelope, 0.03, 0.08, 1.2, 6, bx, 5.4, bz);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; b.rod(M.dark, [bx, 5.4, bz], [bx + Math.cos(a) * 0.4, 4.6, bz + Math.sin(a) * 0.4], 0.02); }
    b.ball(M.white, 0.55, bx, 4.2, bz, 1); b.cyl(M.white, 0.58, 0.58, 0.3, 12, bx, 3.6, bz); b.box(M.dark, 0.36, 0.5, 0.08, bx + 0.05, 3.9, bz + 0.52, 0, 0.02);
    // the jumper in a pressure suit, arms out, falling stable
    live((p) => {
      p.box(P.suit, 0.55, 0.85, 0.38, 0, -0.42, 0, 0, 0.15);
      p.ball(P.suit, 0.34, 0, 0.32, 0, 1); p.add(P.visor, new THREE.SphereGeometry(0.25, 12, 8, -0.9, 1.8, 0.9, 1.1), 0, 0.32, 0.12);
      p.box(M.dark, 0.45, 0.5, 0.18, 0, -0.4, -0.25, 0, 0.06);
      for (const s of [-1, 1]) {
        p.box(P.suit, 0.85, 0.2, 0.22, s * 0.7, -0.05, 0, 0, 0.08, 0, s * -0.35);
        p.box(P.suit, 0.22, 0.8, 0.24, s * 0.2, -1.2, -0.05, 0, 0.08, 0.35, s * 0.12);
      }
    }, (o, t) => { o.position.y = 6.0 + Math.sin(t * 1.1) * 0.25; o.rotation.z = Math.sin(t * 0.8) * 0.1; }, [1.3, 6.0, 1.2], (o) => { o.rotation.x = 0.55; o.scale.setScalar(1.7); });
  },

  // Verdance: the mountain, the long stair to the beacon at the top, flags along the way
  verdance: (b, live) => {
    b.cyl(P.grass, 4.6, 4.8, 0.6, 14, 0, 0, 0);
    b.add(M.rock, new THREE.ConeGeometry(3.3, 6.4, 7), -0.4, 3.8, -0.6); b.add(P.rockB, new THREE.ConeGeometry(2.2, 4.4, 6), 1.8, 2.8, -1.4, 0, 0.5, 0);
    b.add(M.snow, new THREE.ConeGeometry(1.2, 2.0, 7), -0.4, 6.0, -0.6); b.add(M.snow, new THREE.ConeGeometry(0.7, 1.1, 6), 1.8, 4.5, -1.4, 0, 0.5, 0);
    // stair winding up the front of the mountain
    for (let i = 0; i < 22; i++) {
      const k = i / 21, a = -0.6 + k * 3.4, rr = 3.0 - k * 2.5;
      b.box(P.paving, 0.6, 0.18, 0.4, -0.4 + Math.cos(a) * rr, 0.6 + k * 5.8, -0.6 + Math.sin(a) * rr + 0.6, -a, 0.03);
    }
    for (let i = 0; i < 4; i++) { const k = 0.2 + i * 0.22, a = -0.6 + k * 3.4, rr = 3.2 - k * 2.5; const x = -0.4 + Math.cos(a) * rr, z = Math.sin(a) * rr; b.rod(M.dark, [x, 0.6 + k * 5.8, z], [x, 1.5 + k * 5.8, z], 0.03); b.box(M.red, 0.4, 0.24, 0.03, x + 0.2, 1.2 + k * 5.8, z, 0, 0.005); }
    // the beacon on the summit
    b.cyl(M.white, 0.22, 0.3, 0.9, 8, -0.4, 6.9, -0.6); b.cyl(M.lamp, 0.2, 0.2, 0.3, 8, -0.4, 7.8, -0.6); b.cyl(M.red, 0.02, 0.28, 0.3, 8, -0.4, 8.1, -0.6);
    live((p) => p.add(glowBeam('#ffe7a8', 0.25), new THREE.ConeGeometry(0.5, 3.6, 12, 1, true), 1.8, 0, 0, 0, 0, Math.PI / 2), (o, t) => { o.rotation.y = t * 1.1; }, [-0.4, 7.95, -0.6]);
    for (const [x, z, s] of [[-3.4, 1.6, 0.42], [-2.4, 2.8, 0.36], [2.8, 2.4, 0.4], [3.6, 0.8, 0.36], [0.6, 3.6, 0.3], [-3.6, -1.0, 0.4], [3.4, -2.0, 0.34]]) pine(b, x, z, s, 0.6);
    for (let i = 0; i < 10; i++) b.ball(i % 2 ? P.flower : M.yellow, 0.12, -3 + i * 0.66, 0.68, 3.0 + Math.sin(i) * 0.6, 0);
  },

  // Virasat Carpets: a hand-knotted rug, half unrolled, tassels at the ends
  virasat: (b) => {
    b.box(M.wood, 9, 0.5, 7.4, 0, 0, 0, 0, 0.1);
    for (let i = 0; i < 6; i++) b.box(P.log, 9, 0.02, 0.05, 0, 0.5, -3.1 + i * 1.24, 0, 0.001);
    const rug = tex(512, 384, (g, w, h) => {
      g.fillStyle = '#9c2430'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1f2550'; g.fillRect(14, 14, w - 28, h - 28);
      g.fillStyle = '#b8323b'; g.fillRect(40, 40, w - 80, h - 80);
      // border of small diamonds
      g.fillStyle = '#f0d9a8';
      for (let x = 24; x < w - 10; x += 26) for (const y of [27, h - 27]) { g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); g.fill(); }
      for (let y = 50; y < h - 30; y += 26) for (const x of [27, w - 27]) { g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); g.fill(); }
      // stepped medallions
      const med = (cx, cy, s) => {
        for (const [c, k] of [['#1f2550', 1], ['#e7a33c', 0.78], ['#f0d9a8', 0.56], ['#2c7f7a', 0.36], ['#9c2430', 0.18]]) {
          g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - s * k); g.lineTo(cx + s * k * 1.2, cy); g.lineTo(cx, cy + s * k); g.lineTo(cx - s * k * 1.2, cy); g.fill();
        }
      };
      med(w / 2, h / 2, 110); med(110, h / 2, 50); med(w - 110, h / 2, 50);
      g.strokeStyle = '#f0d9a8'; g.lineWidth = 4;
      for (let x = 60; x < w - 50; x += 30) { g.beginPath(); g.moveTo(x, 58); g.lineTo(x + 15, 70); g.lineTo(x + 30, 58); g.stroke(); g.beginPath(); g.moveTo(x, h - 58); g.lineTo(x + 15, h - 70); g.lineTo(x + 30, h - 58); g.stroke(); }
    });
    rug.anisotropy = 8;
    const rugMat = mapped(rug, { roughness: 0.95 });
    b.add(rugMat, new THREE.BoxGeometry(5.8, 0.1, 4.6), -0.9, 0.56, 0.6);
    // the rolled end
    const rollMat = mapped(rug.clone(), { roughness: 0.95 }); rollMat.map.repeat.set(1, 3); rollMat.map.wrapT = THREE.RepeatWrapping;
    b.add(rollMat, new THREE.CylinderGeometry(0.95, 0.95, 4.8, 20), 2.95, 1.45, 0.6, Math.PI / 2, 0, 0);
    for (const s of [-1, 1]) for (const r of [0.3, 0.55, 0.8]) b.add(M.red, new THREE.TorusGeometry(r, 0.05, 4, 20), 2.95, 1.45, 0.6 + s * 2.41);
    // tassels on the free end
    for (let i = 0; i < 14; i++) { const z = -1.5 + i * 0.32; b.box([M.cream, M.yellow, M.red][i % 3], 0.5, 0.08, 0.12, -4.05, 0.56, z, 0, 0.02); b.ball(M.cream, 0.08, -4.3, 0.6, z, 0); }
    for (let i = 0; i < 14; i++) { const z = -1.5 + i * 0.32; b.box([M.cream, M.yellow, M.red][i % 3], 0.12, 0.6, 0.1, 3.0, 0.5, z + 0.0 * i, 0, 0.02); }
    b.cyl(M.yellow, 0.36, 0.55, 0.9, 10, -3.4, 0.5, -2.6); b.ball(P.cushion, 0.5, -3.3, 1.7, -2.6, 0, 1, 0.6, 1);
  },

  // Glass Cockpit: a curved panel with three working displays, levers and switches
  cockpit: (b) => {
    const disp = (draw) => new THREE.MeshBasicMaterial({ map: tex(256, 256, draw), color: '#d8d8d8' });
    const clock = disp((g, w, h) => {
      g.fillStyle = '#0b0d14'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2efe6'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 100, 0, 7); g.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 80, h / 2 + Math.sin(a) * 80); g.lineTo(w / 2 + Math.cos(a) * 96, h / 2 + Math.sin(a) * 96); g.stroke(); }
      g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50, h / 2 - 30); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 - 10, h / 2 - 78); g.stroke();
    });
    const adi = disp((g, w, h) => {
      g.fillStyle = '#3a8fe6'; g.fillRect(0, 0, w, h / 2 + 10); g.fillStyle = '#9a5524'; g.fillRect(0, h / 2 + 10, w, h);
      g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2 + 10); g.lineTo(w, h / 2 + 10); g.stroke();
      for (const y of [-40, 40]) { g.beginPath(); g.moveTo(w / 2 - 40, h / 2 + 10 + y); g.lineTo(w / 2 + 40, h / 2 + 10 + y); g.stroke(); }
      g.fillStyle = '#ffd23c'; g.fillRect(w / 2 - 70, h / 2 + 4, 50, 12); g.fillRect(w / 2 + 20, h / 2 + 4, 50, 12); g.fillRect(w / 2 - 6, h / 2 + 4, 12, 12);
    });
    const radar = disp((g, w, h) => {
      g.fillStyle = '#05080a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#43ff8f'; g.lineWidth = 4;
      for (const r of [40, 80, 115]) { g.beginPath(); g.arc(w / 2, h - 20, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      g.beginPath(); g.moveTo(w / 2, h - 20); g.lineTo(w / 2, 40); g.stroke(); g.fillStyle = '#ff5fd2'; g.fillRect(w / 2 + 30, 90, 10, 10);
    });
    b.box(M.dark, 9.6, 0.5, 6.4, 0, 0, 0, 0, 0.2);
    // panel, slightly curved: three faces
    for (const [x, ry] of [[-3.0, 0.35], [0, 0], [3.0, -0.35]]) b.box(P.stone, 3.2, 4.6, 0.8, x, 0.5, -1.8 + Math.abs(x) * 0.18, ry, 0.15);
    b.box(P.stoneTop, 9.2, 0.6, 1.8, 0, 5.1, -1.6, 0, 0.25);
    for (let i = 0; i < 6; i++) b.box(M.lamp, 0.3, 0.12, 0.1, -2.5 + i, 5.3, -0.72, 0, 0.02);
    const screens = [[-2.95, 0.35, clock], [0, 0, adi], [2.95, -0.35, radar]];
    for (const [x, ry, mat] of screens) {
      const z = -1.38 + Math.abs(x) * 0.18;
      b.box(M.dark, 2.3, 2.2, 0.1, x, 2.5, z, ry, 0.04);
      b.add(mat, new THREE.PlaneGeometry(1.95, 1.85), x + Math.sin(ry) * 0.07, 3.6, z + 0.07, 0, ry, 0);
      for (let k = 0; k < 3; k++) b.box(k === 1 ? M.lamp : M.trim, 0.3, 0.16, 0.1, x - 0.55 + k * 0.55, 1.95, z + 0.05, ry, 0.02);
    }
    // the pedestal in front with three thrust levers
    b.box(P.stone, 3.4, 1.8, 2.6, 0, 0.5, 1.2, 0, 0.2);
    b.box(M.dark, 1.6, 0.08, 1.8, 0, 2.3, 1.1, 0, 0.02);
    for (const x of [-0.5, 0, 0.5]) { b.rod(M.metal, [x, 2.3, 1.3], [x, 3.4, 0.9], 0.07); b.box(M.dark, 0.34, 0.26, 0.4, x, 3.3, 0.85, 0, 0.08); }
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(i % 2 ? M.lamp : M.trim, 0.28, 0.12, 0.28, s * 1.25, 2.3, 0.4 + i * 0.45, 0, 0.03);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.cyl(M.metal, 0.16, 0.2, 0.3, 10, s * 3.5, 0.5, 0.8 + i * 0.7);
  },

  // Lorebrook: an open storybook with a small world growing out of its pages
  lorebrook: (b, live) => {
    b.box(M.wood, 9.2, 0.4, 7, 0, 0, 0, 0, 0.1);
    const lines = tex(256, 256, (g, w, h) => { g.fillStyle = '#f6ecd8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(80,60,40,.35)'; for (let y = 30; y < h - 20; y += 18) g.fillRect(24, y, w - 48 - (y % 54 === 30 ? 60 : 0), 4); });
    const pageMat = mapped(lines, { roughness: 0.95 });
    for (const s of [-1, 1]) {
      b.box(P.cover, 4.3, 0.18, 5.6, s * 2.15, 0.4, 0.2, 0, 0.06, 0, s * 0.12);
      b.box(P.page, 4.0, 0.6, 5.2, s * 2.05, 0.55, 0.2, 0, 0.12, 0, s * 0.12);
      b.add(pageMat, new THREE.PlaneGeometry(3.9, 5.1), s * 2.05, 1.16 + 0.24, 0.2, -Math.PI / 2, s * 0.12, 0);
    }
    b.box(P.cover, 0.5, 0.3, 5.6, 0, 0.3, 0.2, 0, 0.1);
    b.box(M.red, 0.12, 0.02, 2.2, 0.4, 1.2, 2.9, 0, 0.005);
    // the world on the pages: a hill, a cottage, a stream and a castle beyond
    b.ball(P.grass, 2.1, -1.4, 1.2, -0.6, 1, 1.2, 0.45, 1); b.ball(P.grassB, 1.6, 1.8, 1.1, -1.2, 1, 1.2, 0.5, 1);
    b.box(M.sand, 0.7, 0.06, 3.4, 0.6, 1.42, 1.0, 0.5, 0.02);
    b.box(M.water, 0.7, 0.08, 3.8, 1.4, 1.42, 0.4, -0.2, 0.02); b.box(M.white, 0.5, 1.2, 0.2, 1.9, 1.4, -1.6, 0, 0.05);
    const hx = -1.6, hz = 0.4;
    b.box(P.plaster, 1.3, 1.0, 1.1, hx, 1.45, hz, 0.4, 0.05);
    for (const s of [-1, 1]) b.box(P.terracotta, 1.6, 0.12, 0.85, hx + Math.cos(0.4) * 0, 2.65, hz + s * 0.3, 0.4, 0.03, s * 0.65);
    b.box(M.lit, 0.3, 0.3, 0.05, hx + 0.3, 1.8, hz + 0.56, 0.4, 0.01); b.box(M.wood, 0.3, 0.55, 0.05, hx - 0.25, 1.45, hz + 0.6, 0.4, 0.01);
    tree(b, -2.8, -1.0, 0.95, 1.4); tree(b, 2.6, 1.4, 0.7, 1.4, P.grassB); tree(b, -0.4, -2.0, 0.6, 1.9, P.blossom);
    const cx = 1.6, cz = -2.0;
    b.box(M.cream, 1.4, 1.2, 0.8, cx, 1.9, cz, 0, 0.04);
    for (const dx of [-0.75, 0.75]) { b.cyl(M.cream, 0.3, 0.3, 1.9, 8, cx + dx, 1.9, cz); b.cyl(M.blue, 0.02, 0.4, 0.8, 8, cx + dx, 3.8, cz); }
    b.cyl(M.cream, 0.36, 0.36, 2.4, 8, cx, 2.4, cz - 0.3); b.cyl(M.red, 0.02, 0.48, 1.0, 8, cx, 4.8, cz - 0.3);
    for (const [x, z] of [[-0.6, 2.2], [-2.6, 1.8], [2.2, 2.6]]) { b.cyl(M.white, 0.06, 0.08, 0.3, 6, x, 1.35, z); b.add(P.mushroom, new THREE.SphereGeometry(0.2, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), x, 1.65, z); }
    // pages lifting in a breeze
    live((p) => p.box(P.page, 1.6, 0.03, 2.0, 0.8, 0, 0, 0, 0.005), (o, t) => { o.rotation.z = 0.3 + Math.sin(t * 1.4) * 0.18; }, [2.1, 1.42, 1.8]);
  },

  // We Sort Sites: a small studio, awning out front, desk and screen glowing inside
  wss: (b) => {
    b.box(P.paving, 9, 0.4, 7.4, 0, 0, 0, 0, 0.1);
    b.box(M.wood, 7.4, 0.14, 5.6, 0, 0.4, -0.5, 0, 0.03);
    b.box(M.cream, 7.4, 5.0, 0.4, 0, 0.4, -3.1, 0, 0.06);
    b.box(M.cream, 0.4, 5.0, 5.6, -3.5, 0.4, -0.5, 0, 0.06);
    // the glazed front corner, timber frames
    for (const x of [-3.5, -1.0, 1.5, 3.5]) b.box(M.wood, 0.2, 4.6, 0.2, x, 0.4, 2.2, 0, 0.02);
    b.box(M.wood, 7.2, 0.25, 0.25, 0, 4.9, 2.2, 0, 0.03);
    b.box(M.glass, 2.3, 3.3, 0.06, -2.25, 0.6, 2.2, 0, 0.001);
    b.box(M.wood, 0.2, 4.6, 0.2, 3.5, 0.4, -3.0, 0, 0.02);
    b.box(M.trim, 8.0, 0.5, 6.2, 0, 5.15, -0.5, 0, 0.1);
    // the striped awning
    for (let i = 0; i < 10; i++) b.box(i % 2 ? M.white : M.orange, 0.76, 0.12, 1.9, -3.4 + i * 0.76, 4.45, 2.95, 0, 0.01, 0.45);
    for (let i = 0; i < 10; i++) b.box(i % 2 ? M.white : M.orange, 0.76, 0.35, 0.06, -3.4 + i * 0.76, 3.7, 3.75, 0, 0.005);
    // inside: desk, big screen, laptop, chair, lamp, shelves, rug
    b.box(M.red, 3.4, 0.04, 2.2, 0.6, 0.54, -0.6, 0, 0.005);
    b.box(M.wood, 3.0, 0.14, 1.2, 0.8, 1.7, -2.2, 0, 0.03);
    for (const dx of [-1.35, 1.35]) b.box(M.wood, 0.12, 1.2, 1.1, 0.8 + dx, 0.54, -2.2, 0, 0.02);
    b.box(M.dark, 1.7, 1.05, 0.1, 0.9, 2.2, -2.55, 0, 0.04); b.box(P.screenBlue, 1.55, 0.9, 0.04, 0.9, 2.27, -2.48, 0, 0.005);
    b.box(M.metal, 0.12, 0.4, 0.12, 0.9, 1.84, -2.6, 0, 0.02);
    b.box(M.metal, 0.8, 0.05, 0.55, -0.3, 1.84, -2.0, 0, 0.01); b.box(P.screenBlue, 0.76, 0.5, 0.03, -0.3, 1.88, -2.28, 0, 0.005, -0.25);
    b.box(M.orange, 0.8, 0.14, 0.8, 0.9, 1.2, -1.0, 0, 0.06); b.box(M.orange, 0.8, 0.8, 0.14, 0.9, 1.3, -0.62, 0, 0.06); b.cyl(M.dark, 0.06, 0.06, 0.7, 6, 0.9, 0.54, -1.0);
    b.rod(M.dark, [2.0, 1.84, -2.4], [2.2, 2.6, -2.2], 0.03); b.box(M.lamp, 0.3, 0.16, 0.3, 2.1, 2.6, -2.1, 0, 0.04);
    for (let k = 0; k < 3; k++) { b.box(M.wood, 0.5, 0.08, 2.4, -3.05, 1.4 + k * 1.0, -1.2, 0, 0.01); for (let i = 0; i < 6; i++) b.box([M.red, M.navy, M.yellow, M.teal][(i + k) % 4], 0.36, 0.55, 0.16, -3.05, 1.48 + k * 1.0, -2.2 + i * 0.36, 0, 0.01); }
    // plants in pots outside
    for (const [x, z, s] of [[-4.0, 3.0, 0.9], [3.9, 3.0, 0.8], [4.1, 1.0, 0.6]]) { b.cyl(P.terracotta, 0.36 * s, 0.26 * s, 0.6 * s, 8, x, 0.4, z); bush(b, x, z, 0.32 * s, 0.4 + 0.5 * s); }
    for (let i = 0; i < 6; i++) b.ball(i % 2 ? M.leafA : M.leafB, 0.32, -3.4 + i * 0.5, 5.5 - (i % 3) * 0.15, 2.3, 0);
    person(b, 0.9, -0.3, M.navy, Math.PI, 0.55);
  },
};

// Fold every plain material in a batch into two vertex-coloured ones (matte and metal),
// so a whole miniature costs a handful of draw calls instead of twenty.
const MATTE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.03, flatShading: true });
const METAL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.72, flatShading: true });
export function compact(batch) {
  const out = new Map();
  for (const [mat, list] of batch.parts) {
    const plain = mat.isMeshStandardMaterial && !mat.map && !mat.transparent && !mat.vertexColors && mat.side === THREE.FrontSide &&
      (mat.emissiveIntensity === 0 || mat.emissive.getHex() === 0 || mat.emissiveIntensity < 0.3);
    if (!plain) { out.set(mat, list); continue; }
    const target = mat.metalness >= 0.5 ? METAL : MATTE;
    const c = mat.color;
    for (const g of list) {
      const n = g.attributes.position.count, col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    if (!out.has(target)) out.set(target, []);
    out.get(target).push(...list);
  }
  // geometries in the other buckets must not carry a colour attribute they do not share
  batch.parts = out;
  return batch;
}

export const MINI_IDS = ['chennai-live', 'burj', 'aurora', 'oasis', 'scale', 'deep', 'freefall', 'verdance', 'virasat', 'cockpit', 'lorebrook', 'wss'];

// build one miniature: returns the group and the per-frame animations of its moving parts
export function buildMini(id, Batch) {
  const b = new Batch(), moving = [], extra = [];
  const live = (draw, animate, at = [0, 0, 0], setup) => {
    const pb = new Batch(); draw(pb);
    const o = compact(pb).build(); o.position.set(...at); setup?.(o);
    for (const m of o.children) m.castShadow = false;
    extra.push(o); moving.push((t) => animate(o, t));
    return o;
  };
  const add = (o, animate) => { extra.push(o); moving.push((t) => animate(o, t)); };
  builders[id](b, live, add);
  const group = compact(b).build();
  extra.forEach((o) => group.add(o));
  return { group, moving };
}
