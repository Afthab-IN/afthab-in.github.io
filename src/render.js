// Static HTML from content.js, injected at build time so the words exist without JavaScript.
import { ICONS, TOOL_ICONS } from './logos.js';
import { LAND_BITS, MAP } from './land-grid.js';
import { me, chapters, countries, overland, travelStats, travelWays, categories, projects, featured, capabilities, toolbox, certificates, ventures, MAIN, GALLERY, QUOTES, NOTES, SITE, ANALYTICS, CLIPS } from './content.js';

// A dot map of the region, drawn once at build time: land as dots, dashed flights out of
// Chennai, the overland loop as a solid line and a numbered pin for each country.
const travelMap = () => {
  const { lon0: LON0, lon1: LON1, lat0: LAT0, lat1: LAT1, step, cols, rows } = MAP, K = Math.cos(18 * Math.PI / 180), S = 10;
  const X = (lon) => +((lon - LON0) * K * S).toFixed(1), Y = (lat) => +((LAT1 - lat) * S).toFixed(1);
  const W = X(LON1), H = Y(LAT0);
  const bytes = Uint8Array.from(atob(LAND_BITS), (c) => c.charCodeAt(0));
  let dots = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    if (bytes[i >> 3] & (128 >> (i & 7))) dots += `M${X(LON0 + (c + 0.5) * step)} ${Y(LAT1 - (r + 0.5) * step)}h0`;
  }
  const [hy, hx] = countries[0][4];
  const home = [X(hx), Y(hy)];
  const OVERLAND = new Set(['la', 'kh']);
  const arcs = countries.slice(1).filter(([id]) => !OVERLAND.has(id)).map(([, , , , [la, lo]]) => {
    const [x, y] = [X(lo), Y(la)], mx = (home[0] + x) / 2, my = (home[1] + y) / 2;
    const dx = x - home[0], dy = y - home[1], len = Math.hypot(dx, dy) || 1, bend = Math.min(80, len * 0.22);
    return `M${home[0]} ${home[1]}Q${(mx - dy / len * bend).toFixed(1)} ${(my + dx / len * bend).toFixed(1)} ${x} ${y}`;
  }).join('');
  const loop = overland.map(([la, lo], k) => `${k ? 'L' : 'M'}${X(lo)} ${Y(la)}`).join('');
  // label nudges where pins sit close together
  const NUDGE = { hk: [16, -4], mo: [-16, 10], th: [-16, 4], kh: [16, 6], my: [-16, 4], sg: [14, 10], la: [16, -6] };
  const pins = countries.map(([id, name, , , [la, lo]], k) => {
    const [x, y] = [X(lo), Y(la)], [nx, ny] = NUDGE[id] ?? [16, 5];
    const label = k ? String(k).padStart(2, '0') : 'Home';
    return `<g class="tr-pin${k ? '' : ' home'}"><title>${esc(name)}</title><circle cx="${x}" cy="${y}" r="${k ? 5 : 7}"/><text x="${x + nx}" y="${y + ny}" text-anchor="${nx < 0 ? 'end' : 'start'}">${label}</text></g>`;
  }).join('');
  return `<svg viewBox="-20 -10 ${W + 40} ${H + 20}" role="img" aria-label="Map of the twelve countries, with flights from Chennai and the overland loop through Thailand, Laos and Cambodia">
<path class="tr-land" d="${dots}"/><path class="tr-fly" d="${arcs}"/><path class="tr-loop" d="${loop}"/>${pins}</svg>`;
};

// the marks above each toolbox entry: one-colour brand logos, or a letter badge
// wordmark logos fill only a thin strip of their square, so they are drawn larger
const WIDE = new Set(['webgl', 'opengl', 'gsap', 'zoho', 'zoom']);
const toolIcons = (name) => {
  const v = TOOL_ICONS[name];
  if (!v) return '';
  const inner = Array.isArray(v)
    ? v.map((k) => `<svg${WIDE.has(k) ? ' class="wide"' : ''} viewBox="0 0 24 24" role="img" aria-label="${esc(ICONS[k].title)}"><path d="${ICONS[k].d}"/></svg>`).join('')
    : `<i class="tb-badge" aria-hidden="true">${esc(v)}</i>`;
  return `<span class="tb-ic">${inner}</span>`;
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const catName = Object.fromEntries(categories.map(([id, n]) => [id, n]));
const top = projects.filter((p) => MAIN.includes(p.id));
const rest = projects.filter((p) => !MAIN.includes(p.id));
const count = (cat) => top.filter((p) => p.cat === cat).length;
const searchText = (p) => esc([p.name, p.line, p.tech, p.kind, p.status, catName[p.cat]].join(' ').toLowerCase());

const chapterHTML = (c, i) => `
<section class="ch pass" id="${c.id}" data-shot="${c.id}" aria-labelledby="h-${c.id}">
  <div class="ch-text">
    <p class="ch-meta"><span>${esc(c.stand)}</span><span>${esc(c.place)}</span><span>${esc(c.when)}</span></p>
    <h2 id="h-${c.id}">${esc(c.title)}</h2>
    <p class="ch-role">${esc(c.role)}</p>
    <p>${esc(c.text)}</p>
    ${c.facts.length ? `<ul class="ch-facts">${c.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    ${c.id === 'workshop' ? `<p><a class="act solid" href="#work">See the work</a></p>` : ''}
    ${c.id === 'elsewhere' ? `<p><a class="act" href="#places">See the places</a></p>` : ''}
  </div>
  <p class="ch-num" aria-hidden="true">${i + 1}</p>
</section>`;

const featureHTML = (f, i) => {
  const p = byId[f.id];
  return `
<article class="feat">
  <button class="feat-shot" data-open="${p.id}" aria-label="Open case study: ${esc(p.name)}">
    <img src="shots/${p.shot}.jpg" alt="Screenshot of ${esc(p.name)}" loading="lazy" width="1280" height="800">
  </button>
  <div class="feat-text">
    <p class="feat-meta">${String(i + 1).padStart(2, '0')} / ${esc(catName[p.cat])} / ${esc(p.status)}</p>
    <h3>${esc(p.name)}</h3>
    <p class="feat-line">${esc(f.headline)}</p>
    <p class="feat-body">${esc(f.built)}</p>
    <p class="feat-links"><button class="act solid" data-open="${p.id}">Read the case</button>${p.url ? `<a class="act" href="${p.url}" target="_blank" rel="noopener">Visit live</a>` : ''}</p>
  </div>
</article>`;
};

export const tileHTML = (p) => `
<li class="tile" data-cat="${p.cat}" data-kind="${p.kind}" data-search="${searchText(p)}"${CLIPS.includes(p.shot) ? ` data-clip="clips/${p.shot}.mp4"` : ''}>
  <button data-open="${p.id}">
    <span class="tile-img">${p.shot
      ? `<img src="shots/t/${p.shot}.webp" alt="" loading="lazy" decoding="async" width="720" height="450">`
      : `<span class="noshot"><b>${esc(p.name)}</b><i>No public preview</i></span>`}</span>
    <span class="tile-name">${esc(p.name)}</span>
    <span class="tile-line">${esc(p.line)}</span>
    <span class="tile-tags"><span>${esc(p.kind)}</span><span class="st st-${p.status.replace(/\s/g, '').toLowerCase()}">${esc(p.status)}</span></span>
  </button>
</li>`;

const rowHTML = (p) => `
<li class="row" data-cat="${p.cat}" data-search="${searchText(p)}">
  <button data-open="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.line)}</span><em>${esc(p.kind)} / <i class="st st-${p.status.replace(/\s/g, '').toLowerCase()}">${esc(p.status)}</i></em></button>
</li>`;

export const career = [
  ['2026 to now', 'Member Technical Administrator', 'Brilliant Care, Chennai, hybrid'],
  ['2024 to 2026', 'Resolution Coordinator', 'Groupon, India, hybrid'],
  ['2022 to 2024', 'Officer, Airport Operations and Customer Service', 'IndiGo, Chennai Airport'],
  ['2021 to 2022', 'Subject Matter Expert Intern', 'FreeCo, Chennai'],
  ['2018 to 2022', 'B.E. Aeronautical Engineering, 7.5 GPA', 'Apollo Engineering College, Chennai'],
];

/* ---------- one project: shared by the pop-up panel and the project's own page ---------- */
// more real captures of the same project: each figure grows in proportion to its shape, so a mixed row is one height and full width
function gallery(p, root) {
  const list = GALLERY[p.shot];
  if (!list) return '';
  const what = { wide: 'further down the page', phone: 'on a phone' }, shape = { wide: 1.6, phone: 390 / 844 };
  return `<div class="case-more">${list.map(([file, kind, title]) => `<figure style="--a:${shape[kind].toFixed(3)}"><img src="${root}shots/${file}.jpg" alt="${esc(title ? `A still from ${title}` : `${p.name} ${what[kind]}`)}" loading="lazy" decoding="async">${title ? '' : `<figcaption>${kind === 'phone' ? 'Phone' : 'Scrolled'}</figcaption>`}</figure>`).join('')}</div>`;
}

export function caseHTML(p, { root = '', page = false } = {}) {
  const f = featured.find((x) => x.id === p.id), n = NOTES[p.id], q = QUOTES[p.id];
  const role = f?.role ?? (p.kind === 'Client'
    ? 'Direction, design and delivery for the client, built with AI-assisted development.'
    : 'Idea, design, AI-assisted development and testing.');
  const block = (h, t) => `<div><h4>${h}</h4><p>${esc(t)}</p></div>`;
  const H = page ? 'h1' : 'h3';
  return `
    ${p.shot ? `<img class="case-shot" src="${root}shots/${p.shot}.jpg" alt="Screenshot of ${esc(p.name)}">` : '<div class="case-none">No public preview for this one yet.</div>'}
    ${gallery(p, root)}
    <div class="case-main">
      <p class="feat-meta">${esc(catName[p.cat])} / ${esc(p.kind)} / ${esc(p.status)}</p>
      <${H} id="case-title">${esc(p.name)}</${H}>
      <p class="case-line">${esc(f?.headline ?? p.line)}</p>
      <p class="case-links">
        ${p.url ? `<a class="act solid" href="${p.url}" target="_blank" rel="noopener">${p.cat === 'film' ? 'Watch' : 'Visit live'}</a>` : ''}
        ${p.repo ? `<a class="act" href="${p.repo}" target="_blank" rel="noopener">Code on GitHub</a>` : ''}
        ${!p.url && !p.repo ? '<span class="private">Not public. Ask me for a walkthrough.</span>' : ''}
        ${page ? `<a class="act" href="${root}#p/${p.id}">See it in the airport</a>` : `<button class="act" data-share="${p.id}">Copy link</button>`}
      </p>
      <div class="case-grid">
        ${f ? block('The problem', f.problem) + block('What got built', f.built) : block('What it is', p.line)}
        ${block('My part', role)}
        ${f ? block('Where it stands', f.result) : ''}
        ${block('Made with', p.tech)}
      </div>
      ${n ? `<div class="case-notes"><h4>How it was made</h4><dl>
        <div><dt>The hard part</dt><dd>${esc(n.hard)}</dd></div>
        <div><dt>Me and the AI</dt><dd>${esc(n.split)}</dd></div>
        <div><dt>What is next</dt><dd>${esc(n.next)}</dd></div></dl></div>` : ''}
      ${q ? `<figure class="case-quote"><blockquote>${esc(q.text)}</blockquote><figcaption>${esc(q.who)}</figcaption></figure>` : ''}
    </div>`;
}

export const pageURL = (id) => `${SITE}/p/${id}/`;

export function renderPage() {
  return {
    '<!--chapters-->': chapters.map(chapterHTML).join(''),
    '<!--featured-->': featured.map(featureHTML).join(''),
    '<!--filters-->': `<button aria-pressed="true" data-filter="all">Everything <sup>${top.length}</sup></button>` +
      categories.filter(([id]) => count(id)).map(([id, n]) => `<button aria-pressed="false" data-filter="${id}">${esc(n)} <sup>${count(id)}</sup></button>`).join(''),
    '<!--tiles-->': top.map(tileHTML).join(''),
    '<!--more-->': rest.map(rowHTML).join(''),
    '<!--more-count-->': String(rest.length),
    '<!--ventures-->': ventures.map(([n, d, u, tag]) => `
      <li><a href="${u}" target="_blank" rel="noopener"><span class="v-name">${esc(n)}</span><span class="v-desc">${esc(d)}</span><span class="v-tag">${esc(tag)}</span></a></li>`).join(''),
    '<!--capabilities-->': capabilities.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join(''),
    '<!--career-->': career.map(([w, t, o]) => `<li><span>${w}</span><b>${esc(t)}</b><em>${esc(o)}</em></li>`).join(''),
    '<!--toolbox-->': toolbox.map(([g, tools]) => `<div class="tb-group"><h4>${esc(g)}</h4><ul>${tools.map(([n, u]) => `<li>${toolIcons(n)}<b>${esc(n)}</b><span>${esc(u)}</span></li>`).join('')}</ul></div>`).join(''),
    '<!--certs-->': certificates.map(esc).join(', '),
    '<!--places-->': countries.map(([id, n, story, stops], k) => `<figure><img src="me/${id}.jpg" alt="Afthab in ${esc(n)}" loading="lazy"><figcaption><span class="tr-n">${k ? String(k).padStart(2, '0') : 'Home'}</span><b>${esc(n)}</b><p>${esc(story)}</p>${stops ? `<small>${esc(stops)}</small>` : ''}</figcaption></figure>`).join(''),
    '<!--travel-map-->': travelMap(),
    '<!--travel-stats-->': travelStats.map(([v, l]) => `<div><dt>${esc(v)}</dt><dd>${esc(l)}</dd></div>`).join(''),
    '<!--travel-ways-->': travelWays.map(([h, t, links]) => `<div><h4>${esc(h)}</h4><p>${esc(t)}${links.length ? ' ' + links.map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join(' and ') + '.' : ''}</p></div>`).join(''),
    '<!--links-->': me.links.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join(''),
    '<!--email-->': me.email,
    '<!--intro-->': esc(me.intro),
    '<!--line-->': esc(me.line),
    '<!--role-->': esc(me.role),
    '<!--count-->': String(top.length),
    '<!--site-->': SITE,
    '<!--analytics-->': ANALYTICS ? `<script data-goatcounter="https://${ANALYTICS}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` : '',
  };
}
