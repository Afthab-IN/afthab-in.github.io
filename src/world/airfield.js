// The airfield: one floating tile, six stands and a runway. Each stand is a chapter.
import * as THREE from 'three';
import { M, Batch, rng, pine, palm, bush, person, wheel, glazing, canvasTexture, sign } from './kit.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildAircraft } from './aircraft.ts';
import { MINI_IDS, buildMini, plinth, PLINTH_TOP, compact } from './minis.js';
import { createTug } from './tug.js';

export const ISLAND = { x0: -128, x1: 128, z0: -78, z1: 92 };
export const RUNWAY_Z = 72;

export const STANDS = {
  hangar: { x: -84, z: -36, n: '1', door: [-84, -8] },
  gate: { x: -8, z: -48, n: '2', door: [-20, -22] },
  tower: { x: 52, z: -46, n: '3', door: [52, -22] },
  ops: { x: 94, z: -14, n: '4', door: [76, 2] },
  workshop: { x: 56, z: 30, n: '5', door: [20, 34] },
  elsewhere: { x: -76, z: 28, n: '6', door: [-48, 32] },
};

/* ---------- ground ---------- */

function groundTexture() {
  const W = ISLAND.x1 - ISLAND.x0, D = ISLAND.z1 - ISLAND.z0, S = 12;
  return canvasTexture(W * S, D * S, (g, cw, ch) => {
    const X = (x) => (x - ISLAND.x0) * S, Z = (z) => (z - ISLAND.z0) * S;
    g.fillStyle = '#80607a'; g.fillRect(0, 0, cw, ch);
    // speckle drawn once on a small tile and repeated, the same density as scattering it over the whole slab
    const rand = rng(11), tile = document.createElement('canvas');
    tile.width = tile.height = 384;
    const tg = tile.getContext('2d');
    for (let i = 0; i < Math.round(26000 * (384 * 384) / (cw * ch)); i++) {
      tg.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(30,0,30,.05)';
      const s = 2 + rand() * 7; tg.fillRect(rand() * 384, rand() * 384, s, s);
    }
    g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, cw, ch);
    g.strokeStyle = 'rgba(40,10,40,.22)'; g.lineWidth = 2;
    for (let x = ISLAND.x0; x < ISLAND.x1; x += 16) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), ch); g.stroke(); }
    for (let z = ISLAND.z0; z < ISLAND.z1; z += 16) { g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(cw, Z(z)); g.stroke(); }

    const line = (pts, color, width, dash = []) => {
      g.strokeStyle = color; g.lineWidth = width * S; g.setLineDash(dash.map((d) => d * S)); g.lineJoin = 'round';
      g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); g.setLineDash([]);
    };
    const yellow = '#ffc23c', white = 'rgba(248,236,244,.88)';
    // taxiways from the apron to every stand
    line([[-116, 48], [112, 48]], yellow, 0.7);
    line([[-84, -14], [-84, 6], [-50, 12], [-8, 12], [40, 6], [52, -28]], yellow, 0.6);
    line([[-8, -36], [-8, 48]], yellow, 0.6);
    line([[94, 4], [66, 6], [40, 6]], yellow, 0.6);
    line([[-76, 14], [-50, 12]], yellow, 0.6);
    line([[-122, 56], [122, 56]], white, 0.5);
    // stand boxes and numbers
    for (const s of Object.values(STANDS)) {
      const [dx, dz] = s.door;
      g.strokeStyle = yellow; g.lineWidth = 0.55 * S;
      g.beginPath(); g.arc(X(dx), Z(dz), 4.2 * S, 0, 7); g.stroke();
      g.fillStyle = yellow; g.font = `700 ${4.6 * S}px Satoshi, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(s.n, X(dx), Z(dz) + 4);
    }
    line([[-42, -32], [-42, 30], [28, 30], [28, -32]], white, 0.5);
    // crossing
    g.fillStyle = white;
    for (let i = 0; i < 9; i++) g.fillRect(X(-56), Z(-24 + i * 3.4), 11 * S, 1.7 * S);
    // runway
    g.fillStyle = '#4a3450'; g.fillRect(0, Z(62), cw, 22 * S);
    line([[-92, RUNWAY_Z], [92, RUNWAY_Z]], white, 0.8, [7, 6]);
    line([[-126, 63.4], [126, 63.4]], white, 0.5); line([[-126, 82.6], [126, 82.6]], white, 0.5);
    g.fillStyle = white;
    for (const x of [-122, 110]) for (let i = 0; i < 6; i++) g.fillRect(X(x), Z(65 + i * 2.6), 12 * S, 1.3 * S);
    for (const [x, t, rot] of [[-101, '09', Math.PI / 2], [101, '27', -Math.PI / 2]]) {
      g.save(); g.translate(X(x), Z(RUNWAY_Z)); g.rotate(rot); g.font = `700 ${8 * S}px Satoshi, system-ui`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore();
    }
  });
}

function island() {
  const group = new THREE.Group();
  const W = ISLAND.x1 - ISLAND.x0, D = ISLAND.z1 - ISLAND.z0, cx = 0, cz = (ISLAND.z0 + ISLAND.z1) / 2;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 0.92, metalness: 0.02 }));
  top.rotation.x = -Math.PI / 2; top.position.set(cx, 0.02, cz); top.receiveShadow = true;
  group.add(top);
  const b = new Batch();
  b.box(M.concrete, W + 0.6, 1.0, D + 0.6, cx, -1.02, cz, 0, 0.3);
  b.box(M.trim, W, 8, D, cx, -9, cz, 0, 1.2);
  b.box(M.dark, W - 14, 5, D - 14, cx, -14, cz, 0, 2);
  b.box(M.trim, W - 44, 4, D - 40, cx, -18, cz, 0, 2);
  // bands of earth in the cut face of the slab
  b.box(M.soil, W + 0.3, 1.6, D + 0.3, cx, -3.6, cz, 0, 0.4);
  b.box(M.sand, W + 0.2, 0.5, D + 0.2, cx, -6.2, cz, 0, 0.2);
  b.box(M.soil, W - 13.7, 1.0, D - 13.7, cx, -12.2, cz, 0, 0.4);
  // grass verges behind the buildings
  const rand = rng(5);
  const verge = (x, z, w, d, trees) => {
    b.box(M.cream, w + 0.8, 0.45, d + 0.8, x, 0, z, 0, 0.1);
    b.box(M.leafB, w, 0.6, d, x, 0, z, 0, 0.15);
    for (let i = 0; i < trees; i++) {
      const px = x + (rand() - 0.5) * (w - 4), pz = z + (rand() - 0.5) * (d - 4);
      if (rand() > 0.28) pine(b, px, pz, 0.85 + rand() * 0.75, 0.55, rand() > 0.5 ? M.leafA : M.leafC);
      else bush(b, px, pz, 0.8 + rand() * 0.5, 0.55);
    }
    for (let i = 0; i < trees / 3; i++) b.ball(M.rock, 0.8 + rand() * 0.9, x + (rand() - 0.5) * (w - 3), 0.7, z + (rand() - 0.5) * (d - 3), 0, 1.2, 0.7, 1);
    for (let i = 0; i < trees; i++) b.ball([M.yellow, M.red, M.cream][i % 3], 0.22, x + (rand() - 0.5) * (w - 2), 0.72, z + (rand() - 0.5) * (d - 2), 0);
  };
  verge(-40, -71, 80, 10, 22); verge(30, -71, 34, 10, 9); verge(104, -60, 40, 30, 20);
  verge(-118, -5, 14, 76, 22); verge(120, 30, 10, 36, 9); verge(-112, -68, 24, 14, 8);
  // fence along the back and sides
  for (let x = ISLAND.x0 + 2; x < ISLAND.x1 - 1; x += 4) b.box(M.cream, 0.25, 2, 0.25, x, 0, ISLAND.z0 + 1.2);
  for (const y of [1.1, 1.8]) b.box(M.cream, W - 4, 0.18, 0.12, 0, y, ISLAND.z0 + 1.2);
  group.add(b.build());

  // edge and runway lights
  const l = new Batch();
  const bulb = new THREE.IcosahedronGeometry(0.42, 0);
  for (let x = ISLAND.x0 + 3; x <= ISLAND.x1 - 3; x += 8) {
    for (const z of [61.4, 84.6]) { l.cyl(M.dark, 0.5, 0.6, 0.4, 6, x, 0, z); l.add(M.lamp, bulb, x, 0.65, z); }
    l.cyl(M.dark, 0.5, 0.6, 0.4, 6, x, 0, ISLAND.z1 - 1.2); l.add(M.lamp, bulb, x, 0.65, ISLAND.z1 - 1.2);
  }
  for (let z = ISLAND.z0 + 5; z < 60; z += 9) for (const x of [ISLAND.x0 + 1.4, ISLAND.x1 - 1.4]) { l.cyl(M.dark, 0.5, 0.6, 0.4, 6, x, 0, z); l.add(M.lamp, bulb, x, 0.65, z); }
  for (let x = -112; x <= 112; x += 8) l.add(M.whiteLamp, bulb, x, 0.25, RUNWAY_Z, 0, 0, 0, 0.55, 0.55, 0.55);
  for (let i = 0; i < 9; i++) { l.add(M.greenLamp, bulb, -126, 0.4, 64.5 + i * 1.9); l.add(M.redLamp, bulb, 126, 0.4, 64.5 + i * 1.9); }
  // approach lights stepping out into the sky before the threshold
  for (let i = 1; i <= 12; i++) {
    const x = ISLAND.x0 - i * 11;
    l.box(M.metal, 0.5, 0.5, i % 4 === 0 ? 20 : 8, x, -0.6, RUNWAY_Z);
    l.cyl(M.metal, 0.18, 0.18, 14, 5, x, -14.6, RUNWAY_Z);
    for (let k = -(i % 4 === 0 ? 4 : 1); k <= (i % 4 === 0 ? 4 : 1); k++) l.add(M.whiteLamp, bulb, x, 0.3, RUNWAY_Z + k * 2.3);
  }
  // PAPI
  for (let i = 0; i < 4; i++) l.box(i < 2 ? M.redLamp : M.whiteLamp, 1.4, 0.8, 1.4, -96, 0, 58.5 - i * 2.4);
  group.add(l.build());
  return group;
}

/* ---------- vehicles ---------- */

function cartTrain(x, z, ry) {
  const b = new Batch(), rand = rng(21), cases = [M.red, M.blue, M.teal, M.yellow, M.navy, M.orange];
  for (let i = 0; i < 3; i++) {
    const o = -i * 5.4;
    b.box(M.metal, 4.4, 0.35, 3, o, 0.9, 0);
    for (const px of [-2.1, 2.1]) for (const pz of [-1.4, 1.4]) b.box(M.metal, 0.16, 2.0, 0.16, o + px, 1.2, pz);
    for (let k = 0; k < 6; k++) b.box(cases[(rand() * 6) | 0], 1.1 + rand() * 0.5, 0.7 + rand() * 0.6, 1.2, o - 1.3 + (k % 3) * 1.35, 1.25 + Math.floor(k / 3) * 0.85, k % 2 ? 0.55 : -0.55, rand() * 0.2);
    for (const px of [-1.5, 1.5]) for (const pz of [-1.5, 1.5]) wheel(b, o + px, 0.55, pz, 0.5, 0.35);
    b.box(M.dark, 1.2, 0.15, 0.2, o + 2.8, 0.85, 0);
  }
  return b.build(x, 0, z, ry);
}

function fuelTruck(x, z, ry) {
  const b = new Batch();
  b.box(M.dark, 11, 0.6, 3.4, 0, 0.8, 0);
  b.box(M.white, 3, 2.8, 3.4, 4, 1.3, 0, 0, 0.5); b.box(M.glass, 0.3, 1.2, 2.9, 5.45, 2.6, 0);
  b.add(M.metal, new THREE.CylinderGeometry(1.75, 1.75, 7, 14), -1.6, 3.05, 0, 0, 0, Math.PI / 2);
  for (const px of [-4, -1.6, 0.8]) b.add(M.orange, new THREE.CylinderGeometry(1.8, 1.8, 0.4, 14), px, 3.05, 0, 0, 0, Math.PI / 2);
  for (const px of [-4, -1.8, 3.8]) for (const pz of [-1.7, 1.7]) wheel(b, px, 0.85, pz, 0.85, 0.6);
  return b.build(x, 0, z, ry);
}

function stairs(x, z, ry) {
  const b = new Batch();
  b.box(M.yellow, 7, 0.9, 3, 0, 0.6, 0);
  for (let i = 0; i < 9; i++) b.box(M.metal, 0.9, 0.3, 2.6, -3.2 + i * 0.8, 1.6 + i * 0.5, 0);
  for (const z2 of [-1.35, 1.35]) { b.rod(M.yellow, [-3.4, 1.6, z2], [3.4, 5.7, z2], 0.16); b.rod(M.metal, [-3.4, 3.0, z2], [3.4, 7.1, z2], 0.1); }
  for (const px of [-2.4, 2.4]) for (const pz of [-1.6, 1.6]) wheel(b, px, 0.65, pz, 0.65, 0.4);
  return b.build(x, 0, z, ry);
}

/* ---------- aircraft ---------- */

// every airliner on the field shares one model: built and painted once, then cloned
const planes = new Map();
export function airliner(scale = 10, gear = true) {
  if (!planes.has(gear)) {
    const model = buildAircraft({ gearDown: gear });
    // livery: an orange fin and wingtips
    const orange = new THREE.Color('#ff5a1f');
    model.group.traverse((o) => {
      const c = o.geometry?.getAttribute?.('color'), p = o.geometry?.getAttribute?.('position');
      if (!c || !p) return;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if ((x < -1.22 && y > 0.3 && Math.abs(z) < 0.09) || (Math.abs(z) > 1.5 && c.getX(i) > 0.3)) c.setXYZ(i, orange.r, orange.g, orange.b);
      }
    });
    model.group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    planes.set(gear, model.group);
  }
  const group = planes.get(gear).clone();
  group.scale.setScalar(scale);
  const holder = new THREE.Group();
  group.position.y = 0.294 * scale;
  holder.add(group);
  return holder;
}

/* ---------- stands ---------- */

function hangar() {
  const g = new THREE.Group(), b = new Batch();
  const R = 21, L = 30;
  // barrel roof in ribbed segments, open to the front
  for (let i = 0; i < 16; i++) {
    const a = (i + 0.5) / 16 * Math.PI, w = (Math.PI * R) / 16 + 0.25;
    const x = Math.cos(a) * R, y = Math.sin(a) * R * 0.72;
    const rz = Math.atan2(Math.cos(a) * 0.72, -Math.sin(a));
    b.add(i % 2 ? M.cream : M.wall, new THREE.BoxGeometry(w, 0.7, L), x, y, -6, 0, 0, rz);
    b.add(M.trim, new THREE.BoxGeometry(w, 1.2, 1.1), x, y, -6 + L / 2, 0, 0, rz);
    b.add(M.trim, new THREE.BoxGeometry(w, 1.2, 1.1), x, y, -6 - L / 2, 0, 0, rz);
  }
  // back wall
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, R, R * 0.72, 0, Math.PI, false, 0);
  b.add(M.roof, new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelEnabled: false, curveSegments: 16 }), 0, 0, -6 - L / 2);
  glazing(b, 0, 7, -5.4 - L / 2, 20, 5.5, 8, 2, 0, 9);
  // trusses
  for (const z of [-16, -8, 0]) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI, a2 = ((i + 1) / 8) * Math.PI;
    const p = (t, r) => [Math.cos(t) * r, Math.sin(t) * r * 0.72, z];
    b.rod(M.metal, p(a, R - 0.8), p(a2, R - 0.8), 0.18); b.rod(M.metal, p(a, R - 2.6), p(a2, R - 2.6), 0.14);
    b.rod(M.metal, p(a, R - 0.8), p(a2, R - 2.6), 0.1);
  }
  b.box(M.deck, 40, 0.25, 30, 0, 0, -6);
  // drafting table with a blueprint
  b.box(M.wood, 8, 0.35, 4.6, -11, 2.3, 4, 0.25, 0, -0.18);
  for (const x of [-14, -8]) b.box(M.dark, 0.3, 2.3, 0.3, x, 0, 4);
  // engine on a stand
  b.add(M.metal, new THREE.CylinderGeometry(2.4, 2.1, 5.2, 16, 1, true), 11.5, 3.6, 3, Math.PI / 2, 0, 0);
  b.add(M.dark, new THREE.CylinderGeometry(2.1, 2.1, 0.5, 16), 11.5, 3.6, 4.6, Math.PI / 2, 0, 0);
  for (let i = 0; i < 12; i++) b.add(M.mirror, new THREE.BoxGeometry(0.32, 1.9, 0.1), 11.5 + Math.cos(i * 0.524) * 1.0, 3.6 + Math.sin(i * 0.524) * 1.0, 5.0, 0, 0.35, i * 0.524 - Math.PI / 2);
  b.add(M.orange, new THREE.ConeGeometry(0.6, 1.3, 12), 11.5, 3.6, 5.5, Math.PI / 2, 0, 0);
  b.add(M.trim, new THREE.TorusGeometry(2.4, 0.3, 8, 24), 11.5, 3.6, 5.6);
  for (const x of [9.6, 13.4]) b.box(M.yellow, 0.5, 1.6, 4.4, x, 0, 3);
  // tool chests and a trophy
  b.box(M.red, 3.4, 2.6, 1.8, -16, 0, -12); b.box(M.blue, 3.4, 2.0, 1.8, -12, 0, -13);
  for (let i = 0; i < 4; i++) b.box(M.metal, 2.8, 0.12, 0.1, -16, 0.5 + i * 0.55, -11.05);
  b.cyl(M.yellow, 0.7, 0.3, 1.1, 10, -12, 2.9, -13); b.cyl(M.yellow, 0.18, 0.5, 0.9, 8, -12, 2.0, -13);
  person(b, -9, 8, M.navy, 2.6); person(b, 14, 8, M.yellow, -2.4);
  // pendant lamps hung from the trusses
  for (const x of [-10, 0, 10]) for (const z of [-12, 0]) { b.rod(M.dark, [x, 14.4, z], [x, 11.6, z], 0.05); b.cyl(M.dark, 0.25, 1.1, 0.7, 10, x, 10.9, z); b.cyl(M.lamp, 0.85, 0.85, 0.08, 10, x, 10.86, z); }
  // pegboard of tools on the back wall
  b.box(M.dark, 9, 4, 0.3, -12, 1.6, -20.4, 0, 0.05);
  for (let i = 0; i < 8; i++) { b.box(M.metal, 0.22, 1.2 + (i % 3) * 0.4, 0.14, -15.5 + i, 3.2, -20.15, 0, 0.03, 0, (i % 2) * 0.4); b.box(i % 2 ? M.red : M.metal, 0.5, 0.25, 0.16, -15.5 + i, 4.6, -20.12, 0, 0.04); }
  // workbench with a vise and a lamp
  b.box(M.wood, 7, 0.4, 2.4, -1, 2.6, -17, 0, 0.06);
  for (const x of [-4.2, 2.2]) b.box(M.red, 0.3, 2.6, 2.2, x, 0, -17, 0, 0.03);
  b.box(M.metal, 0.8, 0.6, 0.6, 1.4, 3.0, -16.4, 0, 0.05); b.rod(M.dark, [-3, 3.0, -17.6], [-2.6, 4.6, -17.2], 0.06); b.box(M.lamp, 0.6, 0.3, 0.5, -2.5, 4.5, -17.0, 0, 0.06);
  // shelves of parts
  for (let k = 0; k < 4; k++) {
    b.box(M.metal, 6, 0.16, 2, 14, 0.4 + k * 1.6, -17, 0, 0.02);
    for (let i = 0; i < 4; i++) b.box([M.orange, M.cream, M.blue, M.wood][(i + k) % 4], 1.1, 0.9, 1.4, 11.8 + i * 1.45, 0.56 + k * 1.6, -17, 0, 0.08);
  }
  for (const x of [11.1, 16.9]) b.box(M.dark, 0.16, 6.6, 0.16, x, 0, -17.9);
  // a yellow step ladder
  for (const s2 of [-1, 1]) { b.rod(M.yellow, [5, 0, -9 + s2 * 1.3], [5.4, 5.6, -9], 0.12); b.rod(M.yellow, [6.6, 0, -9 + s2 * 1.3], [5.6, 5.6, -9], 0.12); }
  for (let i = 1; i < 5; i++) b.box(M.metal, 0.5, 0.1, 2.2 - i * 0.4, 5.15 + i * 0.05, i * 1.1, -9, 0, 0.02);
  // hazard stripes on the door jambs and lamps over the opening
  for (const x of [-20.6, 20.6]) {
    for (let i = 0; i < 8; i++) b.box(i % 2 ? M.dark : M.yellow, 1.0, 0.75, 0.9, x, i * 0.75, 9.6, 0, 0.01);
    b.box(M.dark, 0.9, 0.5, 0.6, x * 0.9, 9.5, 9.9, 0, 0.05); b.box(M.lamp, 0.7, 0.3, 0.4, x * 0.9, 9.25, 10.1, 0, 0.03);
  }
  // skylights along the crown of the roof
  for (const z of [-17, -11, -5, 1]) b.add(M.lit, new THREE.BoxGeometry(7, 0.3, 3.2), 0, 15.45, z);
  g.add(b.build());

  const blue = sign('WING SECTION  A-A', 7, 3.6, { bg: '#1e4f9e', fg: '#e8f0ff', glow: 0.35, size: 0.2 });
  blue.position.set(-11, 2.85, 4); blue.rotation.set(-Math.PI / 2 - 0.18, 0, -0.25, 'YXZ');
  blue.rotation.set(-Math.PI / 2 + 0.18, 0, 0); g.add(blue);
  const s = sign('HANGAR 1', 12, 2.2); s.position.set(0, 16.6, 9.7); g.add(s);

  const plane = airliner(6.4);
  plane.rotation.y = -Math.PI / 2 - 0.25; plane.position.set(0, 0.25, -9);
  g.add(plane);
  return g;
}

function terminal(updates) {
  const g = new THREE.Group(), b = new Batch();
  const block = (w, h, d, x, y, z, seed) => {
    b.box(M.trim, w + 1.4, 1.0, d + 1.4, x, y, z, 0, 0.2);
    b.box(M.wall, w, h, d, x, y + 1, z);
    glazing(b, x, y + 1.6, z + d / 2 + 0.05, w - 2.4, h - 2.0, Math.round(w / 2.8), 3, 0, seed);
    glazing(b, x + w / 2 + 0.05, y + 1.6, z, d - 2.4, h - 2.0, Math.round(d / 3), 3, Math.PI / 2, seed + 4);
    b.box(M.trim, w + 1.8, 1.3, d + 1.8, x, y + h + 0.4, z, 0, 0.25);
    b.box(M.roof, w - 0.6, 0.3, d - 0.6, x, y + h + 1.62, z);
  };
  block(20, 9, 15, -20, 0, -3, 2);
  block(20, 15, 17, 0, 0, 0, 5);
  block(18, 8, 15, 19, 0, 2, 8);
  // skylights and roof plant
  for (const [x, y, z] of [[-24, 10.9, -4], [-18, 10.9, -4], [-6, 16.9, 0], [-1, 16.9, 1], [4, 16.9, 2], [16, 9.9, 0], [22, 9.9, 4]]) {
    b.box(M.trim, 2.2, 0.55, 2.2, x, y, z); b.box(M.glass, 1.4, 0.15, 1.4, x, y + 0.56, z);
  }
  b.box(M.concrete, 3.4, 2.4, 2.6, 6, 16.9, -5); b.cyl(M.metal, 0.1, 0.1, 5, 6, -8, 16.9, -6);
  // entrance canopy
  b.box(M.mirror, 13, 0.35, 6, 0, 5.4, 11, 0, 0.1, 0.12);
  for (const x of [-6, 6]) b.cyl(M.cream, 0.22, 0.22, 5.2, 8, x, 0, 13.4);
  for (let i = 0; i < 4; i++) b.box(M.cream, 11 - i, 0.25, 4 - i * 0.7, 0, i * 0.25, 11);
  // planters
  for (const x of [-12, 12]) { b.box(M.cream, 7, 0.9, 3.4, x, 0, 12.5); bush(b, x - 1.3, 12.5, 0.95, 0.6); bush(b, x + 1.6, 12.5, 0.75, 0.6); }
  // jet bridge toward the apron
  b.box(M.cream, 4, 3.2, 4, -22, 3.2, 7); b.box(M.cream, 3.4, 3, 15, -22, 3.3, 16, 0, 0.3);
  glazing(b, -20.25, 4.2, 16, 13, 1.4, 8, 1, Math.PI / 2, 12);
  for (let z = 10; z <= 22; z += 2) b.box(M.trim, 3.55, 3.15, 0.18, -22, 3.22, z);
  // the outer sleeve telescopes out toward the apron and back, carrying the cab and its wheels
  const sleeve = new Batch();
  sleeve.box(M.wall, 4.0, 3.5, 9, 0, 3.15, 0, 0, 0.3);
  glazing(sleeve, 2.05, 4.2, 0, 7.6, 1.4, 5, 1, Math.PI / 2, 14);
  sleeve.box(M.trim, 4.4, 3.9, 3, 0, 2.95, 5.6, 0, 0.3);
  sleeve.box(M.dark, 3.6, 0.3, 0.4, 0, 3.4, 7.1);
  sleeve.cyl(M.metal, 0.4, 0.4, 3.3, 8, 0, 0, 3.5); sleeve.box(M.dark, 3, 0.6, 1.2, 0, 0, 3.5);
  wheel(sleeve, -1.2, 0.45, 3.5, 0.45, 0.4); wheel(sleeve, 1.2, 0.45, 3.5, 0.45, 0.4);
  const bridge = sleeve.build(-22, 0, 21);
  bridge.userData.live = true; g.add(bridge);
  updates.push((t) => { const k = 0.5 - 0.5 * Math.cos((t / 26) * Math.PI * 2); bridge.position.z = 19 + k * 5; });
  // lamp posts and benches along the forecourt
  for (const x of [-30, -16, 16, 30]) { b.cyl(M.dark, 0.14, 0.2, 6, 6, x, 0, 17); b.box(M.dark, 1.6, 0.18, 0.4, x + 0.6, 6, 17, 0, 0.04); b.box(M.lamp, 0.7, 0.16, 0.36, x + 1.1, 5.86, 17, 0, 0.03); }
  for (const x of [-23, 23]) { b.box(M.wood, 3.2, 0.22, 1, x, 1.0, 17.4, 0, 0.05); b.box(M.wood, 3.2, 0.9, 0.18, x, 1.2, 17.9, 0, 0.04); for (const d of [-1.3, 1.3]) b.box(M.dark, 0.18, 1, 0.9, x + d, 0, 17.4); }
  // air handling units with fans on the roofs
  for (const [x, y, z] of [[-22, 10.9, 2], [20, 9.9, -3]]) { b.box(M.metal, 4.4, 1.4, 2.4, x, y, z, 0, 0.1); for (const d of [-1.1, 1.1]) b.cyl(M.dark, 0.9, 0.9, 0.12, 12, x + d, y + 1.4, z); }
  g.add(b.build());

  const s = sign('DEPARTURES', 13, 2.6, { bg: '#43223c', fg: '#ff9d6b', glow: 1.3 });
  s.position.set(0, 7.4, 8.85); g.add(s);
  // windsock
  const pole = new Batch(); pole.cyl(M.cream, 0.14, 0.14, 6, 6, 0, 0, 0);
  const sock = new THREE.Group();
  const sb = new Batch();
  for (let i = 0; i < 4; i++) sb.add(i % 2 ? M.white : M.orange, new THREE.CylinderGeometry(0.75 - i * 0.13, 0.62 - i * 0.13, 1.1, 10, 1, true), i * 1.1 + 0.6, 0, 0, 0, 0, -Math.PI / 2);
  sock.add(sb.build()); sock.position.set(0, 6, 0);
  sock.userData.live = true;
  const w = pole.build(8, 16.9, 4); w.add(sock); g.add(w);
  updates.push((t) => { sock.rotation.y = 0.4 + Math.sin(t * 0.7) * 0.25; sock.rotation.z = -0.15 + Math.sin(t * 2.3) * 0.06; });
  return g;
}

function tower(updates) {
  const g = new THREE.Group(), b = new Batch();
  b.cyl(M.trim, 10, 10.5, 1.4, 6, 0, 0, 0); b.cyl(M.cream, 8.6, 9.2, 0.8, 6, 0, 1.4, 0);
  b.cyl(M.trim, 4.6, 6.4, 3, 6, 0, 2.2, 0); b.cyl(M.wall, 3.4, 4.4, 6, 6, 0, 5.2, 0);
  for (let i = 0; i < 4; i++) b.cyl(M.trim, 3.9, 3.9, 0.45, 6, 0, 11.2 + i * 1.5, 0);
  b.cyl(M.wall, 3.2, 3.4, 8, 6, 0, 11.2, 0);
  const deck = (y, r) => {
    b.cyl(M.trim, r + 1.2, r, 1, 6, 0, y, 0); b.cyl(M.glass, r + 1.35, r + 0.8, 2.4, 6, 0, y + 1, 0);
    b.cyl(M.lit, r + 1.0, r + 0.5, 1.5, 6, 0, y + 1.4, 0);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.rod(M.cream, [Math.sin(a) * (r + 0.85), y + 1, Math.cos(a) * (r + 0.85)], [Math.sin(a) * (r + 1.4), y + 3.4, Math.cos(a) * (r + 1.4)], 0.18); }
    b.cyl(M.cream, r + 1.9, r + 1.9, 0.5, 6, 0, y + 3.4, 0);
  };
  deck(19.2, 3); b.cyl(M.wall, 3.2, 3.2, 4, 6, 0, 23.1, 0); deck(27, 4.4);
  b.cyl(M.trim, 5.0, 6.3, 3.6, 6, 0, 30.9, 0); b.cyl(M.roof, 4.6, 4.6, 0.3, 6, 0, 34.5, 0);
  b.cyl(M.dark, 1.8, 2.3, 2.2, 6, 0, 34.8, 0); b.cyl(M.metal, 0.12, 0.2, 9, 6, 0, 37, 0);
  b.ball(M.redLamp, 0.45, 0, 46.2, 0, 0);
  pine(b, -12, -6, 1.3, 0); pine(b, 12, -9, 1.6, 0, M.leafC); bush(b, 11, 3, 1.1);
  // the help desk at the foot
  b.box(M.cream, 7, 3.4, 4.5, 13.5, 0, 11); b.box(M.trim, 7.8, 0.6, 5.3, 13.5, 3.4, 11); glazing(b, 13.5, 0.8, 13.3, 5.6, 1.9, 4, 1, 0, 2);
  person(b, 10, 16, M.blue, 3); person(b, 15, 17, M.orange, 3.4); person(b, 17, 15.5, M.teal, 3.2);
  // a strip of lit stair windows up the shaft, and antennas on the roof
  for (let i = 0; i < 7; i++) b.box(M.lit, 0.9, 1.2, 0.2, 0, 6 + i * 1.8, 3.6 - Math.max(0, 5 - i) * 0.12, 0, 0.02);
  for (const [x, z, h] of [[2.6, -1.6, 4.2], [-2.4, -1.8, 3.2]]) { b.cyl(M.metal, 0.07, 0.12, h, 5, x, 34.8, z); b.ball(M.redLamp, 0.3, x, 34.9 + h, z, 0); }
  g.add(b.build());
  const radar = new Batch();
  radar.box(M.cream, 5.4, 1.5, 0.3, 0, 0.4, 0); radar.cyl(M.metal, 0.2, 0.2, 1, 6, 0, -0.4, 0); radar.box(M.orange, 5.6, 0.18, 0.4, 0, 1.9, 0);
  const r = radar.build(-2.8, 35.6, 1.5); r.userData.live = true; g.add(r);
  updates.push((t) => { r.rotation.y = t * 1.6; });
  const s = sign('HELP DESK', 6, 1.2); s.position.set(13.5, 4.9, 13.4); g.add(s);
  return g;
}

// dishes are open caps, so both faces must draw
const DISH = M.white.clone(); DISH.side = THREE.DoubleSide;

function ops(updates) {
  const g = new THREE.Group(), b = new Batch();
  b.box(M.trim, 30, 1, 22, 0, 0, 0); b.box(M.cream, 28, 11, 20, 0, 1, 0);
  b.box(M.trim, 30, 1.2, 22, 0, 12, 0); b.box(M.roof, 27, 0.3, 19, 0, 13.2, 0);
  // open server hall on the front
  b.box(M.dark, 24, 8.6, 0.4, 0, 2, 9.95);
  for (let i = 0; i < 6; i++) {
    const x = -10 + i * 4;
    b.box(M.navy, 2.8, 7.2, 1.4, x, 2.4, 10.3);
    const rand = rng(40 + i);
    for (let k = 0; k < 11; k++) {
      b.box(M.metal, 2.4, 0.1, 0.1, x, 2.9 + k * 0.6, 11.02);
      for (let d = 0; d < 3; d++) if (rand() > 0.35) b.box(rand() > 0.2 ? M.greenLamp : M.lamp, 0.16, 0.16, 0.08, x - 0.9 + d * 0.45, 3.1 + k * 0.6, 11.04);
    }
  }
  for (let x = -12; x <= 12; x += 4) b.box(M.cream, 0.35, 8.8, 0.5, x, 2, 11.2);
  b.box(M.cream, 24.6, 0.45, 0.6, 0, 10.6, 11.2);
  glazing(b, 14.1, 3, 0, 16, 7, 6, 3, Math.PI / 2, 15);
  // dishes, plant, mast
  for (const [x, z, s] of [[-8, -3, 1.4], [-1, -5, 1], [6, -2, 0.8]]) {
    b.cyl(M.metal, 0.3 * s, 0.4 * s, 2.2 * s, 8, x, 13.4, z);
    b.add(DISH, new THREE.SphereGeometry(3 * s, 14, 6, 0, Math.PI * 2, 0, 0.9), x, 13.4 + 4.6 * s, z + 0.8 * s, Math.PI + 0.75, 0, 0);
    b.rod(M.metal, [x, 13.4 + 2.2 * s, z], [x, 13.4 + 4.2 * s, z + 2.4 * s], 0.1);
  }
  for (const x of [-10, -6]) { b.box(M.concrete, 3, 1.6, 3, x, 13.4, 5); b.cyl(M.dark, 1.1, 1.1, 0.2, 12, x, 15, 5); }
  const mx = 9, mz = -5;
  for (let i = 0; i < 7; i++) {
    const y = 13.4 + i * 2.6, w = 2 - i * 0.22, w2 = 2 - (i + 1) * 0.22;
    for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { b.rod(M.orange, [mx + a * w, y, mz + c * w], [mx + a * w2, y + 2.6, mz + c * w2], 0.14); }
    b.rod(M.metal, [mx - w, y, mz + w], [mx + w2, y + 2.6, mz + w2], 0.07); b.rod(M.metal, [mx + w, y, mz + w], [mx - w2, y + 2.6, mz + w2], 0.07);
  }
  b.ball(M.redLamp, 0.45, mx, 32, mz, 0);
  b.box(M.white, 5, 3, 3, -17, 0, 13); b.box(M.glass, 1, 1.4, 2.6, -14.8, 1.5, 13);
  for (const x of [-18.6, -15.4]) for (const z of [11.4, 14.6]) wheel(b, x, 0.7, z, 0.7, 0.4);
  person(b, -6, 15, M.navy, 3.3); person(b, 5, 16, M.teal, 2.8);
  // bundles of cable from the roof plant down the side wall and away under the apron
  for (const [k, mat] of [[0, M.blueLamp], [1, M.navy], [2, M.blueLamp]]) {
    const z = 3 + k * 0.6;
    b.rod(mat, [14.3 + k * 0.05, 13, z], [14.6 + k * 0.05, 1.2, z], 0.16);
    b.rod(mat, [14.6, 1.0, z], [22, 0.3, z + 2], 0.16);
    b.rod(mat, [22, 0.3, z + 2], [28, 0.3, z + 10], 0.16);
  }
  for (const x of [-12, 12]) { b.box(M.dark, 0.8, 0.6, 0.5, x, 9.4, 10.6, 0, 0.05); b.box(M.lamp, 0.6, 0.25, 0.3, x, 9.2, 10.8, 0, 0.03); }
  g.add(b.build());
  const s = sign('ENGINE ROOM', 11, 1.5); s.position.set(0, 12.6, 11.3); g.add(s);
  // roof fans, turning
  for (const x of [-2, 2.6]) {
    const fb = new Batch();
    fb.box(M.metal, 4, 1.2, 4, 0, -1.2, 0, 0, 0.12); fb.cyl(M.dark, 1.5, 1.5, 0.1, 16, 0, 0, 0);
    const fan = new Batch(); for (let i = 0; i < 4; i++) fan.box(M.cream, 2.6, 0.06, 0.5, 0, 0.12, 0, i * Math.PI / 4, 0.02);
    const housing = fb.build(x, 14.6, 5); const blades = fan.build(); housing.add(blades);
    housing.userData.live = true; g.add(housing);
    updates.push((t) => { blades.rotation.y = t * 5 + x; });
  }
  return g;
}

/* ---------- the workshop: one miniature per project ---------- */

export { MINI_IDS };

function workshop(updates, pickables) {
  const g = new THREE.Group(), b = new Batch();
  b.box(M.trim, 66, 1, 50, 0, 0, 0); b.box(M.deck, 64, 0.5, 48, 0, 1, 0);
  for (let z = -22; z <= 22; z += 4) b.box(M.concrete, 63, 0.06, 0.18, 0, 1.5, z, 0, 0.001);
  // string lights over the yard
  for (const x of [-32, 32]) for (const z of [-23, 23]) b.cyl(M.wood, 0.3, 0.4, 13, 6, x, 1, z);
  for (const z of [-23, 23]) for (let i = 0; i <= 32; i++) { const t = i / 32; b.ball(M.lamp, 0.24, -32 + t * 64, 13.6 - Math.sin(t * Math.PI) * 2.4, z, 0); }
  person(b, -28, 19, M.orange, 0.6, 1.5); person(b, 29, -4, M.teal, -1.4, 1.5);
  g.add(b.build());
  MINI_IDS.forEach((id, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = -23 + col * 15.4, z = -15 + row * 15;
    const base = new Batch(); plinth(base);
    const pedestal = compact(base).build(x, 1.5, z); g.add(pedestal);
    const top = 1.5 + PLINTH_TOP;
    const { group: mini, moving } = buildMini(id, Batch);
    mini.position.set(x, top, z); mini.scale.setScalar(0.98); g.add(mini);
    mini.userData.live = pedestal.userData.live = true;
    const state = { id, object: mini, targets: [mini, pedestal], hover: false, lift: 0 };
    pickables.push(state);
    mini.traverse((o) => (o.userData.pick = state));
    pedestal.traverse((o) => (o.userData.pick = state));
    updates.push((t, dt) => {
      for (const m of moving) m(t);
      state.lift += ((state.hover ? 1 : 0) - state.lift) * Math.min(1, dt * 8);
      mini.position.y = top + state.lift * 1.6;
      mini.rotation.y = state.lift * Math.sin(t * 1.3) * 0.5;
      mini.scale.setScalar(0.98 + state.lift * 0.12);
    });
  });
  return g;
}

/* ---------- elsewhere ---------- */

const COUNTRIES = ['INDIA', 'VIETNAM', 'MALAYSIA', 'HONG KONG', 'MACAU', 'KAZAKHSTAN', 'SRI LANKA', 'THAILAND', 'LAOS', 'CAMBODIA', 'SINGAPORE', 'INDONESIA'];

function elsewhere(updates) {
  const g = new THREE.Group(), b = new Batch();
  // chessboard with a game in progress
  b.box(M.trim, 25, 0.8, 25, -12, 0, 0);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) b.box((i + j) % 2 ? M.dark : M.cream, 2.85, 0.35, 2.85, -12 - 9.975 + i * 2.85, 0.75, -9.975 + j * 2.85, 0, 0.02);
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 14);
  const pawn = lathe([[0, 0], [0.95, 0], [1, 0.35], [0.55, 0.7], [0.38, 2], [0.7, 2.2], [0.3, 2.4], [0.62, 3], [0.5, 3.5], [0, 3.7]]);
  const king = lathe([[0, 0], [1.2, 0], [1.25, 0.45], [0.7, 0.9], [0.5, 3.8], [0.95, 4.2], [0.6, 4.5], [0.85, 5.6], [0, 5.9]]);
  const rook = lathe([[0, 0], [1.1, 0], [1.15, 0.4], [0.72, 0.8], [0.62, 2.8], [0.95, 3], [0.95, 4], [0.55, 4], [0.55, 3.6], [0, 3.6]]);
  const sq = (i, j) => [-12 - 9.975 + i * 2.85, 1.1, -9.975 + j * 2.85];
  const place = (geo, mat, i, j) => { const [x, y, z] = sq(i, j); b.add(mat, geo, x, y, z); };
  place(king, M.orange, 4, 6); place(king, M.navy, 3, 1); place(rook, M.orange, 7, 7); place(rook, M.navy, 0, 0);
  [[1, 5], [2, 6], [5, 5], [6, 6]].forEach(([i, j]) => place(pawn, M.orange, i, j));
  [[1, 1], [2, 2], [5, 3], [6, 1]].forEach(([i, j]) => place(pawn, M.navy, i, j));
  b.box(M.dark, 0.35, 1.3, 0.35, sq(4, 6)[0], 7, sq(4, 6)[2]); b.box(M.dark, 1, 0.35, 0.35, sq(4, 6)[0], 7.5, sq(4, 6)[2]);
  // football pitch corner and goal
  b.box(M.leafB, 22, 0.5, 18, 17, 0, -5);
  for (const [w, d, x, z] of [[20, 0.25, 17, -13], [20, 0.25, 17, 3], [0.25, 16, 7, -5], [0.25, 16, 27, -5], [8, 0.25, 17, -8]]) b.box(M.white, w, 0.06, d, x, 0.5, z, 0, 0.001);
  for (const x of [13, 21]) b.cyl(M.white, 0.2, 0.2, 4.4, 8, x, 0.5, -12.6);
  b.add(M.white, new THREE.CylinderGeometry(0.2, 0.2, 8.4, 8), 17, 4.9, -12.6, 0, 0, Math.PI / 2);
  for (let x = 13; x <= 21; x += 1) b.rod(M.cream, [x, 4.9, -12.6], [x, 0.5, -15], 0.03);
  for (let k = 0; k < 5; k++) b.rod(M.cream, [13, 4.9 - k * 1.1, -12.6 - k * 0.6], [21, 4.9 - k * 1.1, -12.6 - k * 0.6], 0.03);
  b.ball(M.white, 1.1, 16, 1.6, -3, 1); b.ball(M.dark, 0.45, 16.1, 2.3, -2.3, 0); b.ball(M.dark, 0.4, 15.3, 1.5, -2.2, 0);
  person(b, 20, -1, M.red, -2, 0.5);
  person(b, -26.4, 3, M.orange, Math.PI / 2); person(b, -12, -14.2, M.navy, 0.2);
  b.box(M.wood, 4.2, 0.3, 1.4, -27.5, 1.2, -6, Math.PI / 2, 0.06); for (const d of [-1.6, 1.6]) b.box(M.dark, 1.2, 1.2, 0.2, -27.5, 0, -6 + d, Math.PI / 2);
  for (const [x, z] of [[-28, 9], [5, -16], [28, 4]]) { b.cyl(M.trunk, 0.3, 0.4, 2.6, 6, x, 0, z); b.ball(M.leafB, 2.2, x, 4.2, z, 0); b.ball(M.leafA, 1.6, x + 1.2, 3.6, z + 0.6, 0); }
  // backpack
  b.box(M.teal, 4.6, 5.6, 3, 14, 0, 13, 0.3, 1.2); b.box(M.navy, 3.6, 2.4, 1, 14.5, 0.6, 14.6, 0.3, 0.5);
  b.add(M.orange, new THREE.CylinderGeometry(1, 1, 5, 12), 14, 6.4, 13, 0, 0.3, Math.PI / 2);
  // 360 camera on a tripod
  const cx = 24, cz = 11;
  for (let i = 0; i < 3; i++) { const a = i * 2.094; b.rod(M.metal, [cx + Math.cos(a) * 2.2, 0, cz + Math.sin(a) * 2.2], [cx, 5, cz], 0.16); }
  b.cyl(M.metal, 0.14, 0.14, 2, 6, cx, 5, cz); b.box(M.dark, 1.2, 2.6, 0.8, cx, 7, cz, 0, 0.3); b.ball(M.glass, 0.5, cx, 9, cz + 0.42, 2);
  // the signpost
  b.cyl(M.wood, 0.45, 0.55, 21, 8, 0, 0, 14); b.ball(M.orange, 0.9, 0, 21.4, 14, 1);
  pine(b, -29, 14, 1.4); pine(b, -30, -13, 1.1, 0, M.leafC); palm(b, -22, 17, 1.2);
  g.add(b.build());
  COUNTRIES.forEach((name, i) => {
    const s = sign(name, 8.6, 1.35, { bg: ['#ff5a1f', '#2a1b30', '#f2e2d2'][i % 3], fg: i % 3 === 2 ? '#2a1b30' : '#fff4ec', glow: 0.45, size: 0.62 });
    s.material.side = THREE.DoubleSide;
    const a = [0.25, -0.35, 0.5, -0.1, 0.35, -0.5][i % 6];
    const side = i % 2 ? 1 : -1;
    s.position.set(side * 4.6 * Math.cos(a), 19.4 - i * 1.45, 14 - side * 4.6 * Math.sin(a));
    s.rotation.y = a; g.add(s);
  });
  return g;
}

/* ---------- clouds ---------- */

function clouds(updates) {
  const g = new THREE.Group(), rand = rng(77);
  const spots = [[-175, 30, -60], [-120, 62, -130], [60, 56, -140], [180, 30, -50], [190, 6, 70], [-190, -10, 60], [-60, -44, 160], [130, -40, 150], [10, 76, -170]];
  spots.forEach(([x, y, z], k) => {
    const b = new Batch();
    for (let i = 0; i < 7; i++) {
      const s = 6 + rand() * 8 - Math.abs(i - 3) * 1.4;
      b.ball(M.cloud, s, (i - 3) * 6.5 + rand() * 4, rand() * 4, rand() * 8 - 4, 1, 1, 0.72, 0.9);
    }
    const c = b.build(x, y, z); c.userData.live = true; c.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
    g.add(c);
    updates.push((t) => { c.position.x = x + Math.sin(t * 0.05 + k) * 9; c.position.y = y + Math.sin(t * 0.3 + k * 2) * 1.6; });
  });
  return g;
}

/* ---------- assembly ---------- */

// everything that never moves becomes one mesh per material, for far fewer draw calls
function bake(root) {
  root.updateMatrixWorld(true);
  const bins = new Map();
  const walk = (o) => {
    if (o.userData.live) return;
    if (o.isMesh && !o.isInstancedMesh && !o.children.length && !Array.isArray(o.material) && o.matrixWorld.determinant() > 0) {
      const key = [o.material.uuid, Object.keys(o.geometry.attributes).sort(), o.castShadow, o.receiveShadow, o.renderOrder].join('|');
      if (!bins.has(key)) bins.set(key, []);
      bins.get(key).push(o);
    }
    o.children.forEach(walk);
  };
  walk(root);
  for (const list of bins.values()) {
    if (list.length < 2) continue;
    const parts = list.map((o) => (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld));
    const geometry = mergeGeometries(parts, false);
    parts.forEach((p) => p.dispose());
    if (!geometry) continue;
    const mesh = new THREE.Mesh(geometry, list[0].material);
    mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow; mesh.renderOrder = list[0].renderOrder;
    root.add(mesh);
    list.forEach((o) => o.removeFromParent());
  }
}

// built in steps with a pause between each, so a slow phone keeps scrolling and painting while it works
export async function buildAirfield(pause = async () => {}) {
  const root = new THREE.Group(), updates = [], pickables = [], colliders = [];
  const isl = island(); root.add(isl, clouds(updates));
  await pause();
  const at = (obj, s) => { obj.position.set(s.x, 0, s.z); root.add(obj); };
  at(hangar(), STANDS.hangar); await pause(); at(terminal(updates), STANDS.gate); at(tower(updates), STANDS.tower);
  at(ops(updates), STANDS.ops); await pause(); at(workshop(updates, pickables), STANDS.workshop); at(elsewhere(updates), STANDS.elsewhere);
  await pause();

  // the apron: the aircraft being turned around
  const hero = airliner(11.5);
  hero.position.set(-12, 0, 2); hero.rotation.y = -Math.PI / 2 + 0.62;
  root.add(hero);
  const apron = new Batch();
  for (const [x, z] of [[-34, 16], [10, -12], [18, 18], [-30, -16], [12, 26]]) { apron.cyl(M.orange, 0.08, 0.6, 1.6, 8, x, 0.1, z); apron.cyl(M.white, 0.3, 0.42, 0.35, 8, x, 0.6, z); apron.box(M.dark, 1.3, 0.14, 1.3, x, 0, z); }
  person(apron, 3, 20, M.yellow, -0.8); person(apron, -23, 12, M.orange, 1.6); person(apron, 6, 2, M.yellow, -1.8);
  // a maintenance corner beside the hangar: tyres, crates, a tool cart
  const yard = new Batch(), tyre = new THREE.TorusGeometry(0.95, 0.42, 8, 16);
  yard.box(M.metal, 7, 0.16, 1.8, 0, 1.6, 0, 0, 0.02); yard.box(M.metal, 7, 0.16, 1.8, 0, 3.6, 0, 0, 0.02);
  for (const x of [-3.4, 3.4]) for (const z of [-0.8, 0.8]) yard.box(M.dark, 0.16, 5.2, 0.16, x, 0, z);
  for (let i = 0; i < 5; i++) { yard.add(M.dark, tyre, -2.6 + i * 1.3, 2.75 + 0.0, 0, 0, Math.PI / 2, 0); if (i < 4) yard.add(M.dark, tyre, -2 + i * 1.3, 0.75 + 0.0, 0, 0, Math.PI / 2, 0); }
  for (const [x, z, n] of [[6, 2.5, 3], [8.4, 0.6, 2], [6.6, -1.8, 4]]) for (let k = 0; k < n; k++) yard.add(M.dark, tyre, x, 0.42 + k * 0.84, z, Math.PI / 2, 0, 0);
  for (const [x, z, sz, ry] of [[-1, 4.6, 2.4, 0.2], [1.6, 5.2, 2.0, -0.3], [0.2, 4.8, 1.6, 0.5]]) {
    const y = ry === 0.5 ? 2.4 : 0;
    yard.box(M.wood, sz, sz, sz, x, y, z, ry, 0.08);
    yard.box(M.trunk, sz + 0.06, 0.2, sz + 0.06, x, y + sz * 0.15, z, ry, 0.02); yard.box(M.trunk, sz + 0.06, 0.2, sz + 0.06, x, y + sz * 0.75, z, ry, 0.02);
  }
  yard.box(M.red, 2.8, 2.0, 1.4, 4.5, 0.5, 6, -0.4, 0.12);
  for (let k = 0; k < 4; k++) yard.box(M.metal, 2.4, 0.06, 0.08, 4.5 + Math.sin(0.4) * 0.72, 0.9 + k * 0.42, 6 + Math.cos(0.4) * 0.72, -0.4, 0.01);
  for (const [dx, dz] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]]) wheel(yard, 4.5 + dx, 0.3, 6 + dz, 0.3, 0.2, -0.4);
  person(yard, 7.6, 4.6, M.orange, -1.2, -0.75); yard.add(M.dark, tyre, 8.6, 1.0, 4.0, 0, 0.4, 0);
  root.add(yard.build(-98, 0, -17, 0.15));
  colliders.push([-93, -14, 9, 6]);

  root.add(apron.build(), cartTrain(22, -4, -0.5), fuelTruck(-35, 3, 0.35), stairs(8, 8, Math.PI + 0.55));
  // a second tug, parked
  const parked = createTug({ paint: M.yellow, number: '02' });
  parked.park(-6, 52, Math.PI + 0.3);
  root.add(parked.root);

  // things the drivable tug bumps into: [x, z, halfWidth, halfDepth]
  colliders.push([-84, -42, 22, 17], [-8, -48, 31, 11], [-30, -30, 3, 14], [52, -46, 11, 11], [65, -35, 4, 3], [94, -14, 16, 12],
    [-88, 28, 14, 13], [-59, 23, 11, 9], [-76, 42, 2, 2], [-52, 39, 2, 2], [-12, 2, 5, 16], [-35, 3, 6, 3], [18, -6, 8, 3], [-6, 52, 3, 3]);
  MINI_IDS.forEach((_, i) => colliders.push([STANDS.workshop.x - 23 + (i % 4) * 15.4, STANDS.workshop.z - 15 + Math.floor(i / 4) * 15, 5, 5]));

  await pause();
  bake(root);

  // a second aircraft working runway 09: it lands, rolls out, turns at the far end, backtracks along the runway,
  // turns again, lines up and takes off. One loop of the airfield's day, about a minute long.
  const flyer = airliner(5.4);
  root.add(flyer);
  flyer.userData.obs = { x: 0, z: 0, r: 0 };
  const R = RUNWAY_Z, ease = (u) => 1 - (1 - u) * (1 - u), sm = (u) => u * u * (3 - 2 * u);
  const clamp01 = (u) => Math.min(1, Math.max(0, u));
  function pose(t) {
    // [x, y, z, heading, nose up, thrust 0..1, scale]
    if (t < 12) { // the approach and flare
      const u = t / 12, x = -420 + 350 * u, flare = clamp01((t - 10) / 2);
      return [x, Math.max(0, (-70 - x) * 0.09) * (1 - flare * 0.4), R, 0, 0.05 + flare * 0.06, 0.35, Math.min(1, t / 1.5)];
    }
    if (t < 20) { // the roll out, easing over to the right for the turn
      const u = (t - 12) / 8;
      return [-70 + 140 * ease(u), 0, R + 4 * sm(u), 0, Math.max(0, 0.11 - u * 0.4), u < 0.35 ? 0.7 : 0.15, 1];
    }
    if (t < 25) { // a tight turn at the far end
      const a = sm((t - 20) / 5) * Math.PI;
      return [70 + 4 * Math.sin(a), 0, R + 4 - 4 * (1 - Math.cos(a)), a, 0, 0.2, 1];
    }
    if (t < 43) { // backtracking along the runway
      const u = (t - 25) / 18;
      return [70 - 170 * sm(u), 0, R - 4 - 4 * sm(u), Math.PI, 0, 0.15, 1];
    }
    if (t < 48) { // turning onto the centreline
      const a = sm((t - 43) / 5) * Math.PI;
      return [-100 - 4 * Math.sin(a), 0, R - 8 + 4 * (1 - Math.cos(a)), Math.PI + a, 0, 0.2, 1];
    }
    if (t < 51) return [-100, 0, R - 4 + 4 * sm((t - 48) / 3), 0, 0, 0.2 + (t - 48) * 0.25, 1]; // lined up, spooling
    const k = t - 51, air = Math.max(0, k - 8); // the take off roll and climb
    return [-100 + 1.6 * k * k, air * air * 2.2, R, 0, Math.min(0.22, air * 0.1), k < 9 ? 1 : 0.6, Math.max(0.001, Math.min(1, (13 - k) / 1.5))];
  }
  updates.push((t) => {
    const [x, y, z, h, up, thrust, sc] = pose((t + 40) % 64);
    flyer.position.set(x, y, z); flyer.rotation.set(0, h, up, 'YXZ'); flyer.scale.setScalar(sc);
    flyer.userData.thrust = thrust;
    Object.assign(flyer.userData.obs, { x, z, r: y < 2 && sc > 0.5 ? 11 : 0 });
  });

  return { root, updates, pickables, colliders, flyer };
}
