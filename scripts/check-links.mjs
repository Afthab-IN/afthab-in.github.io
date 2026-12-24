// Checks that every project marked Live (or with a public link) still answers. Run weekly by GitHub Actions.
// Usage: node scripts/check-links.mjs   Exits 1 and prints a list if any link is down.
import { projects, MAIN, me } from '../src/content.js';

const links = [
  ...projects.filter((p) => MAIN.includes(p.id) && p.url).map((p) => [p.name, p.url]),
  ...me.links.filter(([, u]) => !/linkedin|instagram/.test(u)), // these two refuse automated visits even when up
];
const check = async ([name, url]) => {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      if (r.ok) return null;
      if (attempt) return `${name}: HTTP ${r.status} ${url}`;
    } catch (e) { if (attempt) return `${name}: ${e.cause?.code || e.name} ${url}`; }
  }
};
const bad = (await Promise.all(links.map(check))).filter(Boolean);
console.log(`${links.length - bad.length} of ${links.length} links answer.`);
if (bad.length) { console.log(bad.map((b) => '- ' + b).join('\n')); process.exit(1); }
