import './style.css';
import { projects, featured, categories, chapters } from './content.js';
import { esc } from './render.js';
import { createSound } from './sound.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const catName = Object.fromEntries(categories.map(([id, n]) => [id, n]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 760px), (max-aspect-ratio: 85/100)');
const sound = createSound();

/* ---------- case study dialog ---------- */
const dialog = $('#case');
let opener = null;

function openCase(id, push = true) {
  const p = byId[id];
  if (!p) return;
  const f = featured.find((x) => x.id === id);
  const role = f?.role ?? (p.kind === 'Client'
    ? 'Direction and delivery for the client. Code written with AI tools.'
    : 'Idea, direction, feedback and testing. Code written with AI tools.');
  const block = (h, t) => `<div><h4>${h}</h4><p>${esc(t)}</p></div>`;
  $('#case-body').innerHTML = `
    ${p.shot ? `<img class="case-shot" src="shots/${p.shot}.jpg" alt="Screenshot of ${esc(p.name)}">` : '<div class="case-none">No public preview for this one yet.</div>'}
    ${id === 'verdance' ? '<div class="case-more"><img src="shots/verdance-2.jpg" alt="Gliding in Verdance"><img src="shots/verdance-3.jpg" alt="The view from a ridge in Verdance"></div>' : ''}
    <div class="case-main">
      <p class="feat-meta">${esc(catName[p.cat])} / ${esc(p.kind)} / ${esc(p.status)}</p>
      <h3 id="case-title">${esc(p.name)}</h3>
      <p class="case-line">${esc(f?.headline ?? p.line)}</p>
      <p class="case-links">
        ${p.url ? `<a class="act solid" href="${p.url}" target="_blank" rel="noopener">${p.cat === 'film' ? 'Watch' : 'Visit live'}</a>` : ''}
        ${p.repo ? `<a class="act" href="${p.repo}" target="_blank" rel="noopener">Code on GitHub</a>` : ''}
        ${!p.url && !p.repo ? '<span class="private">Not public. Ask me for a walkthrough.</span>' : ''}
      </p>
      <div class="case-grid">
        ${f ? block('The problem', f.problem) + block('What got built', f.built) : block('What it is', p.line)}
        ${block('My part', role)}
        ${f ? block('Where it stands', f.result) : ''}
        ${block('Made with', p.tech)}
      </div>
    </div>`;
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
document.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) openCase(b.dataset.open); });

/* ---------- archive: filter, search, view, hover preview ---------- */
const tiles = $$('.tile');
let filter = 'all';
function applyFilter() {
  const q = $('#q').value.trim().toLowerCase();
  let n = 0;
  for (const t of tiles) {
    const show = (filter === 'all' || t.dataset.cat === filter) && (!q || t.dataset.search.includes(q));
    t.hidden = !show;
    if (show) n++;
  }
  const about = categories.find(([id]) => id === filter)?.[2] ?? '';
  $('#result').textContent = n ? `${n} ${n === 1 ? 'project' : 'projects'}. ${about}` : 'Nothing matches. Try another word or choose Everything.';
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

async function start3D() {
  const [{ createEngine }, { MINI_IDS }] = await Promise.all([import('./world/engine.js'), import('./world/airfield.js')]);
  await Promise.race([Promise.all([document.fonts.load('700 40px Satoshi'), document.fonts.load('600 20px Mono')]), new Promise((r) => setTimeout(r, 1500))]);
  let labelsOn = false;
  engine = createEngine(canvas, {
    reduced,
    onArrive(id) {
      if (id === lastArrive) return;
      lastArrive = id;
      if (id !== 'home') sound.chime();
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
      go.dataset.to = id;
      go.textContent = `Enter: ${chapters.find((c) => c.id === id).place.toLowerCase()}`;
      sound.chime();
    },
    onFrame({ screenOf, field, mode, route, car }) {
      sound.motor(mode === 'drive' ? Math.abs(car.speed) / 36 : null);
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
