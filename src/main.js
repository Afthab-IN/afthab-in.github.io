import './style.css';
import { projects, categories, chapters } from './content.js';
import { caseHTML, pageURL } from './render.js';
import { createSound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 760px), (max-aspect-ratio: 85/100)');
const sound = createSound();

/* ---------- case study dialog ---------- */
const dialog = $('#case');
let opener = null;

function openCase(id, push = true) {
  const p = byId[id];
  if (!p) return;
  $('#case-body').innerHTML = caseHTML(p);
  if (!dialog.open) { opener = document.activeElement; dialog.showModal(); document.documentElement.classList.add('locked'); }
  dialog.scrollTop = 0;
  if (push) history.replaceState(null, '', `#p/${id}`);
}

dialog.addEventListener('close', () => {
  document.documentElement.classList.remove('locked');
  if (location.hash.startsWith('#p/')) history.replaceState(null, '', location.pathname + location.search);
  opener?.focus?.({ preventScroll: true });
});
dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('[data-close]')) dialog.close(); });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-open]');
  if (b) return openCase(b.dataset.open);
  // each project has a page of its own, so a shared link shows its picture and words
  const s = e.target.closest('[data-share]');
  if (!s) return;
  try { await navigator.clipboard.writeText(pageURL(s.dataset.share)); s.textContent = 'Link copied'; }
  catch { s.textContent = pageURL(s.dataset.share); }
  setTimeout(() => (s.textContent = 'Copy link'), 2200);
});

/* ---------- archive: filter, search, view, hover preview ---------- */
const tiles = $$('.tile'), rows = $$('.more-list .row');
let filter = 'all';
function applyFilter() {
  const q = $('#q').value.trim().toLowerCase();
  const match = (el) => (filter === 'all' || el.dataset.cat === filter) && (!q || el.dataset.search.includes(q));
  let n = 0, m = 0;
  for (const t of tiles) { const show = match(t); t.hidden = !show; if (show) n++; }
  for (const r of rows) { const show = match(r); r.hidden = !show; if (show) m++; }
  $('#more').hidden = !m;
  $('#more sup').textContent = m;
  // a search that only finds folded-away work opens the fold so the answer is seen
  if (q && m) $('#more').open = true;
  const about = categories.find(([id]) => id === filter)?.[2] ?? '';
  const extra = m ? ` ${m} more in More experiments.` : '';
  $('#result').textContent = n ? `${n} ${n === 1 ? 'project' : 'projects'}. ${about}${extra}`
    : m ? `Nothing in the main list.${extra}` : 'Nothing matches. Try another word or choose Everything.';
}
$('.filters').addEventListener('click', (e) => {
  const b = e.target.closest('[data-filter]');
  if (!b) return;
  filter = b.dataset.filter;
  $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  applyFilter();
});
$('#q').addEventListener('input', applyFilter);
$('#view').addEventListener('click', (e) => {
  const list = $('#tiles').classList.toggle('list');
  e.target.textContent = list ? 'Gallery view' : 'List view';
  e.target.setAttribute('aria-pressed', list);
});
applyFilter();

const peek = document.createElement('img');
peek.className = 'peek'; peek.alt = ''; document.body.appendChild(peek);
$('#tiles').addEventListener('pointermove', (e) => {
  const li = e.target.closest('.tile');
  const img = li && $('img', li);
  if (!$('#tiles').classList.contains('list') || !img || e.pointerType === 'touch') return peek.classList.remove('on');
  if (peek.getAttribute('src') !== img.getAttribute('src')) peek.src = img.getAttribute('src');
  peek.style.transform = `translate(${Math.min(e.clientX + 28, innerWidth - 360)}px, ${e.clientY - 100}px)`;
  peek.classList.add('on');
});
$('#tiles').addEventListener('pointerleave', () => peek.classList.remove('on'));

// a real 4 second recording of the live site plays while a mouse rests on its tile.
// Touch screens never fetch these, so phones keep their data.
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
  for (const li of $$('.tile[data-clip]')) {
    let video = null, wait = 0;
    li.addEventListener('pointerenter', () => {
      if ($('#tiles').classList.contains('list')) return;
      wait = setTimeout(() => {
        if (!video) {
          video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', src: li.dataset.clip });
          video.setAttribute('aria-hidden', 'true');
          video.addEventListener('playing', () => video.classList.add('on'));
          $('.tile-img', li).appendChild(video);
        }
        video.currentTime = 0; video.play().catch(() => {});
      }, 140);
    });
    li.addEventListener('pointerleave', () => { clearTimeout(wait); if (video) { video.pause(); video.classList.remove('on'); } });
  }
}

/* ---------- contact ---------- */
// keyboard users who tab into the card early are flown straight to touchdown
$('#contact').addEventListener('focusin', () => {
  if (!$('#landing').classList.contains('arrived')) $('#hello').scrollIntoView({ behavior: 'instant' });
});
$('#copy').addEventListener('click', async (e) => {
  const mail = $('.mail a').textContent;
  try { await navigator.clipboard.writeText(mail); e.target.textContent = 'Copied'; }
  catch { e.target.textContent = 'Select the address'; }
  setTimeout(() => (e.target.textContent = 'Copy'), 1800);
});

/* ---------- logbook: small stamps for exploring, kept only in this browser ---------- */
const STAMPS = { stands: 'All six stands visited', night: 'Saw the night shift', ramp: 'Turnaround challenge done', fast: 'Turnaround in under 40 seconds' };
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
const earned = new Set(store('turnaround-log') || []);
function showLog() {
  const el = $('#logbook');
  el.hidden = !earned.size;
  el.textContent = `Logbook: ${earned.size} of ${Object.keys(STAMPS).length} stamps`;
}
let toastTimer = 0;
function toast(text) {
  const t = $('#toast');
  t.hidden = true; void t.offsetWidth; t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 4200);
}
function stamp(id) {
  if (earned.has(id)) return;
  earned.add(id); store('turnaround-log', [...earned]); showLog();
  toast(`${STAMPS[id]}. ${earned.size} of ${Object.keys(STAMPS).length} stamps.`);
  sound.chime();
}
showLog();
const visited = new Set();
function visit(id) {
  if (!id || id === 'home') return;
  visited.add(id);
  if (visited.size === 6) stamp('stands');
}

/* ---------- the 3D world ---------- */
const canvas = $('#world');
const labels = $('#labels');
const chapterEls = $$('main > .ch');
const sheet = $('#sheet');
const landing = $('#landing');
let engine = null;
let lastArrive = 'home';

const labelButtons = new Map();
function buildLabels(ids) {
  for (const id of ids) {
    const b = document.createElement('button');
    b.textContent = byId[id].name;
    b.addEventListener('click', () => openCase(id));
    b.addEventListener('pointerenter', () => engine.highlight(id));
    b.addEventListener('focus', () => engine.highlight(id));
    b.addEventListener('pointerleave', () => engine.highlight(null));
    b.addEventListener('blur', () => engine.highlight(null));
    labels.appendChild(b);
    labelButtons.set(id, b);
  }
}

/* ---------- Chennai, now: the scene opens at the city's own time of day and weather ---------- */
const chennai = () => { const d = new Date(Date.now() + 330 * 60000); return [d.getUTCHours(), d.getUTCMinutes()]; };
function chennaiTime() {
  const [h, m] = chennai(), t = h + m / 60;
  return t >= 6 && t < 16.75 ? 'day' : (t >= 16.75 && t < 19) || (t >= 5 && t < 6) ? 'dusk' : 'night';
}
let skyWord = '';
function showNow() {
  const [h, m] = chennai();
  $('#now').textContent = `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}${skyWord ? `, ${skyWord}` : ''}`;
}
showNow(); setInterval(showNow, 30000);
// Open-Meteo needs no key and gets no personal data, only the request itself. If it is slow or down, the sky stays clear.
async function chennaiWeather() {
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=13.08&longitude=80.27&current=weather_code', { signal: AbortSignal.timeout(5000) });
    const c = (await r.json()).current.weather_code;
    const words = { 0: 'clear', 1: 'mostly clear', 2: 'partly cloudy', 3: 'overcast', 45: 'fog', 48: 'fog' };
    skyWord = words[c] ?? (c >= 95 ? 'thunderstorm' : c >= 80 ? 'showers' : c >= 61 ? 'rain' : c >= 51 ? 'drizzle' : '');
    showNow();
    return c === 45 || c === 48 ? 'fog' : (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95 ? 'rain' : 'clear';
  } catch { return 'clear'; }
}

async function start3D() {
  const [{ createEngine }, { MINI_IDS }] = await Promise.all([import('./world/engine.js'), import('./world/airfield.js')]);
  await Promise.race([Promise.all([document.fonts.load('700 40px Satoshi'), document.fonts.load('600 20px Mono')]), new Promise((r) => setTimeout(r, 1500))]);
  let labelsOn = false;
  engine = await createEngine(canvas, {
    reduced,
    onArrive(id) {
      if (id === lastArrive) return;
      lastArrive = id;
      if (id !== 'home') sound.chime();
      visit(id);
    },
    onPick: (id) => openCase(id),
    onHover(id) {
      canvas.style.cursor = id ? 'pointer' : '';
      labelButtons.forEach((b, k) => b.classList.toggle('on', k === id));
    },
    onNear(id) {
      const go = $('#drive-go');
      go.hidden = !id;
      if (!id) return;
      visit(id);
      go.dataset.to = id;
      go.textContent = `Enter: ${chapters.find((c) => c.id === id).place.toLowerCase()}`;
      sound.chime();
    },
    onFrame({ screenOf, field, mode, route, car, pos }) {
      sound.motor(mode === 'drive' ? Math.abs(car.speed) / 36 : null);
      sound.ambience({ thrust: mode === 'approach' ? 0 : field.flyer.userData.thrust, rain: engine.weather === 'rain' });
      sound.reversing(mode === 'drive' && car.speed < -1.5);
      if (mode === 'drive') challengeTick(pos);
      const show = (mode === 'drive' && car.near === 'workshop') ||
        (mode === 'tour' && ((route.to === 'workshop' && route.k > 0.85) || (route.from === 'workshop' && route.k < 0.15)));
      if (show !== labelsOn) { labelsOn = show; labels.classList.toggle('on', show); }
      if (!show) return;
      for (const s of field.pickables) {
        const { x, y } = screenOf(s);
        labelButtons.get(s.id).style.transform = `translate(${x}px,${y}px) translate(-50%,-35%)`;
      }
    },
  });
  buildLabels(MINI_IDS);
  const now = chennaiTime();
  if (now !== 'dusk') { engine.setTime(now); $('#t-time').textContent = now[0].toUpperCase() + now.slice(1); }
  if (now === 'night') stamp('night');
  chennaiWeather().then((w) => w !== 'clear' && engine.setWeather(w));
  if (import.meta.env.DEV) window.__engine = engine;
  document.documentElement.classList.add('ready');
  onScroll();
}

/* scroll drives the camera */
function onScroll() {
  const vh = innerHeight, mid = scrollY + vh / 2;
  const sheetBox = sheet.getBoundingClientRect(), land = landing.getBoundingClientRect();
  const covered = sheetBox.top <= 0 && sheetBox.bottom >= vh;
  const inLanding = land.top < vh;
  const span = land.height - vh;
  const k = inLanding ? Math.min(1, Math.max(0, -land.top / span)) : 0;
  const touch = Math.min(1, k / 0.72);
  landing.style.setProperty('--hud-show', Math.min(1, Math.max(0, 1 - (k - 0.66) / 0.14)));
  landing.style.setProperty('--card', Math.min(1, Math.max(0, (k - 0.7) / 0.18)));
  landing.classList.toggle('arrived', k > 0.78);
  $('#hud-alt').textContent = Math.round((1 - touch * touch * (3 - 2 * touch)) * 480 / 10) * 10;
  $('#hud-spd').textContent = Math.round(142 - touch * 12);
  $('#hud-msg').textContent = touch > 0.97 ? 'TOUCHDOWN' : touch > 0.8 ? 'FLARE' : 'RUNWAY 09';
  $('#fpv').setAttribute('transform', `translate(0 ${58 - touch * 52})`);
  document.documentElement.classList.toggle('on-sheet', sheetBox.top < 90 && land.top > 90);
  $('#hud').setAttribute('viewBox', narrow.matches ? '-320 -250 640 500' : '-400 -250 800 500');
  if (!engine) return;
  engine.setVisible(!covered && engine.mode !== 'drive' ? true : engine.mode === 'drive');
  if (engine.mode === 'drive') return;
  if (inLanding) return engine.setApproach(touch, Math.min(1, Math.max(0, (k - 0.72) / 0.28)));
  if (sheetBox.top < vh * 0.2) return engine.setRoute('elsewhere', 'elsewhere', 0);

  // between chapter centres, with a rest at each end
  // on phones the words sit low in a tall section, so the camera arrives later
  const centres = chapterEls.map((el, n) => el.offsetTop + (narrow.matches && n ? vh * 1.05 : vh / 2));
  let i = 0;
  while (i < centres.length - 2 && mid > centres[i + 1]) i++;
  const raw = (mid - centres[i]) / (centres[i + 1] - centres[i]);
  const t = Math.min(1, Math.max(0, (raw - 0.18) / 0.64));
  engine.setRoute(chapterEls[i].dataset.shot, chapterEls[i + 1].dataset.shot, t);
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* ---------- tools ---------- */
const times = ['dusk', 'day', 'night'];
$('#t-time').addEventListener('click', (e) => {
  if (!engine) return;
  const next = times[(times.indexOf(engine.time) + 1) % 3];
  engine.setTime(next);
  e.target.textContent = next[0].toUpperCase() + next.slice(1);
  if (next === 'night') stamp('night');
});
$('#t-sound').addEventListener('click', (e) => {
  const on = sound.toggle();
  e.target.textContent = on ? 'Sound on' : 'Sound off';
  e.target.setAttribute('aria-pressed', on);
});

/* ---------- driving ---------- */
const ui = $('#drive-ui');
let returnY = 0;
function startDrive() {
  if (!engine) return;
  returnY = scrollY;
  document.documentElement.classList.add('driving', 'locked');
  ui.hidden = false;
  engine.setVisible(true);
  engine.startDrive();
  $('#drive-exit').focus({ preventScroll: true });
}
function stopDrive(to) {
  if (chal) { chal = null; engine.setMarker(null); $('#chal-hud').hidden = true; $('#chal-go').textContent = 'Turnaround challenge'; }
  if (tiltOn) $('#tilt').click();
  document.documentElement.classList.remove('driving', 'locked');
  ui.hidden = true;
  engine.stopDrive();
  if (to) document.getElementById(to).scrollIntoView({ behavior: 'auto' });
  else scrollTo({ top: returnY, behavior: 'instant' });
  onScroll();
}
$('#t-drive').addEventListener('click', startDrive);
$('#drive-exit').addEventListener('click', () => stopDrive());
$('#drive-go').addEventListener('click', (e) => stopDrive(e.currentTarget.dataset.to));
const DRIVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift'];
addEventListener('keydown', (e) => {
  if (!engine || engine.mode !== 'drive' || dialog.open) return;
  const k = e.key.toLowerCase();
  if (DRIVE_KEYS.includes(k)) { engine.keys.add(k); e.preventDefault(); }
  else if (k === 'c' && !e.repeat) engine.toggleView();
  else if (k === 'h' && !e.repeat) { sound.horn(); engine.horn(); }
  else if (k === 'escape') stopDrive();
  else if (k === 'enter' && engine.near && !e.target.closest('button')) stopDrive(engine.near);
});
addEventListener('keyup', (e) => engine?.keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => engine?.keys.clear());

/* ---------- the turnaround challenge: four jobs around the apron against a 60 second clock ---------- */
const JOBS = [
  ['Pick up the bags at the terminal', 8, -29],
  ['Load them into the hold', -26, 16],
  ['Fetch the tow bar from the hangar', -68, -16],
  ['Hook up at the nose for pushback', 2, 24],
];
const LIMIT = 60;
let chal = null; // { step, start }
function setJob() {
  const [task, x, z] = JOBS[chal.step];
  engine.setMarker(x, z);
  $('#chal-step').textContent = `Job ${chal.step + 1} of ${JOBS.length}`;
  $('#chal-task').textContent = task;
}
function startChallenge() {
  chal = { step: 0, start: performance.now() };
  $('#chal-hud').hidden = false; $('#chal-go').textContent = 'Restart';
  setJob(); sound.chime();
  $('#drive-exit').focus({ preventScroll: true });
}
function endChallenge(done) {
  const secs = (performance.now() - chal.start) / 1000, best = store('turnaround-best');
  engine.setMarker(null);
  $('#chal-go').textContent = 'Try again';
  if (done) {
    const record = !best || secs < best;
    if (record) store('turnaround-best', secs);
    $('#chal-time').textContent = secs.toFixed(1);
    $('#chal-step').textContent = record ? 'New best' : `Best ${best.toFixed(1)}`;
    $('#chal-task').textContent = 'Turned around. Cleared for pushback.';
    stamp('ramp'); if (secs < 40) stamp('fast');
  } else {
    $('#chal-time').textContent = '0.0';
    $('#chal-step').textContent = `${chal.step} of ${JOBS.length} done`;
    $('#chal-task').textContent = 'Time is up. The flight left without you.';
  }
  chal = null;
}
function challengeTick(pos) {
  if (!chal) return;
  const left = LIMIT - (performance.now() - chal.start) / 1000;
  $('#chal-time').textContent = Math.max(0, left).toFixed(1);
  if (left <= 0) return endChallenge(false);
  const [, x, z] = JOBS[chal.step];
  if (Math.hypot(pos.x - x, pos.z - z) < 7.5) {
    chal.step++; sound.chime();
    if (chal.step === JOBS.length) return endChallenge(true);
    setJob();
  }
}
$('#chal-go').addEventListener('click', startChallenge);

/* ---------- tilt to steer, on phones that have the sensor ---------- */
let tiltOn = false, tiltZero = null;
function onTilt(e) {
  if (!engine || e.gamma == null) return;
  const landscape = Math.abs(screen.orientation?.angle ?? window.orientation ?? 0) === 90;
  const side = landscape ? e.beta : e.gamma, lean = landscape ? e.gamma : e.beta;
  if (tiltZero == null) tiltZero = lean;
  const c = (v) => Math.max(-1, Math.min(1, v));
  engine.stick.x = c(side / 28) * (landscape && (screen.orientation?.angle ?? window.orientation) < 0 ? -1 : 1);
  engine.stick.y = c((lean - tiltZero) / 22);
}
if ('DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
  $('#tilt').hidden = false;
  $('#tilt').addEventListener('click', async (e) => {
    if (!tiltOn && typeof DeviceOrientationEvent.requestPermission === 'function') {
      // iPhones ask the visitor first; nothing is read unless they allow it
      try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch { return; }
    }
    tiltOn = !tiltOn; tiltZero = null;
    if (tiltOn) addEventListener('deviceorientation', onTilt);
    else { removeEventListener('deviceorientation', onTilt); engine.stick.x = engine.stick.y = 0; }
    e.target.textContent = tiltOn ? 'Tilt on: hold level to stop' : 'Tilt to steer';
    e.target.setAttribute('aria-pressed', tiltOn);
  });
}

const pad = $('#pad'), knob = $('i', pad);
let padId = null;
function movePad(e) {
  const r = pad.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  engine.stick.x = x; engine.stick.y = y;
  knob.style.transform = `translate(${x * 38}px, ${y * 38}px)`;
}
pad.addEventListener('pointerdown', (e) => { padId = e.pointerId; pad.setPointerCapture(padId); movePad(e); });
pad.addEventListener('pointermove', (e) => { if (e.pointerId === padId) movePad(e); });
const dropPad = () => { padId = null; if (engine) engine.stick.x = engine.stick.y = 0; knob.style.transform = ''; };
pad.addEventListener('pointerup', dropPad);
pad.addEventListener('pointercancel', dropPad);

/* ---------- start ---------- */
if (location.hash.startsWith('#p/')) openCase(location.hash.slice(3), false);
addEventListener('hashchange', () => { if (location.hash.startsWith('#p/')) openCase(location.hash.slice(3), false); });

start3D().catch((err) => {
  console.warn('3D unavailable, showing the still version.', err);
  document.documentElement.classList.add('no3d', 'ready');
});
onScroll();
