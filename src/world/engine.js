// Renderer, light, camera flight, the drivable tug and the final approach.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { M, canvasTexture } from './kit.js';
import { buildAirfield, STANDS, RUNWAY_Z, ISLAND } from './airfield.js';
import { createTug } from './tug.js';
import { addLife } from './life.js';
import { createFlightDeck } from './flightdeck.js';

const TIMES = {
  dusk: { sky: ['#d597a8', '#9a648c', '#5d3566'], sun: '#ffb27a', sunI: 2.7, sunPos: [130, 95, 70], hemi: ['#c4a8ff', '#6d3050'], hemiI: 0.95, rim: '#7f6bff', rimI: 1.1, glow: 1, bloom: 0.34, exp: 1.02 },
  day: { sky: ['#3f74a8', '#7dabcd', '#d6b7aa'], sun: '#fff2df', sunI: 2.5, sunPos: [80, 160, 90], hemi: ['#d6e8ff', '#8a7a70'], hemiI: 1.0, rim: '#a8c4ff', rimI: 0.5, glow: 0.2, bloom: 0.08, exp: 0.95 },
  night: { sky: ['#182048', '#0f1230', '#090914'], sun: '#8fa8ff', sunI: 1.05, sunPos: [-70, 120, 60], hemi: ['#5868c0', '#1b1028'], hemiI: 0.85, rim: '#c35bd8', rimI: 0.9, glow: 1.7, bloom: 0.8, exp: 1.1 },
  // the landing always happens late in the evening, so the green symbology reads
  final: { sky: [[0, '#0b0a20'], [0.26, '#231a46'], [0.4, '#6d3060'], [0.49, '#e9805a'], [0.57, '#4b2450'], [1, '#130b20']], sun: '#ff8d66', sunI: 1.5, sunPos: [200, 36, -40], hemi: ['#6a66c8', '#241033'], hemiI: 0.8, rim: '#c35bd8', rimI: 0.8, glow: 1.6, bloom: 0.6, exp: 1.04 },
};

const TiltShift = {
  uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, amount: { value: 1 }, focus: { value: 0.5 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 res; uniform float amount, focus, time; varying vec2 vUv;
    void main(){
      float d = smoothstep(0.22, 0.56, abs(vUv.y - focus)) * amount * 3.2;
      vec4 c = texture2D(tDiffuse, vUv);
      if (d > 0.05) {
        vec4 s = c;
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 2.39996, r = sqrt(float(i) + 1.0) / 3.5;
          s += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * d * 2.0 / res);
        }
        c = s / 13.0;
      }
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, 1.14);
      vec2 q = vUv - 0.5;
      c.rgb *= 1.0 - dot(q, q) * 0.34;
      c.rgb += (fract(sin(dot(vUv * res + time, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.022;
      gl_FragColor = c;
    }`,
};

// camera shots: what to look at, from how far, at what angle (degrees)
const SHOTS = {
  home: { t: [0, 0, 8], d: 505, az: 37, el: 31 },
  hangar: { t: [-84, 6, -34], d: 140, az: 24, el: 26 },
  gate: { t: [-14, 7, -26], d: 152, az: -20, el: 28 },
  tower: { t: [55, 17, -40], d: 146, az: 18, el: 18 },
  ops: { t: [94, 9, -12], d: 136, az: -30, el: 26 },
  workshop: { t: [56, 2, 30], d: 168, az: 3, el: 48 },
  elsewhere: { t: [-72, 7, 30], d: 146, az: 22, el: 28 },
};
export const ORDER = Object.keys(SHOTS);
// development only: lets the screenshot scripts frame things up close
if (import.meta.env.DEV) window.__shots = SHOTS;

const smooth = (t) => t * t * (3 - 2 * t);
const lerp = THREE.MathUtils.lerp;
const DEG = Math.PI / 180;

export async function createEngine(canvas, { reduced = false, onArrive, onPick, onHover, onNear, onFrame } = {}) {
  // declared first: the sky picture can finish loading while the field is still being built
  let W = 1, H = 1, dirty = true, snap = false;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const lite = coarse || innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4;
  // weak phones: little memory or few cores. Fewer pixels, softer shadows, less rain, no screen-space extras
  const low = lite && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1.2 : lite ? 1.6 : 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  if (import.meta.env.DEV) window.__r = renderer;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.24;

  const camera = new THREE.PerspectiveCamera(24, 1, 8, 2400);
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  const sm = low ? 1024 : lite ? 2048 : 4096;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -175, right: 175, top: 150, bottom: -150, near: 10, far: 520 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.35; sun.shadow.radius = 3;
  const rim = new THREE.DirectionalLight();
  rim.position.set(-120, 40, -60);
  scene.add(hemi, sun, rim);

  // a painted dusk sky, anchored to the world so the horizon sits where it should out of the window
  const skyTex = new THREE.TextureLoader().load('sky.jpg', () => { dirty = true; });
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false,
    uniforms: { map: { value: skyTex }, gain: { value: 1.25 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float gain; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        // the picture covers a quarter turn and is mirrored around, so it never shows a seam
        float u = 0.5 + abs(atan(d.z, d.x)) / 3.14159265;
        u = u > 1.0 ? 2.0 - u : u;
        float v = clamp(0.36 + degrees(asin(d.y)) / 90.0, 0.003, 0.997);
        gl_FragColor = vec4(texture2D(map, vec2(u, v)).rgb * gain, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; sky.visible = false;
  scene.add(sky);

  // a short pause between building steps lets the page paint and scroll in between
  const pause = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r, 0));
  const field = await buildAirfield(pause);
  scene.add(field.root);

  const life = addLife(field.root);
  const vehicle = createTug();
  const player = vehicle.root;
  vehicle.park(-24, 27, 0.15);
  scene.add(player, vehicle.fx);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  let ao = null;
  if (!lite) {
    ao = new GTAOPass(scene, camera, 1, 1);
    ao.updateGtaoMaterial({ radius: 3.2, distanceExponent: 1.4, thickness: 4, scale: 1.25, samples: 12 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, samples: 12 });
    ao.blendIntensity = 0.95;
    composer.addPass(ao);
  }
  // the flight deck is its own little scene, drawn over the world during the landing
  const deck = createFlightDeck(scene.environment);
  const deckPass = new RenderPass(deck.scene, deck.camera);
  deckPass.clear = false; deckPass.clearDepth = true; deckPass.enabled = false;
  composer.addPass(deckPass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.4, 0.45, 1.0);
  bloom.enabled = !low;
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const tilt = new ShaderPass(TiltShift);
  composer.addPass(tilt);

  /* ---- time of day ---- */
  const lit = [M.lit, M.lamp, M.blueLamp, M.greenLamp, M.redLamp, M.whiteLamp].map((m) => [m, m.emissiveIntensity]);
  let time = 'dusk';
  function setTime(name) {
    time = name;
    if (mode !== 'approach') light(name);
  }
  function light(name) {
    const p = TIMES[name];
    scene.background?.dispose?.();
    scene.background = canvasTexture(8, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h);
      p.sky.forEach((c, i) => Array.isArray(c) ? grad.addColorStop(c[0], c[1]) : grad.addColorStop(i / (p.sky.length - 1), c));
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
    });
    sun.color.set(p.sun); sun.intensity = p.sunI; sun.position.set(...p.sunPos);
    hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemiI;
    rim.color.set(p.rim); rim.intensity = p.rimI;
    for (const [m, base] of lit) m.emissiveIntensity = base * p.glow;
    bloom.strength = p.bloom;
    renderer.toneMappingExposure = p.exp;
    const wet = name !== 'final' && weather !== 'clear';
    if (wet) { sun.intensity *= weather === 'rain' ? 0.5 : 0.62; hemi.intensity *= 1.08; }
    scene.fog = wet ? new THREE.FogExp2(new THREE.Color(p.sky[Math.floor(p.sky.length / 2)]).lerp(new THREE.Color('#9a93a8'), 0.4), weather === 'fog' ? 0.0016 : 0.0007) : null;
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }

  /* ---- weather: Chennai's own, read once on load ---- */
  // rain is a few thousand short streaks falling in the vertex shader, so it costs one draw call and no work per frame
  const N = low ? 800 : lite ? 1400 : 2600, drop = new Float32Array(N * 6), tip = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const x = ISLAND.x0 - 20 + Math.random() * (ISLAND.x1 - ISLAND.x0 + 40), y = Math.random() * 140, z = ISLAND.z0 - 20 + Math.random() * (ISLAND.z1 - ISLAND.z0 + 40);
    drop.set([x, y, z, x, y, z], i * 6); tip[i * 2 + 1] = 1;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(drop, 3)); rainGeo.setAttribute('tip', new THREE.BufferAttribute(tip, 1));
  const rain = new THREE.LineSegments(rainGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, tint: { value: new THREE.Color('#dfe6ff') } },
    vertexShader: 'attribute float tip; uniform float t; varying float vA; void main(){ vec3 p = position; p.y = mod(p.y - t * 95.0, 140.0) + tip * 3.2; p.x += tip * 0.5; vA = tip; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform vec3 tint; varying float vA; void main(){ gl_FragColor = vec4(tint, 0.42 * vA + 0.08); }',
  }));
  rain.frustumCulled = false; rain.visible = false;
  scene.add(rain);
  let weather = 'clear';
  function setWeather(w) {
    weather = w;
    rain.visible = w === 'rain';
    light(mode === 'approach' ? 'final' : time);
  }

  /* ---- size ---- */
  
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(W, H);
    tilt.uniforms.res.value.set(W, H);
    camera.aspect = W / H;
    deck.resize(W, H);
    dirty = true;
  }

  /* ---- camera state ---- */
  const cur = { t: new THREE.Vector3(...SHOTS.home.t), d: SHOTS.home.d * 1.5, az: SHOTS.home.az - 28, el: 48, fov: 24, ox: 0, oy: 0 };
  const want = { t: new THREE.Vector3(), d: 500, az: 0, el: 30, fov: 24, ox: 0, oy: 0 };
  let route = { from: 'home', to: 'home', k: 0 };
  let mode = 'tour'; // tour | drive | approach
  let approach = 0, roll = 0;
  const mouse = { x: 0, y: 0 };

  // how much further back each stand needs to be on a phone held upright
  const TALL = { hangar: 1.3, gate: 1.35, tower: 1.3, ops: 1.35, workshop: 1.95, elsewhere: 1.55 };
  function shot(name) {
    const s = SHOTS[name], a = W / H;
    if (a < 0.85) {
      const n = Math.min(1, (0.85 - a) / 0.39); // 0 = nearly square, 1 = phone
      // look down the length of the field so it fills a tall frame
      if (name === 'home') return { ...s, az: 60, el: 40, d: lerp(820, 1180, n), ox: -0.07 * n, oy: 0.19 };
      return { ...s, d: s.d * lerp(1, TALL[name], n), ox: 0, oy: 0.19 };
    }
    // on wide screens the words sit left, so the world slides right
    // closest on wide monitors, a step back on laptop shapes so the field clears the name
    if (name === 'home') return { ...s, d: s.d * Math.max(1, 1.8 / a), ox: -0.205, oy: -0.06 };
    return { ...s, d: s.d * Math.max(1, 1.45 / a), ox: -0.19, oy: 0 };
  }

  function goal() {
    if (mode === 'drive') {
      const tall = W / H < 0.85, fast = Math.min(1, Math.abs(car.speed) / 40);
      if (view === 'high') {
        want.t.copy(player.position).y = 3; want.d = tall ? 175 : 112; want.az = 18; want.el = 36; want.fov = 24;
      } else {
        // a chase camera that swings round behind the tug and looks a little ahead of it
        const ahead = car.speed * 0.45;
        want.t.set(player.position.x + Math.cos(car.heading) * ahead, 3.2, player.position.z - Math.sin(car.heading) * ahead);
        want.d = (tall ? 92 : 64) + fast * 10; want.el = tall ? 30 : 23 - fast * 3;
        want.az = car.heading / DEG - 90; want.fov = (tall ? 34 : 30) + fast * 6;
      }
      want.ox = 0; want.oy = tall ? 0.08 : 0;
      return;
    }
    if (mode === 'approach') {
      // a steady glide path onto runway 09, a flare over the threshold, then the roll out.
      // The world is looked at along the deck camera's own pitch, so the two line up.
      const TD = ISLAND.x0 + 34;
      const k = Math.min(1, Math.max(0, approach));
      const x = lerp(ISLAND.x0 - 440, TD, k) + smooth(roll) * 95;
      const dist = Math.max(0, TD - x);
      const h = dist > 70 ? dist * 0.075 : 5.25 * (dist / 70) ** 2;
      const flare = Math.min(1, Math.max(0, 1 - dist / 70)) * (1 - roll);
      const look = deck.camera.rotation.x + flare * 2.6 * DEG;
      want.t.set(x + Math.cos(look) * 100, 4.4 + h + Math.sin(look) * 100, RUNWAY_Z - 0.7);
      want.d = 100; want.el = -look / DEG; want.az = -90; want.fov = deck.camera.fov; want.ox = 0; want.oy = 0;
      return;
    }
    const a = shot(route.from), b = shot(route.to), k = smooth(route.k);
    want.t.set(lerp(a.t[0], b.t[0], k), lerp(a.t[1], b.t[1], k), lerp(a.t[2], b.t[2], k));
    want.d = lerp(a.d, b.d, k) + (route.from !== route.to && route.from !== 'home' ? Math.sin(k * Math.PI) * 55 : 0);
    want.az = lerp(a.az, b.az, k); want.el = lerp(a.el, b.el, k); want.fov = 24;
    want.ox = lerp(a.ox, b.ox, k); want.oy = lerp(a.oy, b.oy, k);
  }

  function place(dt) {
    goal();
    const k = reduced || snap ? 1 : 1 - Math.exp(-dt * (mode === 'approach' ? 9 : mode === 'drive' ? 4.2 : 3.6));
    // turn the short way round, however many laps the tug has driven
    cur.az = want.az + ((((cur.az - want.az + 180) % 360) + 360) % 360) - 180;
    cur.t.lerp(want.t, mode === 'drive' && !snap && !reduced ? 1 - Math.exp(-dt * 9) : k);
    for (const p of ['d', 'az', 'el', 'fov', 'ox', 'oy']) cur[p] = lerp(cur[p], want[p], k);
    snap = false;
    const px = reduced || mode !== 'tour' ? 0 : mouse.x * 3.2, py = reduced || mode !== 'tour' ? 0 : mouse.y * 2;
    const az = (cur.az + px) * DEG, el = (cur.el + py) * DEG;
    camera.position.set(
      cur.t.x + cur.d * Math.cos(el) * Math.sin(az),
      cur.t.y + cur.d * Math.sin(el),
      cur.t.z + cur.d * Math.cos(el) * Math.cos(az));
    camera.lookAt(cur.t);
    if (shake > 0.01 && !reduced) {
      camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake;
      shake *= Math.exp(-dt * 7);
    }
    camera.fov = cur.fov;
    camera.setViewOffset(W, H, cur.ox * W, cur.oy * H, W, H);
  }

  /* ---- driving ---- */
  const keys = new Set(), stick = { x: 0, y: 0 };
  const car = vehicle.car;
  let view = 'chase', shake = 0;
  // the tug's own footprint is tested, not just its middle, so it stops at a wall instead of half through it
  const blocked = (x, z) => x < ISLAND.x0 + 2 || x > ISLAND.x1 - 2 || z < ISLAND.z0 + 2.5 || z > ISLAND.z1 - 1.5 ||
    field.colliders.some(([cx, cz, hw, hd]) => Math.abs(x - cx) < hw + 0.6 && Math.abs(z - cz) < hd + 0.6) ||
    // people and the baggage train move, so they are tested as circles each frame
    [...life.obstacles, field.flyer.userData.obs].some((o) => o.r && (x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + 0.6) ** 2);
  const FOOT = [[4.1, 2.1], [4.1, -2.1], [-4.1, 2.1], [-4.1, -2.1], [2.05, 2.1], [2.05, -2.1], [0, 2.1], [0, -2.1],
    [-2.05, 2.1], [-2.05, -2.1], [4.1, 0], [-4.1, 0]];
  const inside = (x, z, h) => FOOT.filter(([a, b]) => blocked(x + Math.cos(h) * a + Math.sin(h) * b, z - Math.sin(h) * a + Math.cos(h) * b)).length;
  // once a turn has pushed a corner into something, moves that do not push further in are allowed
  const hit = (x, z) => {
    const n = inside(x, z, car.heading);
    if (!n) return false;
    const now = inside(player.position.x, player.position.z, car.heading);
    return !now || n > now;
  };

  function drive(dt) {
    const up = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - stick.y;
    const turn = (keys.has('a') || keys.has('arrowleft') ? 1 : 0) - (keys.has('d') || keys.has('arrowright') ? 1 : 0) - stick.x;
    vehicle.drive({
      up: THREE.MathUtils.clamp(up, -1, 1), turn: THREE.MathUtils.clamp(turn, -1, 1),
      drift: keys.has(' '), boost: keys.has('shift'),
    }, dt, hit);
    if (car.impact > 3) shake = Math.min(1.2, shake + car.impact * 0.05);
    let near = null, best = 17;
    for (const [id, s] of Object.entries(STANDS)) {
      const d = Math.hypot(player.position.x - s.door[0], player.position.z - s.door[1]);
      if (d < best) { best = d; near = id; }
    }
    if (near !== car.near) { car.near = near; onNear?.(near); }
  }

  /* ---- the challenge marker: a glowing ring on the ground with a column of light over it ---- */
  const marker = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffc23c', transparent: true, opacity: 0.95, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.38, 8, 48), ringMat);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.4;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 34, 32, 1, true), new THREE.MeshBasicMaterial({
    color: '#ffb02e', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  beam.position.y = 17;
  marker.add(ring, beam); marker.visible = false;
  scene.add(marker);

  /* ---- pointer ---- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const targets = field.pickables.flatMap((p) => p.targets);
  let hovered = null;
  function pickAt(x, y) {
    ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(targets, true)[0];
    return h?.object.userData.pick ?? null;
  }
  function hover(state) {
    if (state === hovered) return;
    if (hovered) hovered.hover = false;
    hovered = state;
    if (state) state.hover = true;
    onHover?.(state?.id ?? null);
  }
  const canPick = () => mode === 'drive' || (mode === 'tour' && route.to === 'workshop' && route.k > 0.7) || (mode === 'tour' && route.from === 'workshop' && route.k < 0.3);
  addEventListener('pointermove', (e) => {
    mouse.x = e.clientX / W - 0.5; mouse.y = e.clientY / H - 0.5;
    if (!coarse && canPick() && (e.target === canvas || e.target.classList?.contains('pass'))) hover(pickAt(e.clientX, e.clientY));
  }, { passive: true });
  addEventListener('click', (e) => {
    if (!canPick() || !(e.target === canvas || e.target.classList?.contains('pass'))) return;
    const s = pickAt(e.clientX, e.clientY);
    if (s) onPick?.(s.id);
  });

  /* ---- labels: screen position of each miniature ---- */
  const v = new THREE.Vector3();
  function screenOf(state) {
    state.object.getWorldPosition(v); v.y -= 1.6; v.z += 5.9;
    v.project(camera);
    return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H };
  }

  /* ---- loop ---- */
  let last = performance.now(), elapsed = 0, running = true, visible = true, raf = 0;
  let count = 0, spent = 0, step = 0, shadowEvery = low ? 3 : 2;
  // step quality down on machines that cannot keep up
  function adapt(dt) {
    if (++count < 90) return;
    spent += dt;
    if (count < 210) return;
    if (spent / 120 > 1 / 46 && step < 3) {
      if (step === 0 && ao?.enabled) ao.enabled = false;
      else if (step <= 1) { renderer.setPixelRatio(1); resize(); }
      else { bloom.enabled = false; shadowEvery = 4; }
      step++;
    }
    count = 30; spent = 0;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!running || !visible || document.hidden) return;
    if (!reduced) elapsed += dt;
    for (const u of field.updates) u(elapsed, reduced ? 1 : dt);
    const flying = mode === 'approach';
    field.flyer.visible = !flying;
    deckPass.enabled = sky.visible = flying;
    if (flying) deck.update(approach, dt, reduced);
    if (mode === 'drive') drive(dt);
    vehicle.update(reduced ? 0 : dt, M.whiteLamp.emissiveIntensity / 2.2, mode === 'drive');
    life.update(elapsed, reduced ? 0 : dt, mode === 'drive' ? player.position : null, M.whiteLamp.emissiveIntensity / 2.2);
    place(dt);
    if (flying) sky.position.copy(camera.position);
    tilt.uniforms.time.value = elapsed % 10;
    if (rain.visible) rain.material.uniforms.t.value = elapsed;
    if (marker.visible) { const k = 1 + Math.sin(elapsed * 5) * 0.08; ring.scale.set(k, k, k); beam.material.opacity = 0.12 + Math.sin(elapsed * 3) * 0.05; }
    tilt.uniforms.amount.value = mode === 'approach' ? 0 : mode === 'drive' ? (view === 'chase' ? 0.3 : 0.5) : 1;
    tilt.uniforms.focus.value = 0.5 - cur.oy;
    // shadows move slowly, so half rate is enough
    if (count % shadowEvery === 0) renderer.shadowMap.needsUpdate = true;
    composer.render();
    onFrame?.({ camera, mode, screenOf, field, car, approach, cur, route, pos: player.position });
    adapt(dt);
  }

  resize(); setTime('dusk');
  renderer.shadowMap.autoUpdate = false;
  addEventListener('resize', resize);
  place(0);
  raf = requestAnimationFrame(frame);

  return {
    setTime, setWeather,
    setMarker(x, z) { marker.visible = x != null; if (marker.visible) marker.position.set(x, 0, z); },
    get time() { return time; },
    get weather() { return weather; },
    get mode() { return mode; },
    setRoute(from, to, k) {
      if (mode === 'drive') return;
      if (mode === 'approach') light(time);
      mode = 'tour';
      route = { from, to, k };
      const arrived = k > 0.5 ? to : from;
      onArrive?.(arrived);
      if (!canPick()) hover(null);
    },
    setApproach(k, r = 0) {
      if (mode === 'drive') return;
      if (mode !== 'approach') { mode = 'approach'; hover(null); light('final'); snap = true; }
      approach = k; roll = r;
    },
    fontsReady: () => deck.fontsReady(),
    startDrive() { if (mode === 'approach') light(time); mode = 'drive'; car.speed = 0; car.near = null; view = 'chase'; },
    toggleView() { view = view === 'chase' ? 'high' : 'chase'; return view; },
    horn() { shake = Math.max(shake, 0.05); },
    stopDrive() { mode = 'tour'; keys.clear(); stick.x = stick.y = 0; hover(null); onNear?.(null); },
    keys, stick,
    get near() { return car.near; },
    highlight(id) { hover(id ? field.pickables.find((p) => p.id === id) : null); },
    setVisible(v2) { if (v2 && !visible) { snap = true; last = performance.now(); } visible = v2; },
    dispose() { running = false; cancelAnimationFrame(raf); },
  };
}
