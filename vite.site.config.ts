// Build for the public website (Cloudflare Pages).
//
//   npm run build:site   ->  dist/index.html       landing page (site/home.html)
//                            dist/simulator.html   the simulator (index.html)
//
// The plain `npm run dev` / `npm run build` are unchanged and still open the simulator at /.
import { defineConfig } from 'vite';
import { renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = __dirname;
const out = resolve(root, 'dist');

export default defineConfig({
  base: '/',
  build: {
    outDir: out,
    emptyOutDir: true,
    rollupOptions: {
      input: {
        simulator: resolve(root, 'index.html'),
        home: resolve(root, 'site/home.html'),
      },
    },
  },
  plugins: [
    {
      name: 'site-layout',
      // Give the simulator a way back to the website without touching index.html.
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          if (!ctx.filename.endsWith('/index.html') || ctx.filename.includes('/site/')) return html;
          return html.replace(
            '<body>',
            '<body>\n<a href="/" class="tek-home">&larr; Home</a>',
          );
        },
      },
      // The landing page becomes / and the simulator becomes /simulator.
      closeBundle() {
        renameSync(resolve(out, 'index.html'), resolve(out, 'simulator.html'));
        renameSync(resolve(out, 'site/home.html'), resolve(out, 'index.html'));
        rmSync(resolve(out, 'site'), { recursive: true, force: true });
      },
    },
  ],
});
