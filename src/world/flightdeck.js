// The flight deck for the final approach. A small scene of its own, drawn over the airfield,
// so the runway is seen through real window frames, past a head-up display and a working panel.
// Units here are decimetres and the captain's eye is at the origin, looking down -z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Batch, canvasTexture } from './kit.js';

const std = (color, rough = 0.8, metal = 0.05, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const glow = (color, emissive, i) => std(color, 0.5, 0, { emissive, emissiveIntensity: i });

const D = {
  shell: std('#2b2830', 0.8), panel: std('#34303a', 0.72), pad: std('#1c1a20', 0.97),
  bezel: std('#141217', 0.5), knob: std('#121014', 0.42, 0.25), chrome: std('#9c98a4', 0.36, 0.8),
  grip: std('#1d1b20', 0.5, 0.1), plate: std('#25222a', 0.6, 0.35), trim: std('#4a4450', 0.55, 0.4),
  amber: glow('#ffd59a', '#ffa024', 0.85), green: glow('#c6ffd9', '#2fe07c', 0.7), red: glow('#ff9d8c', '#ff3420', 1.0),
  white: glow('#f4f1ea', '#cfd8ff', 0.15),
  leather: std('#5e3b2a', 0.66), paper: std('#eadcc4', 0.92), band: std('#1a1418', 0.7),
};

const smooth = (t) => t * t * (3 - 2 * t);
const v3 = (a) => new THREE.Vector3(...a);

// a rectangular member between two points, its broad face turned to the eye
function bar(b, mat, a, c, w, t) {
  const A = v3(a), C = v3(c), dir = C.clone().sub(A), len = dir.length();
  dir.normalize();
  const mid = A.clone().add(C).multiplyScalar(0.5);
  const toEye = mid.clone().negate().normalize();
  const side = new THREE.Vector3().crossVectors(dir, toEye).normalize();
  const normal = new THREE.Vector3().crossVectors(side, dir).normalize();
  const g = new RoundedBoxGeometry(w, len, t, 2, Math.min(w, t) * 0.32);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(side, dir, normal).setPosition(mid));
  b.add(mat, g);
}

/* ---------- the displays, drawn in code ---------- */

const MONO = 'Mono, ui-monospace, monospace';
const G = '#5dff9a', CY = '#5fe8ff', MG = '#ff5fd2', AM = '#ffb347', WH = '#f4f4f4';

function attitude(g, cx, cy, w, h, pitch = 2.5, bank = 0, px = 6) {
  g.save();
  g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, 10); g.clip();
  g.translate(cx, cy); g.rotate(bank);
  const hy = pitch * px;
  const sky = g.createLinearGradient(0, -h, 0, hy); sky.addColorStop(0, '#1d5fb8'); sky.addColorStop(1, '#3a95e8');
  g.fillStyle = sky; g.fillRect(-w, -h * 1.5, w * 2, h * 1.5 + hy);
  const gr = g.createLinearGradient(0, hy, 0, h); gr.addColorStop(0, '#9a5524'); gr.addColorStop(1, '#5e3014');
  g.fillStyle = gr; g.fillRect(-w, hy, w * 2, h * 1.5);
  g.strokeStyle = WH; g.fillStyle = WH; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(-w, hy); g.lineTo(w, hy); g.stroke();
  g.font = `500 ${Math.round(px * 2.4)}px ${MONO}`; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (const p of [-10, -5, 5, 10]) {
    const y = hy - p * px, half = Math.abs(p) === 10 ? w * 0.2 : w * 0.11;
    g.lineWidth = 2; g.beginPath(); g.moveTo(-half, y); g.lineTo(half, y); g.stroke();
    if (Math.abs(p) === 10) { g.fillText(String(Math.abs(p)), -half - 6, y); }
  }
  g.restore();
  // aircraft symbol, fixed
  g.fillStyle = '#ffd23c'; g.strokeStyle = '#111'; g.lineWidth = 2;
  for (const s of [-1, 1]) { g.beginPath(); g.rect(cx + s * w * 0.14 - (s < 0 ? w * 0.2 : 0), cy - 4, w * 0.2, 8); g.fill(); g.stroke(); }
  g.fillRect(cx - 5, cy - 5, 10, 10); g.strokeRect(cx - 5, cy - 5, 10, 10);
}

function tape(g, x, y, w, h, value, step, label, right) {
  g.fillStyle = '#3b3a45'; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = WH; g.fillStyle = WH; g.lineWidth = 2; g.font = `500 22px ${MONO}`; g.textBaseline = 'middle';
  g.textAlign = right ? 'left' : 'right';
  const px = 46 / step, base = Math.round(value / step) * step;
  for (let k = -6; k <= 6; k++) {
    const v = base + k * step, yy = y + h / 2 - (v - value) * px;
    g.beginPath(); g.moveTo(right ? x : x + w, yy); g.lineTo(right ? x + 12 : x + w - 12, yy); g.stroke();
    if (v >= 0 && (v / step) % 2 === 0) g.fillText(String(v), right ? x + 16 : x + w - 16, yy);
  }
  g.restore();
  g.fillStyle = '#000'; g.strokeStyle = '#ffd23c'; g.lineWidth = 2.5;
  g.fillRect(x - 4, y + h / 2 - 18, w + 8, 36); g.strokeRect(x - 4, y + h / 2 - 18, w + 8, 36);
  g.fillStyle = label; g.font = `600 26px ${MONO}`; g.textAlign = 'center'; g.fillText(String(Math.round(value)), x + w / 2, y + h / 2 + 1);
}

function pfd(g, w, h, { spd = 138, alt = 480 } = {}) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h);
  // flight mode annunciations
  g.font = `600 20px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['SPEED', 'G/S', 'LOC', 'CAT3', 'AP1'].forEach((t, i) => {
    g.fillStyle = i < 3 ? G : WH; g.fillText(t, 62 + i * 97, 22);
    if (i) { g.strokeStyle = '#555'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(14 + i * 97, 8); g.lineTo(14 + i * 97, 36); g.stroke(); }
  });
  attitude(g, w / 2, 210, 270, 250);
  tape(g, 22, 90, 76, 250, spd, 10, G, false);
  tape(g, w - 98, 90, 76, 250, alt, 100, G, true);
  g.fillStyle = MG; g.beginPath(); g.moveTo(98, 215); g.lineTo(110, 207); g.lineTo(110, 223); g.fill();
  // heading
  g.fillStyle = '#3b3a45'; g.fillRect(120, h - 58, w - 240, 40);
  g.fillStyle = WH; g.font = `500 22px ${MONO}`;
  for (let k = -2; k <= 2; k++) g.fillText(['07', '08', '09', '10', '11'][k + 2], w / 2 + k * 64, h - 38);
  g.fillStyle = '#ffd23c'; g.fillRect(w / 2 - 1.5, h - 64, 3, 16);
  g.fillStyle = G; g.font = `600 22px ${MONO}`; g.fillText(String(Math.max(0, Math.round(alt))), w / 2, 352);
}

function nd(g, w, h) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h - 54, R = h - 110;
  g.strokeStyle = WH; g.lineWidth = 2.5;
  g.beginPath(); g.arc(cx, cy, R, Math.PI * 1.17, Math.PI * 1.83); g.stroke();
  g.setLineDash([8, 10]); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R * 0.5, Math.PI * 1.17, Math.PI * 1.83); g.stroke(); g.setLineDash([]);
  g.font = `500 22px ${MONO}`; g.fillStyle = WH; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let d = -30; d <= 30; d += 5) {
    const a = -Math.PI / 2 + d * Math.PI / 180, l = d % 10 ? 10 : 18;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(a) * (R + l), cy + Math.sin(a) * (R + l)); g.stroke();
    if (d % 30 === 0) g.fillText(['06', '09', '12'][d / 30 + 1], cx + Math.cos(a) * (R + 36), cy + Math.sin(a) * (R + 36));
  }
  // the route straight down the runway
  g.strokeStyle = MG; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - 20); g.lineTo(cx, 60); g.stroke();
  g.strokeStyle = WH; g.lineWidth = 2; g.strokeRect(cx - 9, 70, 18, 120);
  g.fillStyle = G; g.font = `600 20px ${MONO}`; g.textAlign = 'left'; g.fillText('RW09', cx + 18, 80);
  g.fillStyle = CY; g.fillText('FINAL', cx + 18, 210); g.beginPath(); g.arc(cx, 210, 7, 0, 7); g.strokeStyle = CY; g.stroke();
  g.fillStyle = WH; g.fillText('GS 138  TAS 141', 16, 24); g.fillText('090\u00b0/5', 16, 50);
  g.textAlign = 'right'; g.fillStyle = G; g.fillText('2.4 NM', w - 16, 24);
  g.fillStyle = '#ffd23c'; g.beginPath(); g.moveTo(cx, cy - 24); g.lineTo(cx - 16, cy + 12); g.lineTo(cx + 16, cy + 12); g.closePath(); g.fill();
}

function ecam(g, w, h) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [cx, val] of [[w * 0.28, 48.6], [w * 0.72, 48.4]]) {
    const cy = 120, r = 78, a0 = Math.PI * 0.75, a1 = Math.PI * 2.1;
    g.strokeStyle = WH; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    g.strokeStyle = '#ff4a3a'; g.beginPath(); g.arc(cx, cy, r, a1 - 0.25, a1); g.stroke();
    const a = a0 + (a1 - a0) * (val / 100);
    g.strokeStyle = G; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke();
    g.fillStyle = G; g.font = `600 30px ${MONO}`; g.fillText(val.toFixed(1), cx, cy + 46);
  }
  g.fillStyle = WH; g.font = `500 20px ${MONO}`; g.fillText('N1 %', w / 2, 120);
  g.fillStyle = CY; g.fillText('FLAP', w * 0.7, 252); g.fillStyle = G; g.font = `600 22px ${MONO}`; g.fillText('FULL', w * 0.7, 280);
  g.fillStyle = WH; g.font = `500 20px ${MONO}`; g.fillText('FOB', w * 0.24, 252); g.fillStyle = G; g.fillText('4200 KG', w * 0.24, 280);
  g.strokeStyle = '#555'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, 310); g.lineTo(w - 14, 310); g.stroke();
  g.fillStyle = G; g.textAlign = 'left'; g.font = `600 20px ${MONO}`; g.fillText('LDG INHIBIT', 20, 340); g.fillText('AUTO BRK MED', 20, 368);
}

function synoptic(g, w, h) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h);
  const cx = w / 2;
  g.strokeStyle = WH; g.lineWidth = 2.5; g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(cx, 46); g.quadraticCurveTo(cx + 16, 52, cx + 16, 90); g.lineTo(cx + 16, 170); g.lineTo(cx + 140, 220); g.lineTo(cx + 140, 236);
  g.lineTo(cx + 16, 214); g.lineTo(cx + 14, 330); g.lineTo(cx + 52, 352); g.lineTo(cx + 52, 364); g.lineTo(cx, 356);
  g.lineTo(cx - 52, 364); g.lineTo(cx - 52, 352); g.lineTo(cx - 14, 330); g.lineTo(cx - 16, 214); g.lineTo(cx - 140, 236);
  g.lineTo(cx - 140, 220); g.lineTo(cx - 16, 170); g.lineTo(cx - 16, 90); g.quadraticCurveTo(cx - 16, 52, cx, 46);
  g.stroke();
  g.fillStyle = G;
  for (const y of [110, 190, 300]) for (const s of [-1, 1]) g.fillRect(cx + s * 16 - (s < 0 ? 8 : 0), y, 8, 18);
  g.font = `600 20px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = CY; g.fillText('DOOR/OXY', 16, 24); g.fillStyle = G; g.fillText('CKPT 1850 PSI', 16, 384);
  g.textAlign = 'right'; g.fillStyle = WH; g.fillText('SLIDE', w - 16, 24);
}

function standby(g, w, h) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h);
  attitude(g, w / 2, h / 2 + 8, w - 70, h - 60, 2.5, 0, 4);
  g.fillStyle = WH; g.font = `600 18px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('138', 26, h / 2 + 8); g.fillText('480', w - 26, h / 2 + 8);
}

function fcu(g, w, h) {
  g.fillStyle = '#2b2830'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, h - 12);
  const win = (x, label, value) => {
    g.fillStyle = '#e8e4ee'; g.font = `600 22px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x, 28);
    g.fillStyle = '#050407'; g.fillRect(x - 74, 46, 148, 50);
    g.fillStyle = AM; g.font = `600 38px ${MONO}`; g.fillText(value, x, 73);
  };
  win(w * 0.2, 'SPD', '140'); win(w * 0.38, 'HDG', '090'); win(w * 0.6, 'ALT', '02000'); win(w * 0.8, 'V/S', '-0700');
  for (const x of [w * 0.07, w * 0.93]) {
    g.fillStyle = '#050407'; g.fillRect(x - 60, 46, 120, 50); g.fillStyle = G; g.font = `600 28px ${MONO}`; g.textAlign = 'center'; g.fillText('QNH', x, 73);
  }
  g.fillStyle = '#e8e4ee'; g.font = `600 18px ${MONO}`;
  ['AP1', 'AP2', 'A/THR', 'LOC', 'EXPED', 'APPR'].forEach((t, i) => g.fillText(t, w * 0.27 + i * w * 0.083, h - 26));
}

/* ---------- the head-up display ---------- */

function drawHud(g, w, h, { spd, alt, msg, fpv }) {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = G; g.fillStyle = G; g.lineWidth = 3; g.lineCap = 'round';
  g.font = `600 26px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const cx = w / 2, cy = h * 0.5, px = 13;
  // heading scale
  g.beginPath(); g.moveTo(cx - 150, 52); g.lineTo(cx + 150, 52); g.stroke();
  for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(cx + k * 25, 52); g.lineTo(cx + k * 25, k % 2 ? 62 : 70); g.stroke(); }
  g.fillText('090', cx, 24);
  g.beginPath(); g.moveTo(cx, 80); g.lineTo(cx - 8, 94); g.lineTo(cx + 8, 94); g.closePath(); g.stroke();
  // horizon and pitch ladder
  g.beginPath(); g.moveTo(40, cy); g.lineTo(cx - 70, cy); g.moveTo(cx + 70, cy); g.lineTo(w - 40, cy); g.stroke();
  g.setLineDash([12, 10]);
  for (const p of [-5]) { const y = cy - p * px; g.beginPath(); g.moveTo(cx - 140, y); g.lineTo(cx - 60, y); g.moveTo(cx + 60, y); g.lineTo(cx + 140, y); g.stroke(); }
  g.setLineDash([]);
  { const y = cy - 5 * px; g.beginPath(); g.moveTo(cx - 140, y); g.lineTo(cx - 60, y); g.moveTo(cx + 60, y); g.lineTo(cx + 140, y); g.stroke(); }
  // flight path marker
  const fy = cy - fpv * px;
  g.beginPath(); g.arc(cx, fy, 13, 0, 7); g.moveTo(cx - 40, fy); g.lineTo(cx - 13, fy); g.moveTo(cx + 13, fy); g.lineTo(cx + 40, fy);
  g.moveTo(cx, fy - 13); g.lineTo(cx, fy - 28); g.stroke();
  // speed and altitude
  g.strokeRect(36, cy - 24, 96, 48); g.fillText(String(spd), 84, cy + 1);
  g.strokeRect(w - 132, cy - 24, 96, 48); g.fillText(String(alt), w - 84, cy + 1);
  for (let k = -3; k <= 3; k++) if (k) { g.beginPath(); g.moveTo(132, cy + k * 30); g.lineTo(118, cy + k * 30); g.moveTo(w - 132, cy + k * 30); g.lineTo(w - 118, cy + k * 30); g.stroke(); }
  g.font = `600 20px ${MONO}`; g.fillText('SPD', 84, cy - 46); g.fillText('ALT', w - 84, cy - 46);
  g.fillText('G/S   LOC', cx, h - 92);
  g.font = `600 28px ${MONO}`; g.fillText(msg, cx, h - 50);
}

/* ---------- build ---------- */

// Layout, from the captain's eye: the runway dead ahead, the window from 10 degrees below the
// horizon to 15 above, the panel and pedestal below it. C is the aircraft's centreline.
const C = 1.0, PITCH = -13.5 * Math.PI / 180;

export function createFlightDeck(env) {
  const scene = new THREE.Scene();
  scene.environment = env; scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 80);
  camera.rotation.order = 'YXZ';

  scene.add(new THREE.HemisphereLight('#8d78c8', '#120b16', 0.55));
  // low evening sun from ahead and to the left, catching the edges
  const key = new THREE.DirectionalLight('#ff9a6a', 1.7); key.position.set(-6, 5, -12); scene.add(key);
  const fill = new THREE.DirectionalLight('#6f7dff', 0.35); fill.position.set(8, 3, 6); scene.add(fill);
  // the glow of the screens onto the pedestal
  const spill = new THREE.PointLight('#9fd8ff', 3.5, 7, 2); spill.position.set(C, -2.4, -5.6); scene.add(spill);

  const root = new THREE.Group(); scene.add(root);
  const b = new Batch();

  /* windscreen: captain's pane, centre post, first officer's pane wrapping back */
  const yB = -1.07, yT = 1.85; // sill (8 degrees down) and header
  const post = 1.95;
  bar(b, D.shell, [-5.5, yB, -7.5], [-5.0, yT, -6.8], 0.95, 0.7); // left pillar
  bar(b, D.shell, [post, yB, -7.7], [post, yT, -7.0], 0.5, 0.6); // centre post
  bar(b, D.shell, [-5.4, yT + 0.25, -6.8], [post, yT + 0.25, -7.0], 0.6, 0.6); // header
  bar(b, D.shell, [post, yT + 0.25, -7.0], [9.0, yT + 0.25, -4.4], 0.6, 0.6);
  bar(b, D.shell, [9.4, yB, -4.9], [8.8, yT, -4.3], 0.9, 0.7); // far right pillar
  // the left side window and the wall under it
  bar(b, D.shell, [-5.6, yT + 0.2, -6.7], [-8.5, yT + 0.6, -1.0], 0.7, 0.6);
  bar(b, D.shell, [-6.0, -1.6, -6.9], [-8.7, -1.4, -1.0], 1.4, 0.7);
  bar(b, D.shell, [-7.2, yB + 0.2, -4.6], [-7.0, yT + 0.3, -4.3], 0.7, 0.6);
  b.box(D.shell, 1.2, 8, 9, -8.6, -9.4, -3.5, 0, 0.3);
  b.box(D.shell, 1.2, 8, 9, 10.2, -9.4, -2.5, 0, 0.3);
  // the roof and the front of the overhead panel, just catching the top of the frame
  b.box(D.shell, 20, 1.2, 9, C, yT + 0.55, -2.6, 0, 0.3);
  const over = new Batch();
  over.box(D.panel, 8.6, 0.2, 1.7, 0, 0, 0, 0, 0.06);
  for (let i = 0; i < 12; i++) {
    const x = -3.9 + i * 0.71;
    if (i % 4 === 1) over.box(D.amber, 0.34, 0.05, 0.2, x, -0.04, -0.42, 0, 0.02);
    else over.cyl(D.knob, 0.13, 0.15, 0.18, 12, x, -0.17, -0.42);
    over.cyl(D.chrome, 0.04, 0.05, 0.3, 8, x, -0.32, 0.28, 0, 0.3);
  }
  const overhead = over.build(C, yT + 0.45, -5.9); overhead.rotation.x = 0.3; root.add(overhead);

  /* glareshield, with the autopilot panel on its face */
  b.box(D.pad, 16.5, 0.2, 2.1, C, yB - 0.2, -6.6, 0, 0.08);
  b.add(D.pad, new THREE.CylinderGeometry(0.14, 0.14, 16.5, 16), C, -1.24, -5.56, 0, 0, Math.PI / 2);
  b.box(D.pad, 16.5, 1.0, 0.25, C, -2.3, -6.05, 0, 0.06);
  b.box(D.shell, 1.6, 1.2, 2.3, -6.9, -2.4, -6.5, 0, 0.1);
  const fcuTex = canvasTexture(2048, 180, fcu);
  const fcuPanel = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.404),
    new THREE.MeshStandardMaterial({ map: fcuTex, emissive: '#ffffff', emissiveMap: fcuTex, emissiveIntensity: 0.2, roughness: 0.7 }));
  face.position.set(0, 0.06, 0.02); fcuPanel.add(face);
  const fb = new Batch();
  fb.box(D.plate, 7.4, 0.6, 0.14, 0, -0.27, -0.09, 0, 0.04);
  for (const x of [-1.38, -0.55, 0.46, 1.38]) fb.add(D.knob, new THREE.CylinderGeometry(0.075, 0.085, 0.1, 18), x, -0.2, 0.05, Math.PI / 2, 0, 0);
  for (let i = 0; i < 6; i++) fb.box(i === 1 || i === 5 ? D.green : D.plate, 0.22, 0.05, 0.05, -1.45 + i * 0.58, -0.26, 0.02, 0, 0.012);
  for (const x of [-2.95, 2.95]) {
    fb.box(D.bezel, 0.7, 0.18, 0.04, x, 0.0, 0.01, 0, 0.012);
    for (let k = 0; k < 3; k++) fb.box(k === 1 ? D.amber : D.plate, 0.14, 0.08, 0.05, x - 0.2 + k * 0.2, -0.2, 0.02, 0, 0.012);
  }
  fcuPanel.add(fb.build());
  fcuPanel.position.set(C + 0.2, -1.62, -5.84); fcuPanel.rotation.x = -0.1; root.add(fcuPanel);

  /* main instrument panel */
  const panel = new THREE.Group(); panel.position.set(0, -3.5, -7.5); panel.rotation.x = -0.14; root.add(panel);
  const pb = new Batch();
  pb.box(D.panel, 16, 3.0, 0.3, C, -1.2, -0.2, 0, 0.08);
  const screens = [];
  const display = (x, y, w, h, draw, cw = 512, ch = 420) => {
    pb.box(D.bezel, w + 0.22, h + 0.22, 0.12, x, y - h / 2 - 0.11, -0.02, 0, 0.04);
    const tex = canvasTexture(cw, ch, draw);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: '#d8d8d8' }));
    m.position.set(x, y, 0.06); panel.add(m); screens.push(tex);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) pb.box(k === 1 && s > 0 ? D.amber : D.plate, 0.15, 0.1, 0.06, x + s * (w / 2 + 0.24), y + h / 2 - 0.22 - k * 0.3, 0.01, 0, 0.02);
    return tex;
  };
  let pfdState = { spd: 138, alt: 480 };
  const pfdTex = display(-2.85, 0, 1.86, 1.53, (g, w, h) => pfd(g, w, h, pfdState));
  display(-0.75, 0, 1.86, 1.53, nd);
  display(C + 0.2, 0.36, 0.7, 0.63, standby, 256, 232);
  display(3.15, 0, 1.86, 1.53, ecam);
  display(5.25, 0, 1.86, 1.53, synoptic);
  for (let i = 0; i < 8; i++) pb.add(i % 3 === 0 ? D.trim : D.knob, new THREE.CylinderGeometry(0.1, 0.12, 0.12, 14), -3.4 + i * 1.25, -1.0, 0.06, Math.PI / 2, 0, 0);
  // landing gear lever, down, three greens
  pb.box(D.plate, 0.5, 0.62, 0.06, C + 0.2, -0.75, 0.01, 0, 0.03);
  pb.rod(D.chrome, [C + 0.2, -0.55, 0.05], [C + 0.2, -0.3, 0.2], 0.035);
  pb.add(D.trim, new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12), C + 0.2, -0.3, 0.2, Math.PI / 2, 0, 0);
  for (let k = 0; k < 3; k++) pb.box(D.green, 0.12, 0.06, 0.04, C + 0.6, -0.2 - k * 0.13, 0.01, 0, 0.01);
  panel.add(pb.build());
  // knee panel and the dark well under it
  b.box(D.pad, 16, 4.8, 0.6, C, -9.2, -7.3, 0, 0.1);
  b.box(D.pad, 26, 7, 0.4, C, -11, -8.2, 0, 0.1); // backstop, so nothing outside shows through below the panel
  b.box(D.pad, 26, 0.4, 9, C, -7.2, -4, 0, 0.1); // floor
  b.box(D.shell, 1.2, 7, 8, -6.4, -8.4, -3.5, 0, 0.2);

  /* centre pedestal */
  const ped = new Batch();
  ped.box(D.shell, 2.5, 3.2, 4.4, 0, -3.2, 0, 0, 0.12);
  ped.box(D.plate, 2.2, 0.06, 4.1, 0, 0, 0, 0, 0.02);
  for (const x of [-0.78, 0.78]) for (let k = 0; k < 3; k++) {
    ped.box(D.bezel, 0.55, 0.05, 0.55, x, 0.04, 1.2 + k * 0.62, 0, 0.02);
    for (let j = 0; j < 3; j++) ped.box(j === 1 && k === 0 ? D.amber : D.knob, 0.12, 0.08, 0.1, x - 0.16 + j * 0.16, 0.08, 1.1 + k * 0.62, 0, 0.02);
  }
  // thrust lever quadrant and the two levers, set at idle for the landing
  ped.box(D.bezel, 1.1, 0.12, 1.7, 0, 0, -0.9, 0, 0.03);
  for (const x of [-0.24, 0.24]) {
    ped.box(D.knob, 0.06, 0.04, 1.4, x, 0.1, -0.9, 0, 0.01);
    ped.rod(D.grip, [x, 0.12, -0.6], [x, 0.85, -0.25], 0.08, 10);
    ped.add(D.grip, new RoundedBoxGeometry(0.42, 0.26, 0.3, 3, 0.1), x, 0.92, -0.22);
  }
  for (let k = 0; k < 6; k++) ped.box(D.amber, 0.13, 0.03, 0.03, 0.62, 0.06, -1.55 + k * 0.24, 0, 0.005);
  // speed brake and flap handles
  ped.rod(D.chrome, [-0.85, 0.05, -1.3], [-0.85, 0.5, -1.1], 0.03); ped.box(D.trim, 0.3, 0.12, 0.16, -0.85, 0.48, -1.1, 0, 0.03);
  ped.rod(D.chrome, [0.88, 0.05, -1.4], [0.88, 0.45, -1.2], 0.03); ped.box(D.white, 0.32, 0.12, 0.16, 0.88, 0.43, -1.2, 0, 0.03);
  const pedestal = ped.build(C + 0.2, -4.45, -4.9); pedestal.rotation.x = 0.1; root.add(pedestal);

  /* side consoles: sidestick on the left, a notebook and pen on the right */
  const lc = new Batch();
  lc.box(D.shell, 2.6, 3.2, 4, 0, -3.2, 0.5, 0, 0.15);
  lc.box(D.plate, 2.3, 0.05, 3.6, 0, 0, 0.5, 0, 0.02);
  for (let k = 0; k < 4; k++) lc.box(D.knob, 0.22, 0.06, 0.14, -0.7 + k * 0.32, 0.05, 1.6, 0, 0.02);
  lc.add(D.bezel, new THREE.CylinderGeometry(0.28, 0.42, 0.2, 18), 0.15, 0.1, -0.6);
  lc.rod(D.chrome, [0.15, 0.15, -0.6], [0.18, 0.55, -0.62], 0.06, 10);
  lc.add(D.grip, new THREE.CapsuleGeometry(0.19, 0.5, 4, 14), 0.2, 0.85, -0.66, -0.15, 0, 0.1);
  lc.add(D.grip, new RoundedBoxGeometry(0.3, 0.16, 0.36, 2, 0.06), 0.22, 1.2, -0.7, -0.3, 0, 0);
  lc.add(D.red, new THREE.CylinderGeometry(0.055, 0.055, 0.08, 12), 0.28, 1.28, -0.62, 0.4, 0, 0);
  lc.add(D.knob, new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), 0.12, 1.26, -0.72, 0.2, 0, 0);
  root.add(lc.build(-3.4, -4.15, -4.6));
  const rc = new Batch();
  rc.box(D.shell, 3.2, 3.2, 4, 0, -3.2, 0.7, 0, 0.15);
  rc.box(D.plate, 2.9, 0.05, 3.6, 0, 0, 0.7, 0, 0.02);
  rc.box(D.leather, 1.05, 0.06, 1.4, -0.4, 0.06, -0.2, 0.32, 0.025);
  rc.box(D.paper, 0.98, 0.12, 1.33, -0.4, 0.1, -0.2, 0.32, 0.02);
  rc.box(D.leather, 1.05, 0.06, 1.4, -0.4, 0.2, -0.2, 0.32, 0.025);
  rc.box(D.band, 0.05, 0.2, 1.42, -0.06, 0.07, -0.1, 0.32, 0.01);
  rc.add(D.chrome, new THREE.CylinderGeometry(0.028, 0.028, 1.1, 10), 0.45, 0.12, -0.05, Math.PI / 2, 0.22, 0);
  rc.add(D.band, new THREE.CylinderGeometry(0.032, 0.032, 0.32, 10), 0.53, 0.12, 0.35, Math.PI / 2, 0.22, 0);
  root.add(rc.build(4.1, -4.25, -4.9));
  root.add(b.build());

  /* head-up display: a glass combiner on an arm, over the runway */
  const hud = new THREE.Group();
  const HW = 1.08, HH = 0.84;
  const hudCanvas = document.createElement('canvas'); hudCanvas.width = 640; hudCanvas.height = 496;
  const hudTex = new THREE.CanvasTexture(hudCanvas); hudTex.colorSpace = THREE.SRGBColorSpace;
  const symbology = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH),
    new THREE.MeshBasicMaterial({ map: hudTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#9dffbf' }));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(HW + 0.1, HH + 0.1),
    new THREE.MeshBasicMaterial({ color: '#a9d2e6', transparent: true, opacity: 0.07, depthWrite: false }));
  glass.position.z = -0.01;
  const hb = new Batch();
  const ex = HW / 2 + 0.05, ey = HH / 2 + 0.05;
  bar(hb, D.trim, [-ex, -ey, 0], [ex, -ey, 0], 0.035, 0.03);
  bar(hb, D.trim, [-ex, -ey, 0], [-ex, ey, 0], 0.035, 0.03);
  bar(hb, D.trim, [ex, -ey, 0], [ex, ey, 0], 0.035, 0.03);
  bar(hb, D.knob, [-ex, ey, 0], [ex, ey, 0], 0.1, 0.09);
  hb.rod(D.knob, [-0.3, ey + 0.05, 0], [-0.55, ey + 0.7, 0.55], 0.04);
  hb.rod(D.knob, [-0.55, ey + 0.7, 0.55], [-0.55, ey + 1.6, 0.3], 0.05);
  hb.add(D.knob, new THREE.CylinderGeometry(0.08, 0.08, 0.18, 14), -0.3, ey + 0.05, 0, 0, 0, Math.PI / 2);
  hud.add(glass, symbology, hb.build());
  // the hinge is the top edge, so the glass can fold up and away
  const hinge = new THREE.Group(); hinge.add(hud); hud.position.y = -HH / 2;
  const hudAt = new THREE.Vector3(0, -3.0 * Math.tan(4.3 * Math.PI / 180), -3.0);
  hinge.position.set(hudAt.x, hudAt.y + HH / 2, hudAt.z); hinge.rotation.x = 0.05;
  root.add(hinge);

  /* behaviour */
  let lastKey = '', stow = 0;
  function update(touch, dt, reduced) {
    const s = smooth(Math.min(1, Math.max(0, touch)));
    const alt = Math.round((1 - s) * 480 / 10) * 10, spd = Math.round(142 - touch * 12);
    const flare = Math.min(1, Math.max(0, (touch - 0.8) / 0.18));
    const msg = touch > 0.97 ? 'TOUCHDOWN' : touch > 0.8 ? 'FLARE' : 'RUNWAY 09';
    const k = `${alt}|${spd}|${msg}|${flare.toFixed(2)}`;
    if (k !== lastKey) {
      lastKey = k;
      drawHud(hudCanvas.getContext('2d'), 640, 496, { spd, alt, msg, fpv: -4.3 + 3.2 * flare });
      hudTex.needsUpdate = true;
      if (alt !== pfdState.alt || spd !== pfdState.spd) {
        pfdState = { alt, spd };
        pfd(pfdTex.image.getContext('2d'), 512, 420, pfdState); pfdTex.needsUpdate = true;
      }
    }
    // once the wheels are down the combiner folds up out of the way
    const want = touch >= 0.995 ? 1 : 0;
    stow = reduced ? want : stow + (want - stow) * Math.min(1, dt * 3.2);
    hinge.rotation.x = 0.05 + smooth(stow) * 1.5;
  }

  // keep the windscreen where the eye expects it on any screen shape
  function resize(W, H) {
    const a = W / H, tall = a < 0.85;
    camera.aspect = a;
    if (tall) {
      // a phone shows a narrow slice, so open the lens and lift the view to give the window more room
      camera.fov = 80; camera.position.set(0, 0, 0.5); camera.rotation.set(PITCH - 0.02, 0, 0);
    } else {
      camera.fov = a > 1.9 ? 54 : a < 1.3 ? 70 : 62; camera.position.set(0, 0, 0); camera.rotation.set(PITCH, 0, 0);
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  // where the head-up display sits on screen, in device coordinates, so the runway can be lined up behind it
  const tmp = new THREE.Vector3();
  function aim() {
    tmp.copy(hudAt).project(camera);
    return [tmp.x, tmp.y];
  }

  const fontsReady = () => { screens.forEach((t) => (t.needsUpdate = true)); fcuTex.needsUpdate = true; };
  return { scene, camera, update, resize, aim, fontsReady };
}
