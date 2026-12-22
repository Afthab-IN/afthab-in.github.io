// The tug you drive: an aircraft tow tractor with a cab, a driver, wheels that roll and steer,
// a body that leans on its springs, a turning beacon, headlights on the ground, exhaust and tyre marks.
import * as THREE from 'three';
import { M, Batch, canvasTexture } from './kit.js';

const WHEELBASE = 4.4, R = 0.78;
const TOP = 38, BOOST = 52, BACK = -13;

// black and yellow chevrons for the bumpers
function chevrons() {
  const tex = canvasTexture(256, 64, (g, w, h) => {
    g.fillStyle = '#ffc23c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a1b30';
    for (let x = -h; x < w + h; x += 44) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 22, 0); g.lineTo(x + 22 + h, h); g.lineTo(x + h, h); g.fill(); }
  });
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
}

// a soft round pool of light, drawn on the ground
function pool(inner, outer, wedge = false, beam = false) {
  const tex = canvasTexture(128, 128, (g, w, h) => {
    if (beam) {
      // spreads out from the bumper (left edge) and fades with distance
      const grad = g.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, inner); grad.addColorStop(1, outer);
      g.fillStyle = grad; g.beginPath(); g.moveTo(0, h * 0.38); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(0, h * 0.62); g.fill();
      g.globalCompositeOperation = 'destination-in';
      const side = g.createLinearGradient(0, 0, 0, h);
      side.addColorStop(0, 'rgba(0,0,0,0)'); side.addColorStop(0.3, '#000'); side.addColorStop(0.7, '#000'); side.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = side; g.fillRect(0, 0, w, h);
    } else if (wedge) {
      const grad = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      grad.addColorStop(0, inner); grad.addColorStop(1, outer);
      g.fillStyle = grad; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, w / 2, -0.32, 0.32); g.fill();
    } else {
      const grad = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      grad.addColorStop(0, inner); grad.addColorStop(1, outer);
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
    }
  });
  return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
}

function makeWheel() {
  const b = new Batch();
  b.add(M.dark, new THREE.CylinderGeometry(R, R, 0.62, 18), 0, 0, 0, Math.PI / 2);
  // tread blocks, so the wheel is seen to turn
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b.add(M.trim, new THREE.BoxGeometry(0.2, 0.12, 0.66), Math.cos(a) * R, Math.sin(a) * R, 0, 0, 0, a + Math.PI / 2);
  }
  b.add(M.metal, new THREE.CylinderGeometry(0.42, 0.42, 0.68, 10), 0, 0, 0, Math.PI / 2);
  b.add(M.yellow, new THREE.CylinderGeometry(0.2, 0.2, 0.72, 6), 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.add(M.dark, new THREE.CylinderGeometry(0.06, 0.06, 0.74, 5), Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0, Math.PI / 2);
  }
  return b.build();
}

export function createTug({ paint = M.orange, number = '05' } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const brake = M.redLamp.clone(); brake.emissiveIntensity = 0.6;
  const reverse = M.whiteLamp.clone(); reverse.emissiveIntensity = 0;
  const amber = new THREE.MeshStandardMaterial({ color: '#ffb347', roughness: 0.3, emissive: '#ff8a00', emissiveIntensity: 0, transparent: true, opacity: 0.9 });
  const hazard = chevrons();
  // cab glass you can see the driver through
  const glass = new THREE.MeshStandardMaterial({ color: '#a9dcec', roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.34, depthWrite: false });

  const b = new Batch();
  // chassis and the long low body a tow tractor has, so it fits under a fuselage
  b.box(M.dark, 7.6, 0.7, 3.5, 0, 0.45, 0, 0, 0.2);
  b.box(paint, 6.6, 1.15, 3.7, 0.1, 1.05, 0, 0, 0.4);
  b.box(paint, 2.2, 0.75, 3.62, 2.75, 1.55, 0, 0, 0.3, 0, -0.32);
  b.box(M.dark, 0.08, 0.55, 2.6, 3.83, 1.3, 0, 0, 0.02);
  for (let i = 0; i < 4; i++) b.box(M.metal, 0.06, 0.07, 2.4, 3.86, 1.36 + i * 0.12, 0, 0, 0);
  // bumpers with chevrons, and the tow hitch at the back
  b.box(hazard, 0.45, 0.6, 3.9, 3.95, 0.55, 0, 0, 0.08);
  b.box(hazard, 0.45, 0.6, 3.9, -3.95, 0.55, 0, 0, 0.08);
  b.box(M.dark, 1.1, 0.35, 0.8, -4.5, 0.7, 0, 0, 0.08);
  b.add(M.metal, new THREE.TorusGeometry(0.32, 0.09, 6, 12), -5.05, 0.88, 0, Math.PI / 2);
  // ballast plates along the sides
  for (const z of [-1.88, 1.88]) for (let i = 0; i < 3; i++) b.box(M.trim, 1.0, 0.5, 0.12, 0.9 + i * 1.08, 1.25, z, 0, 0.05);
  // mudguards over the wheels
  for (const x of [-2.2, 2.2]) for (const z of [-1.95, 1.95]) b.box(M.dark, 2.0, 0.18, 0.86, x, 2.05, z, 0, 0.08);
  // the cab: a frame, glass and a roof
  const cx = -1.45;
  b.box(paint, 2.9, 0.4, 3.6, cx, 2.15, 0, 0, 0.12);
  for (const x of [cx - 1.3, cx + 1.3]) for (const z of [-1.62, 1.62]) b.box(M.dark, 0.16, 2.0, 0.16, x, 2.5, z, 0, 0.04);
  b.box(glass, 2.45, 1.75, 0.08, cx, 2.6, 1.6, 0, 0.02);
  b.box(glass, 2.45, 1.75, 0.08, cx, 2.6, -1.6, 0, 0.02);
  b.box(glass, 0.08, 1.75, 3.1, cx + 1.3, 2.6, 0, 0, 0.02, 0, 0.12);
  b.box(glass, 0.08, 1.6, 3.1, cx - 1.3, 2.65, 0, 0, 0.02);
  b.box(paint, 3.2, 0.32, 3.85, cx, 4.5, 0, 0, 0.14);
  b.box(M.white, 2.6, 0.12, 3.2, cx, 4.82, 0, 0, 0.05);
  b.cyl(M.dark, 0.34, 0.4, 0.22, 10, cx, 4.9, 0);
  // inside: seat, wheel and a driver in a hi-vis vest and ear defenders
  b.box(M.navy, 0.9, 1.1, 1.2, cx - 0.6, 2.4, 0.3, 0, 0.15);
  b.add(M.dark, new THREE.TorusGeometry(0.34, 0.06, 6, 14), cx + 0.55, 3.25, 0.3, 0, Math.PI / 2, 0.5);
  b.box(M.yellow, 0.7, 0.95, 0.95, cx - 0.35, 2.85, 0.3, 0, 0.2);
  b.box(M.navy, 0.75, 0.22, 0.24, cx + 0.15, 3.25, 0.65, 0, 0.08, 0, -0.5);
  b.ball(M.skin, 0.34, cx - 0.3, 4.05, 0.3, 1);
  b.ball(M.dark, 0.35, cx - 0.32, 4.16, 0.3, 1, 1, 0.6, 1);
  for (const z of [0.0, 0.6]) b.ball(M.red, 0.13, cx - 0.3, 4.05, z, 0);
  // mirrors
  for (const z of [-1, 1]) {
    b.rod(M.dark, [cx + 1.35, 3.3, z * 1.7], [cx + 1.35, 3.3, z * 2.15], 0.05);
    b.box(M.dark, 0.12, 0.5, 0.36, cx + 1.38, 3.05, z * 2.2, 0, 0.04);
  }
  // exhaust stack behind the cab
  b.cyl(M.metal, 0.17, 0.17, 3.1, 8, -3.25, 1.9, 1.45);
  b.cyl(M.dark, 0.2, 0.2, 0.25, 8, -3.25, 4.95, 1.45);
  // lights: headlights, brake lights, reversing lights
  for (const z of [-1.3, 1.3]) {
    b.box(M.dark, 0.2, 0.5, 0.78, 3.78, 1.55, z, 0, 0.05);
    b.box(M.whiteLamp, 0.12, 0.38, 0.6, 3.86, 1.61, z, 0, 0.04);
    b.box(brake, 0.14, 0.38, 0.5, -3.72, 1.55, z, 0, 0.04);
    b.box(reverse, 0.14, 0.22, 0.3, -3.72, 1.25, z * 0.6, 0, 0.03);
  }
  // a number on the side
  const plate = sign(number, 1.1, 0.7, { bg: '#ffc23c', fg: '#2a1b30', glow: 0, size: 0.5 });
  body.add(b.build());
  for (const z of [-1, 1]) { const p = plate.clone(); p.position.set(1.7, 1.65, z * 1.87); p.rotation.y = z > 0 ? 0 : Math.PI; body.add(p); }

  // beacon: an amber dome with a mirror turning inside it
  const beacon = new THREE.Group();
  beacon.position.set(cx, 5.12, 0);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), amber);
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.36), M.mirror);
  mirror.position.y = 0.12;
  beacon.add(dome, mirror);
  body.add(beacon);

  // wheels: the front pair steers
  const wheels = [];
  for (const x of [2.2, -2.2]) for (const z of [-1.95, 1.95]) {
    const pivot = new THREE.Group();
    pivot.position.set(x, R, z);
    const w = makeWheel();
    if (z < 0) w.rotation.y = Math.PI; // hubs face out on both sides
    const spin = new THREE.Group(); spin.add(w);
    pivot.add(spin);
    root.add(pivot);
    wheels.push({ pivot, spin, front: x > 0, flip: z < 0 ? -1 : 1 });
  }

  // light on the ground: headlights ahead, the beacon's sweep around
  const glowGeo = new THREE.PlaneGeometry(1, 1); glowGeo.rotateX(-Math.PI / 2);
  const heads = new THREE.Mesh(glowGeo, pool('rgba(255,240,210,.5)', 'rgba(255,240,210,0)', false, true));
  heads.scale.set(18, 1, 11); heads.position.set(4 + 9, 0.09, 0); heads.renderOrder = 2;
  const sweep = new THREE.Mesh(glowGeo, pool('rgba(255,150,30,.7)', 'rgba(255,150,30,0)', true));
  sweep.scale.set(26, 1, 26); sweep.position.set(cx, 0.1, 0); sweep.renderOrder = 2;
  heads.material.opacity = 0; sweep.visible = false;
  root.add(heads, sweep);
  for (const m of [heads, sweep]) { m.castShadow = false; m.receiveShadow = false; }

  root.traverse((o) => { if (o.isMesh) o.castShadow = o.material !== heads.material && o.material !== sweep.material && o.material !== glass; });

  /* ---- effects that stay in the world ---- */
  const fx = new THREE.Group();
  // exhaust: small puffs that rise, grow and thin out
  const PUFFS = 18;
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.34, 1),
    new THREE.MeshStandardMaterial({ color: '#d9c8dc', roughness: 1, transparent: true, opacity: 0.32, depthWrite: false }), PUFFS);
  puffs.frustumCulled = false;
  const puffData = Array.from({ length: PUFFS }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() }));
  // tyre marks: short dark dashes left behind in a skid
  const MARKS = 420;
  const markGeo = new THREE.PlaneGeometry(1.1, 0.5); markGeo.rotateX(-Math.PI / 2);
  const marks = new THREE.InstancedMesh(markGeo,
    new THREE.MeshBasicMaterial({ color: '#2a1b30', transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), MARKS);
  marks.frustumCulled = false; marks.count = 0; marks.renderOrder = 1;
  fx.add(puffs, marks);
  const tmp = new THREE.Object3D();
  tmp.scale.setScalar(0); tmp.updateMatrix();
  for (let i = 0; i < PUFFS; i++) puffs.setMatrixAt(i, tmp.matrix);

  /* ---- state ---- */
  const car = {
    speed: 0, heading: 0.15, near: null, steer: 0, slip: 0, impact: 0,
    vel: new THREE.Vector2(), throttle: 0,
  };
  const spring = { pitch: 0, pv: 0, roll: 0, rv: 0, lift: 0, lv: 0 };
  let roll = 0, beaconOn = false, beaconA = 0, puffT = 0, markI = 0, lastSpeed = 0;

  // one dash from where a wheel was to where it is now, so the marks join up into a line
  function addMark(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
    if (len < 0.05 || len > 6) return;
    tmp.position.set((a.x + b.x) / 2, 0.07, (a.z + b.z) / 2); tmp.rotation.set(0, Math.atan2(-dz, dx), 0);
    tmp.scale.set((len + 0.12) / 1.1, 1, 1); tmp.updateMatrix();
    marks.setMatrixAt(markI, tmp.matrix);
    markI = (markI + 1) % MARKS; marks.count = Math.min(MARKS, marks.count + 1);
    marks.instanceMatrix.needsUpdate = true;
  }
  const trail = [null, null, null, null];
  const local = new THREE.Vector3();
  function toWorld(x, y, z) { return local.set(x, y, z).applyMatrix4(root.matrixWorld); }

  /**
   * input: { up: -1..1, turn: -1..1, drift: bool, boost: bool }
   * hit(x, z): true when the point is blocked
   */
  function drive(input, dt, hit) {
    const h = car.heading, fx_ = Math.cos(h), fz = -Math.sin(h), sx = Math.sin(h), sz = Math.cos(h);
    let s = car.vel.x * fx_ + car.vel.y * fz;
    let l = car.vel.x * sx + car.vel.y * sz;
    car.throttle += (input.up - car.throttle) * (1 - Math.exp(-dt * 7));
    const t = car.throttle, top = input.boost ? BOOST : TOP;
    if (t > 0.02) s += t * (s < -0.5 ? 70 : s > top ? -20 : 30) * dt;
    else if (t < -0.02) s += t * (s > 0.5 ? 65 : 22) * dt;
    s *= Math.exp(-dt * (Math.abs(t) > 0.1 ? 0.25 : 1.5));
    if (Math.abs(s) < 0.05 && Math.abs(t) < 0.05) s = 0;
    s = Math.max(BACK, Math.min(BOOST, s));
    // steering eases in, and asks less of the wheels at speed
    const most = 0.62 - Math.min(1, Math.abs(s) / TOP) * 0.3;
    car.steer += (input.turn * most - car.steer) * (1 - Math.exp(-dt * 7));
    let yaw = (s * Math.tan(car.steer)) / WHEELBASE;
    if (input.drift && Math.abs(s) > 8) yaw *= 1.45;
    yaw = Math.max(-2.7, Math.min(2.7, yaw));
    car.heading += yaw * dt;
    // grip pulls the sideways slide back in line; a handbrake lets it go
    const grip = input.drift && Math.abs(s) > 8 ? 1.4 : 12;
    // the old velocity seen from the new heading: turning fast turns some speed sideways
    const nh = car.heading, nfx = Math.cos(nh), nfz = -Math.sin(nh), nsx = Math.sin(nh), nsz = Math.cos(nh);
    const vx = fx_ * s + sx * l, vz = fz * s + sz * l;
    s = vx * nfx + vz * nfz; l = vx * nsx + vz * nsz;
    l *= Math.exp(-dt * grip);
    if (input.drift && Math.abs(s) > 4) s *= Math.exp(-dt * 0.5);
    car.vel.set(nfx * s + nsx * l, nfz * s + nsz * l);
    car.slip = l;

    // move, and slide along whatever is in the way
    const p = root.position;
    const nx = p.x + car.vel.x * dt, nz = p.z + car.vel.y * dt;
    car.impact = 0;
    if (!hit(nx, nz)) p.set(nx, 0, nz);
    else {
      const before = car.vel.length();
      if (!hit(nx, p.z)) { p.x = nx; car.vel.y *= -0.15; }
      else if (!hit(p.x, nz)) { p.z = nz; car.vel.x *= -0.15; }
      else car.vel.multiplyScalar(-0.25);
      car.impact = Math.max(0, before - car.vel.length());
      const ns = car.vel.x * nfx + car.vel.y * nfz;
      s = ns;
    }
    car.speed = s;
    root.rotation.y = car.heading;
    root.updateMatrixWorld();

    // springs: nose lifts when pulling away, dips when braking, the body leans out of a turn
    const accel = (s - lastSpeed) / Math.max(dt, 1e-3); lastSpeed = s;
    const pitchGoal = Math.max(-0.07, Math.min(0.07, accel * 0.0032));
    const rollGoal = Math.max(-0.09, Math.min(0.09, s * yaw * 0.0019 + l * 0.004));
    spring.pv += ((pitchGoal - spring.pitch) * 140 - spring.pv * 13) * dt; spring.pitch += spring.pv * dt;
    spring.rv += ((rollGoal - spring.roll) * 120 - spring.rv * 11) * dt; spring.roll += spring.rv * dt;
    if (car.impact > 4) { spring.lv += Math.min(3, car.impact * 0.12); spring.pv -= Math.min(1.2, car.impact * 0.05); }
    spring.lv += (-spring.lift * 160 - spring.lv * 12) * dt; spring.lift += spring.lv * dt;
    body.rotation.set(spring.roll, 0, spring.pitch);
    body.position.y = spring.lift * 0.25 + Math.sin(performance.now() / 70) * 0.012 * Math.min(1, Math.abs(s) / 6 + 0.4);

    // wheels roll and steer
    roll -= (s * dt) / R;
    for (const w of wheels) {
      w.spin.rotation.z = roll * (input.drift && !w.front && Math.abs(s) > 8 ? 1.6 : 1);
      if (w.front) w.pivot.rotation.y = car.steer;
    }

    // lights follow the pedals
    const braking = (t < -0.1 && s > 0.5) || (input.drift && Math.abs(s) > 4);
    brake.emissiveIntensity += ((braking ? 3.4 : 0.6) - brake.emissiveIntensity) * (1 - Math.exp(-dt * 14));
    reverse.emissiveIntensity = s < -0.5 ? 2.2 : 0;

    // exhaust: more when pulling hard
    puffT -= dt;
    if (puffT <= 0) {
      puffT = 0.3 - Math.max(0, t) * 0.16;
      const d = puffData.reduce((a, c) => (c.life <= 0 ? c : a.life < c.life ? a : c), puffData[0]);
      d.life = 1; d.p.copy(toWorld(-3.25, 5.15, 1.45));
      d.v.set(-Math.cos(car.heading) * (2 + Math.max(0, t) * 3), 2.6 + Math.random(), Math.sin(car.heading) * 2 + (Math.random() - 0.5));
      d.big = 0.6 + Math.max(0, t) * 0.5;
    }

    // tyre marks in a slide or a hard stop: rear wheels always, front ones too in a big slide
    const skid = Math.abs(l) > 3.5 || (t < -0.6 && s > 14);
    const spots = [[-2.2, -1.95], [-2.2, 1.95], [2.2, -1.95], [2.2, 1.95]];
    spots.forEach(([x, z], i) => {
      const on = skid && (i < 2 || Math.abs(l) > 6);
      if (!on) { trail[i] = null; return; }
      const q = toWorld(x, 0, z).clone();
      if (trail[i]) addMark(trail[i], q);
      trail[i] = q;
    });
    car.skid = skid;
    beaconOn = true;
  }

  // things that move whether or not anyone is driving
  function update(dt, glow, driving) {
    if (!driving) {
      beaconOn = false;
      brake.emissiveIntensity = 0.6; reverse.emissiveIntensity = 0;
      car.vel.set(0, 0); car.speed = 0; car.throttle = 0;
      body.rotation.set(0, 0, 0); body.position.y = 0;
    }
    beaconA += dt * 7.5;
    beacon.rotation.y = beaconA;
    const flash = beaconOn ? 0.6 + 0.4 * Math.max(0, Math.cos(beaconA * 2)) : 0;
    amber.emissiveIntensity = beaconOn ? 1.2 + flash * 2.2 : 0.15;
    sweep.visible = beaconOn;
    sweep.rotation.y = beaconA;
    sweep.material.opacity = 0.2 + glow * 0.45;
    heads.material.opacity = Math.min(1, Math.max(0, glow - 0.25) * 0.9);

    for (let i = 0; i < PUFFS; i++) {
      const d = puffData[i];
      if (d.life > 0) {
        d.life -= dt / 1.1;
        d.p.addScaledVector(d.v, dt); d.v.multiplyScalar(Math.exp(-dt * 1.2));
        const age = 1 - Math.max(0, d.life);
        const sc = d.life > 0 ? (0.4 + age * 1.3) * d.big * Math.min(1, d.life * 3) : 0;
        tmp.position.copy(d.p); tmp.rotation.set(age * 2, age * 3, 0); tmp.scale.setScalar(sc);
      } else tmp.scale.setScalar(0);
      tmp.updateMatrix(); puffs.setMatrixAt(i, tmp.matrix);
    }
    puffs.instanceMatrix.needsUpdate = true;
  }

  function park(x, z, h) {
    root.position.set(x, 0, z); car.heading = h; root.rotation.y = h; root.updateMatrixWorld();
  }

  return { root, fx, car, drive, update, park };
}

// a flat painted plate with a number on it
function sign(text, w, h, { bg, fg, size }) {
  const tex = canvasTexture(128, 80, (g, cw, ch) => {
    g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
    g.fillStyle = fg; g.font = `800 ${ch * size * 1.3}px Satoshi, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, cw / 2, ch / 2 + 3);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
}
