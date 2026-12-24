// Life on the airfield: ground crew and visitors walking, a baggage tractor towing carts on its loop,
// birds overhead and the approach light "rabbit" at dusk and night. Everything here is instanced or
// a handful of meshes, so it costs a few draw calls, not one per person.
import * as THREE from 'three';
import { M, Batch, wheel } from './kit.js';
import { ISLAND, RUNWAY_Z } from './airfield.js';

const VESTS = ['#ffc23c', '#ff5a1f', '#2f8f8f', '#3c5fc4', '#ffc23c', '#d63f33', '#f1ecf1', '#ff5a1f', '#2f8f8f', '#ffc23c'];

// walkers: [from, to, ground height]; they pace from one end to the other and back
const WALKS = [
  [[-20, -27], [18, -27], 0], [[16, -26], [-18, -26], 0], // terminal forecourt
  [[-50, -26], [-50, -2], 0], // the zebra crossing
  [[14, 10], [14, 22], 0], // ramp crew by the aircraft
  [[-66, 35], [-48, 35], 0], // past the football pitch
  [[40.7, 10], [40.7, 50], 1.5], [[28, 22.5], [86, 22.5], 1.5], // visitors in the workshop
  [[-78, -16], [-64, -6], 0], // hangar to the crossing
  [[62, 2], [76, 2], 0], // outside the engine room
];

function walkers(root) {
  const N = WALKS.length;
  const leg = new THREE.BoxGeometry(0.3, 0.9, 0.34); leg.translate(0, -0.45, 0);
  const arm = new THREE.BoxGeometry(0.22, 0.95, 0.25); arm.translate(0, -0.45, 0);
  const torso = new THREE.BoxGeometry(0.85, 1.05, 0.55); torso.translate(0, 1.375, 0);
  const head = new THREE.IcosahedronGeometry(0.38, 1); head.translate(0, 2.3, 0);
  const cap = new THREE.IcosahedronGeometry(0.39, 1); cap.scale(1, 0.62, 1); cap.translate(0, 2.42, -0.04);
  const vestMat = new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true });
  const parts = {
    legs: new THREE.InstancedMesh(leg, M.dark, N * 2), arms: new THREE.InstancedMesh(arm, M.navy, N * 2),
    torso: new THREE.InstancedMesh(torso, vestMat, N), head: new THREE.InstancedMesh(head, M.skin, N), cap: new THREE.InstancedMesh(cap, M.dark, N),
  };
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) parts.torso.setColorAt(i, c.set(VESTS[i % VESTS.length]).convertSRGBToLinear());
  for (const m of Object.values(parts)) { m.castShadow = true; m.frustumCulled = false; root.add(m); }

  const state = WALKS.map(([a, b, y], i) => ({ a, b, y, k: (i * 0.37) % 1, dir: i % 2 ? -1 : 1, wait: 0, phase: i, x: a[0], z: a[1], h: 0 }));
  const base = new THREE.Matrix4(), part = new THREE.Matrix4(), rot = new THREE.Matrix4(), off = new THREE.Matrix4();
  const put = (mesh, i, ox, oy, swing) => {
    off.makeTranslation(ox, oy, 0); rot.makeRotationX(swing);
    part.copy(base).multiply(off).multiply(rot); mesh.setMatrixAt(i, part);
  };
  const obstacles = state.map(() => ({ x: 0, z: 0, r: 1.3 }));

  function update(dt, player) {
    state.forEach((w, i) => {
      const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
      // stop for a tug that is in the way ahead; after a moment, turn round and walk back instead,
      // so a person and a parked tug never wait on each other for ever
      const dx = (w.b[0] - w.a[0]) * w.dir, dz = (w.b[1] - w.a[1]) * w.dir;
      const blocked = player && Math.hypot(player.x - w.x, player.z - w.z) < 7 && dx * (player.x - w.x) + dz * (player.z - w.z) > 0;
      w.held = blocked && !w.wait ? (w.held || 0) + dt : 0;
      if (w.held > 2.2) { w.dir *= -1; w.held = 0; }
      let moving = false;
      if (w.wait > 0) w.wait = Math.max(0, w.wait - dt);
      else if (!blocked) {
        w.k += (w.dir * 2.1 * dt) / len; moving = true;
        if (w.k > 1 || w.k < 0) { w.k = Math.min(1, Math.max(0, w.k)); w.dir *= -1; w.wait = 1 + ((i * 7) % 3); }
      }
      w.x = w.a[0] + (w.b[0] - w.a[0]) * w.k; w.z = w.a[1] + (w.b[1] - w.a[1]) * w.k;
      const goal = Math.atan2((w.b[0] - w.a[0]) * w.dir, (w.b[1] - w.a[1]) * w.dir);
      w.h += Math.atan2(Math.sin(goal - w.h), Math.cos(goal - w.h)) * Math.min(1, dt * 6);
      if (moving) w.phase += dt * 7.5;
      const s = moving ? Math.sin(w.phase) * 0.55 : 0;
      base.makeRotationY(w.h).setPosition(w.x, w.y + Math.abs(Math.cos(w.phase)) * (moving ? 0.06 : 0), w.z);
      put(parts.legs, i * 2, -0.22, 0.9, s); put(parts.legs, i * 2 + 1, 0.22, 0.9, -s);
      put(parts.arms, i * 2, -0.55, 1.85, -s * 0.8); put(parts.arms, i * 2 + 1, 0.55, 1.85, s * 0.8);
      parts.torso.setMatrixAt(i, base); parts.head.setMatrixAt(i, base); parts.cap.setMatrixAt(i, base);
      obstacles[i].x = w.x; obstacles[i].z = w.z; obstacles[i].r = w.y > 0 ? 0 : 1.3;
    });
    for (const m of Object.values(parts)) m.instanceMatrix.needsUpdate = true;
  }
  return { update, obstacles };
}

/* ---- the baggage train: a tractor and two carts on a loop beside the taxiway ---- */
function loop() {
  // a stadium: two straights joined by half circles
  const x0 = -40, x1 = 12, zA = 45, zB = 37, r = (zA - zB) / 2, cz = (zA + zB) / 2;
  const straight = x1 - x0, arc = Math.PI * r, total = 2 * straight + 2 * arc;
  return {
    total,
    at(s) {
      s = ((s % total) + total) % total;
      if (s < straight) return [x0 + s, zA, 0];
      s -= straight;
      if (s < arc) { const a = s / r; return [x1 + Math.sin(a) * r, cz + Math.cos(a) * r, a]; }
      s -= arc;
      if (s < straight) return [x1 - s, zB, Math.PI];
      s -= straight;
      const a = s / r; return [x0 - Math.sin(a) * r, cz - Math.cos(a) * r, Math.PI + a];
    },
  };
}

function baggageTrain(root) {
  const tractor = new Batch();
  tractor.box(M.dark, 4.6, 0.6, 2.6, 0, 0.45, 0, 0, 0.15);
  tractor.box(M.yellow, 2.2, 1.2, 2.5, 1.0, 1.0, 0, 0, 0.3);
  tractor.box(M.yellow, 1.6, 0.5, 2.5, -1.3, 1.0, 0, 0, 0.15);
  tractor.box(M.navy, 0.9, 1.0, 1.0, -1.1, 1.5, 0, 0, 0.15);
  for (const z of [-1.05, 1.05]) tractor.box(M.dark, 0.12, 2.1, 0.12, -0.3, 1.5, z);
  tractor.box(M.yellow, 2.2, 0.16, 2.6, -0.9, 3.55, 0, 0, 0.05);
  tractor.box(M.whiteLamp, 0.1, 0.25, 0.45, 2.15, 1.5, 0.75); tractor.box(M.whiteLamp, 0.1, 0.25, 0.45, 2.15, 1.5, -0.75);
  tractor.ball(M.skin, 0.3, -1.0, 2.9, 0, 1); tractor.box(M.orange, 0.6, 0.8, 0.8, -1.0, 2.0, 0, 0, 0.15);
  for (const x of [-1.5, 1.4]) for (const z of [-1.2, 1.2]) wheel(tractor, x, 0.5, z, 0.5, 0.35);
  const cases = [M.red, M.blue, M.teal, M.navy, M.orange, M.yellow];
  const cart = (seed) => {
    const b = new Batch();
    b.box(M.metal, 4.2, 0.3, 2.6, 0, 0.75, 0);
    for (const px of [-2, 2]) for (const pz of [-1.2, 1.2]) b.box(M.metal, 0.14, 1.9, 0.14, px, 1.0, pz);
    b.box(M.metal, 4.3, 0.1, 2.7, 0, 2.9, 0, 0, 0.02);
    for (let k = 0; k < 5; k++) b.box(cases[(seed + k * 3) % 6], 1.0 + (k % 2) * 0.3, 0.7 + (k % 3) * 0.2, 1.0, -1.4 + (k % 3) * 1.4, 1.05 + Math.floor(k / 3) * 0.95, k % 2 ? 0.5 : -0.5);
    for (const px of [-1.4, 1.4]) for (const pz of [-1.25, 1.25]) wheel(b, px, 0.45, pz, 0.42, 0.3);
    b.box(M.dark, 1.2, 0.14, 0.2, 2.7, 0.7, 0);
    return b.build();
  };
  const units = [tractor.build(), cart(0), cart(2)];
  const gaps = [0, 5.2, 10.2];
  units.forEach((u) => { u.userData.live = true; root.add(u); });
  const path = loop();
  let s = 0, speed = 0;
  const obstacles = units.map(() => ({ x: 0, z: 0, r: 3.2 }));
  function update(dt, player) {
    const [hx, hz, hh] = path.at(s);
    const ahead = player && Math.hypot(player.x - (hx + Math.cos(hh) * 6), player.z - (hz - Math.sin(hh) * 6)) < 7;
    speed += ((ahead ? 0 : 7) - speed) * Math.min(1, dt * (ahead ? 6 : 1.2));
    s += speed * dt;
    units.forEach((u, i) => {
      const [x, z, h] = path.at(s - gaps[i]);
      u.position.set(x, 0, z); u.rotation.y = h;
      obstacles[i].x = x; obstacles[i].z = z;
    });
  }
  return { update, obstacles };
}

/* ---- birds: a loose V that circles high over the field ---- */
function birds(root) {
  const N = 7;
  const wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.35, 0, 0, 0.35, 1.7, 0.05, 0.05], 3));
  wing.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ color: '#3a2240', side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(wing, mat, N * 2);
  mesh.frustumCulled = false;
  root.add(mesh);
  const m = new THREE.Matrix4(), r = new THREE.Matrix4(), flip = new THREE.Matrix4().makeScale(-1, 1, 1), size = new THREE.Matrix4().makeScale(1.4, 1.4, 1.4);
  const slots = Array.from({ length: N }, (_, i) => [((i + 1) >> 1) * 3.2, (i % 2 ? 1 : -1) * ((i + 1) >> 1) * 3.4, i * 1.3]);
  function update(t) {
    const a = t * 0.07, cx = 20 + Math.cos(a) * 120, cz = -10 + Math.sin(a) * 75, y = 62 + Math.sin(t * 0.3) * 4;
    const heading = Math.atan2(-Math.sin(a) * 120, Math.cos(a) * 75);
    slots.forEach(([back, side, ph], i) => {
      const flap = Math.sin(t * 7 + ph) * 0.55;
      const bx = cx - Math.sin(heading) * back + Math.cos(heading) * side, bz = cz - Math.cos(heading) * back - Math.sin(heading) * side;
      for (const s of [0, 1]) {
        m.makeRotationY(heading).setPosition(bx, y + Math.sin(t * 2 + ph) * 0.4, bz);
        r.makeRotationZ(flap);
        if (s) m.multiply(flip);
        m.multiply(r).multiply(size);
        mesh.setMatrixAt(i * 2 + s, m);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { update };
}

/* ---- the rabbit: a flash that runs along the approach lights toward the runway ---- */
function rabbit(root) {
  const mat = M.whiteLamp.clone(); mat.emissiveIntensity = 0;
  const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), mat);
  bulb.visible = false; root.add(bulb);
  function update(t, glow) {
    const on = glow > 0.6;
    bulb.visible = on;
    if (!on) return;
    const k = (t * 2) % 1, i = 12 - Math.floor(k * 12);
    bulb.position.set(ISLAND.x0 - i * 11, 0.6, RUNWAY_Z);
    mat.emissiveIntensity = 6 * glow * (1 - ((k * 12) % 1) * 0.6);
  }
  return { update };
}

export function addLife(root) {
  const people = walkers(root), train = baggageTrain(root), flock = birds(root), strobe = rabbit(root);
  const obstacles = [...people.obstacles, ...train.obstacles];
  return {
    obstacles,
    update(t, dt, player, glow) {
      people.update(dt, player); train.update(dt, player); flock.update(t); strobe.update(t, glow);
    },
  };
}
