import { defineConfig } from 'vite';
import { renderPage } from './src/render.js';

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
    handleHotUpdate({ file, server }) {
      if (/(content|render)\.js$/.test(file)) server.ws.send({ type: 'full-reload' });
    },
  }],
  build: { chunkSizeWarningLimit: 900 },
  server: { fs: { allow: ['..'] } },
});
