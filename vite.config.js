import { defineConfig } from 'vite';
import { renderPage } from './src/render.js';
import { extraFiles } from './src/pages.js';

export default defineConfig({
  base: './',
  // node_modules is shared with a sibling project, so keep the cache local
  cacheDir: '.vite',
  plugins: [{
    name: 'prerender',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let out = html;
        for (const [k, v] of Object.entries(renderPage())) out = out.split(k).join(v);
        return out;
      },
    },
    // the project pages, CV, sitemap and robots file: served live in development, written out on build
    configureServer(server) {
      // the config already imports pages.js, and Vite restarts the server when it or content.js change
      server.middlewares.use((req, res, next) => {
        const url = req.url.split('?')[0];
        let hit;
        try { hit = extraFiles().find(([f]) => url === '/' + f || url === '/' + f.replace(/index\.html$/, '')); } catch (e) { return next(e); }
        if (!hit) return next();
        res.setHeader('Content-Type', hit[0].endsWith('.html') ? 'text/html' : hit[0].endsWith('.xml') ? 'application/xml' : 'text/plain');
        res.end(hit[1]);
      });
    },
    generateBundle() {
      for (const [fileName, source] of extraFiles()) this.emitFile({ type: 'asset', fileName, source });
    },
    handleHotUpdate({ file, server }) {
      if (/(content|render)\.js$/.test(file)) server.ws.send({ type: 'full-reload' });
    },
  }, {
    // the 3D chunks are imported only once the page script has run; naming them in the HTML
    // lets a phone start downloading them in parallel with the page script and the fonts
    name: 'preload-3d',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const files = Object.values(ctx.bundle || {}).filter((c) => c.type === 'chunk' && c.isDynamicEntry).flatMap((c) => [c.fileName, ...c.imports]);
        const links = [...new Set(files)].filter((f) => !html.includes(f)).map((f) => `<link rel="modulepreload" crossorigin href="./${f}">`).join('');
        return html.replace('</head>', links + '</head>');
      },
    },
  }],
  build: { chunkSizeWarningLimit: 900 },
  server: { fs: { allow: ['..'] } },
});
