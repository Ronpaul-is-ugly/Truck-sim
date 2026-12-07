// Builds the anatomical air brake preview as ONE self-contained HTML file (JS + CSS inlined), for sharing
// as a preview before it is wired into the simulator:
//   npx vite build --config vite.anatomy.config.ts   ->  dist-anatomy/air-brakes.html
//   ANATOMY=aftertreatment npx vite build --config vite.anatomy.config.ts   ->  dist-anatomy/aftertreatment.html
// In `npm run dev` the page is at /anatomy/air-brakes.html. It is not part of the website build.
import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';

const PAGE = process.env.ANATOMY || 'air-brakes';

const inline = (): Plugin => ({
  name: 'inline-single-file',
  enforce: 'post',
  generateBundle(_o, bundle) {
    const html = Object.values(bundle).find((b) => b.fileName.endsWith('.html'));
    if (!html || html.type !== 'asset') return;
    let src = String(html.source);
    for (const [name, b] of Object.entries(bundle)) {
      if (b.type === 'chunk' && b.isEntry) {
        src = src.replace(new RegExp(`<script[^>]*src="[^"]*${name.split('/').pop()}"[^>]*></script>`), () => '');
        src = src.replace('</body>', () => `<script type="module">${b.code.replace(/<\/script/g, '<\\/script')}</script>\n</body>`);
        delete bundle[name];
      } else if (b.type === 'asset' && name.endsWith('.css')) {
        src = src.replace(new RegExp(`<link[^>]*href="[^"]*${name.split('/').pop()}"[^>]*>`), () => `<style>${String(b.source)}</style>`);
        delete bundle[name];
      }
    }
    src = src.replace(/<link rel="icon"[^>]*>/, '');
    html.source = src;
    html.fileName = `${PAGE}.html`;
  },
});

export default defineConfig({
  base: './',
  plugins: [inline()],
  publicDir: false,
  build: {
    outDir: resolve(__dirname, 'dist-anatomy'),
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { input: resolve(__dirname, `anatomy/${PAGE}.html`), output: { inlineDynamicImports: true } },
  },
});
