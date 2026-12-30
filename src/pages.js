// Pages written at build time beside the main one: a page per project (so a shared link has its own
// title and picture and search engines can list it), a printable CV, the sitemap and robots file.
import fs from 'node:fs';
import { projects, featured, me, MAIN, SITE, ANALYTICS, capabilities, toolbox, certificates, categories } from './content.js';
import { caseHTML, esc, career } from './render.js';

const LOGO = fs.readFileSync(new URL('../public/logo.svg', import.meta.url), 'utf8').replace(/<\?xml[^>]*>/, '');
const catName = Object.fromEntries(categories.map(([id, n]) => [id, n]));

// the base rules plus the case panel rules, lifted from the main stylesheet so both look the same
function baseCSS() {
  const css = fs.readFileSync(new URL('./style.css', import.meta.url), 'utf8').split('\n');
  const keep = (l, i) => i < 21 || /^\.(act|feat-meta|case-|private)/.test(l);
  return css.filter(keep).join('\n').replace(/margin-top: -48px;/, '');
}

const PAGE_CSS = `
body { background: var(--ink); }
.pg-top { display: flex; align-items: center; gap: 14px; padding: 18px var(--pad); font-weight: 700; font-size: 14px; }
.pg-top a { text-decoration: none; display: flex; align-items: center; gap: 12px; }
.pg-top svg { width: 36px; height: 36px; }
.pg-top nav { margin-left: auto; display: flex; gap: 22px; }
.pg { max-width: 1100px; margin: 0 auto 60px; background: #1a1220; }
.pg .case-main h1 { font: 800 clamp(40px, 6vw, 82px)/.92 var(--display); margin-bottom: 12px; }
.pg-next { display: flex; justify-content: space-between; gap: 20px; max-width: 1100px; margin: 0 auto 80px; padding: 0 var(--pad); font-weight: 700; }
.pg-next a { text-decoration: none; }
.pg-next span { display: block; font: 500 12px 'Mono', monospace; text-transform: uppercase; color: var(--amber); }
`;

const analytics = () => ANALYTICS ? `<script data-goatcounter="https://${ANALYTICS}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>` : '';

function shell({ title, description, path, image, body, css = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#121113">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/${image}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${path}">
<link rel="icon" type="image/svg+xml" href="/logo.svg">
<style>${baseCSS()}${PAGE_CSS}${css}</style>
</head>
<body>
${body}
${analytics()}
</body>
</html>`;
}

const top = () => `<header class="pg-top"><a href="/" aria-label="Syed Afthab, home">${LOGO}<span>Syed Afthab</span></a>
<nav><a href="/#work">All work</a><a href="/#hello">Contact</a></nav></header>`;

export function projectPage(p) {
  const f = featured.find((x) => x.id === p.id);
  const list = projects.filter((x) => MAIN.includes(x.id));
  const i = list.findIndex((x) => x.id === p.id);
  const prev = i >= 0 ? list[(i - 1 + list.length) % list.length] : null, next = i >= 0 ? list[(i + 1) % list.length] : null;
  return shell({
    title: `${p.name} · Syed Afthab`,
    description: `${f?.headline ?? p.line} ${catName[p.cat]}, ${p.kind.toLowerCase()}, ${p.status.toLowerCase()}.`,
    path: `/p/${p.id}/`,
    image: p.shot ? `shots/${p.shot}.jpg` : 'og.jpg',
    body: `${top()}<main class="pg">${caseHTML(p, { root: '/', page: true })}</main>
${prev ? `<nav class="pg-next" aria-label="More work"><a href="/p/${prev.id}/"><span>Previous</span>${esc(prev.name)}</a><a href="/p/${next.id}/"><span>Next</span>${esc(next.name)}</a></nav>` : ''}`,
  });
}

/* a one page CV: only what the public site already says */
const CV_CSS = `
html, body { background: #f4f1ec; color: #161216; }
.cv { max-width: 820px; margin: 0 auto; padding: 48px 40px 60px; background: #fff; }
.cv h1 { font: 800 54px/.95 var(--display); }
.cv .line { font: italic 21px 'Boska', Georgia, serif; margin: 6px 0 14px; }
.cv .contact { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 14px; margin-bottom: 22px; }
.cv h2 { font: 500 12px 'Mono', monospace; text-transform: uppercase; letter-spacing: .08em; color: #c2410c; border-top: 1.5px solid #161216; padding-top: 8px; margin: 22px 0 10px; }
.cv li { list-style: none; display: grid; grid-template-columns: 120px 1fr; gap: 4px 16px; font-size: 14.5px; margin-bottom: 7px; }
.cv li span { font: 500 12.5px 'Mono', monospace; padding-top: 2px; }
.cv li em { font-style: normal; opacity: .7; grid-column: 2; }
.cv p { font-size: 14.5px; }
.cv dl div { display: grid; grid-template-columns: 120px 1fr; gap: 16px; font-size: 14px; margin-bottom: 5px; }
.cv dt { font-weight: 700; }
.cv-tools { max-width: 820px; margin: 18px auto; display: flex; gap: 10px; padding: 0 10px; }
.cv-tools .act { color: #161216; }
@page { size: A4; margin: 12mm; }
@media print {
  html, body { background: #fff; } .cv-tools, .pg-top { display: none; } .cv { padding: 0; max-width: none; }
  /* fits one A4 page */
  .cv h1 { font-size: 40px; } .cv .line { font-size: 17px; margin: 2px 0 8px; } .cv .contact { font-size: 12px; margin-bottom: 10px; }
  .cv p, .cv li, .cv dl div { font-size: 12px; } .cv li span { font-size: 10.5px; }
  .cv li { grid-template-columns: 96px auto 1fr; gap: 0 12px; margin-bottom: 3px; } .cv li em { grid-column: auto; }
  .cv dl div { grid-template-columns: 96px 1fr; margin-bottom: 2px; } .cv h2 { margin: 12px 0 6px; padding-top: 5px; font-size: 10.5px; }
}
`;

export function cvPage() {
  const work = featured.map((f) => projects.find((p) => p.id === f.id)).filter(Boolean);
  return shell({
    title: 'Syed Afthab · CV',
    description: `${me.line} ${me.intro}`,
    path: '/cv/',
    image: 'og.jpg',
    css: CV_CSS,
    body: `<div class="cv-tools"><a class="act" href="/">Back to the site</a><a class="act" href="/cv.pdf" download>Download PDF</a></div>
<main class="cv">
  <h1>${esc(me.name)}</h1>
  <p class="line">${esc(me.role)}. ${esc(me.line)}</p>
  <p class="contact"><span>${esc(me.city)}</span><a href="mailto:${me.email}">${esc(me.email)}</a>${me.links.slice(0, 3).map(([n, u]) => `<a href="${u}">${esc(u.replace(/^https:\/\/(www\.)?/, ''))}</a>`).join('')}<a href="${SITE}">${esc(SITE.replace('https://', ''))}</a></p>
  <p>${esc(me.intro)}</p>
  <h2>Experience and education</h2>
  <ul>${career.map(([w, t, o]) => `<li><span>${esc(w)}</span><b>${esc(t)}</b><em>${esc(o)}</em></li>`).join('')}</ul>
  <h2>What I do</h2>
  <dl>${capabilities.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <h2>Toolbox</h2>
  <dl>${toolbox.map(([g, tools]) => `<div><dt>${esc(g)}</dt><dd>${tools.map(([n]) => esc(n)).join(', ')}</dd></div>`).join('')}</dl>
  <h2>Selected work</h2>
  <ul>${work.map((p) => `<li><span>${esc(p.status)}</span><b>${esc(p.name)}</b><em>${esc(featured.find((f) => f.id === p.id).headline)} ${p.url ? esc(p.url.replace(/^https:\/\/(www\.)?/, '')) : ''}</em></li>`).join('')}</ul>
  <h2>Aviation certificates</h2>
  <p>${certificates.map(esc).join(', ')}</p>
</main>`,
  });
}

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/cv/', ...MAIN.map((id) => `/p/${id}/`)].map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`;
export const robots = () => `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`;

// every file to write, as [path, contents]
export function extraFiles() {
  const files = projects.map((p) => [`p/${p.id}/index.html`, projectPage(p)]);
  files.push(['cv/index.html', cvPage()], ['sitemap.xml', sitemap()], ['robots.txt', robots()]);
  if (!SITE.endsWith('.github.io')) files.push(['CNAME', SITE.replace(/^https?:\/\//, '') + '\n']);
  return files;
}
