// Static HTML from content.js, injected at build time so the words exist without JavaScript.
import { me, chapters, countries, categories, projects, featured, capabilities, certificates, ventures } from './content.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const catName = Object.fromEntries(categories.map(([id, n]) => [id, n]));
const count = (cat) => projects.filter((p) => p.cat === cat).length;

const chapterHTML = (c, i) => `
<section class="ch pass" id="${c.id}" data-shot="${c.id}" aria-labelledby="h-${c.id}">
  <div class="ch-text">
    <p class="ch-meta"><span>${esc(c.stand)}</span><span>${esc(c.place)}</span><span>${esc(c.when)}</span></p>
    <h2 id="h-${c.id}">${esc(c.title)}</h2>
    <p class="ch-role">${esc(c.role)}</p>
    <p>${esc(c.text)}</p>
    ${c.facts.length ? `<ul class="ch-facts">${c.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    ${c.id === 'workshop' ? `<p><a class="act solid" href="#work">Open all ${projects.length} projects</a></p>` : ''}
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
<li class="tile" data-cat="${p.cat}" data-kind="${p.kind}" data-search="${esc([p.name, p.line, p.tech, p.kind, p.status, catName[p.cat]].join(' ').toLowerCase())}">
  <button data-open="${p.id}">
    <span class="tile-img">${p.shot
      ? `<img src="shots/${p.shot}.jpg" alt="" loading="lazy" width="640" height="400">`
      : `<span class="noshot"><b>${esc(p.name)}</b><i>No public preview</i></span>`}</span>
    <span class="tile-name">${esc(p.name)}</span>
    <span class="tile-line">${esc(p.line)}</span>
    <span class="tile-tags"><span>${esc(p.kind)}</span><span class="st st-${p.status.replace(/\s/g, '').toLowerCase()}">${esc(p.status)}</span></span>
  </button>
</li>`;

const career = [
  ['2026 to now', 'Member Technical Administrator', 'Brilliant Care, Chennai, hybrid'],
  ['2024 to 2026', 'Resolution Coordinator', 'Groupon, India, hybrid'],
  ['2022 to 2024', 'Officer, Airport Operations and Customer Service', 'IndiGo, Chennai Airport'],
  ['2021 to 2022', 'Subject Matter Expert Intern', 'FreeCo, Chennai'],
  ['2018 to 2022', 'B.E. Aeronautical Engineering, 7.5 GPA', 'Apollo Engineering College, Chennai'],
];

export function renderPage() {
  return {
    '<!--chapters-->': chapters.map(chapterHTML).join(''),
    '<!--featured-->': featured.map(featureHTML).join(''),
    '<!--filters-->': `<button aria-pressed="true" data-filter="all">Everything <sup>${projects.length}</sup></button>` +
      categories.map(([id, n]) => `<button aria-pressed="false" data-filter="${id}">${esc(n)} <sup>${count(id)}</sup></button>`).join(''),
    '<!--tiles-->': projects.map(tileHTML).join(''),
    '<!--ventures-->': ventures.map(([n, d, u, tag]) => `
      <li><a href="${u}" target="_blank" rel="noopener"><span class="v-name">${esc(n)}</span><span class="v-desc">${esc(d)}</span><span class="v-tag">${esc(tag)}</span></a></li>`).join(''),
    '<!--capabilities-->': capabilities.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join(''),
    '<!--career-->': career.map(([w, t, o]) => `<li><span>${w}</span><b>${esc(t)}</b><em>${esc(o)}</em></li>`).join(''),
    '<!--certs-->': certificates.map(esc).join(', '),
    '<!--places-->': countries.map(([id, n]) => `<figure><img src="me/${id}.jpg" alt="Afthab in ${esc(n)}" loading="lazy"><figcaption>${esc(n)}</figcaption></figure>`).join(''),
    '<!--links-->': me.links.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join(''),
    '<!--email-->': me.email,
    '<!--intro-->': esc(me.intro),
    '<!--line-->': esc(me.line),
    '<!--count-->': String(projects.length),
  };
}
