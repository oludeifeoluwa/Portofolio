import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { FEATURED_PROJECTS } from './src/data/projectsData';

const SITE = 'https://oludeifeoluwa.vercel.app';
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Link previews read the HTML without running the app, so each case study gets
 * its own copy of index.html with its own title and description. Vercel serves
 * real files before it applies the SPA rewrite.
 */
const shareablePages = (): Plugin => {
  let outDir = 'dist';
  return {
    name: 'shareable-pages',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: (html) => html.replaceAll('%SITE%', SITE),
    writeBundle() {
      const home = readFileSync(resolve(outDir, 'index.html'), 'utf8');
      for (const project of FEATURED_PROJECTS) {
        const url = `${SITE}/work/${project.slug}`;
        const title = `${project.title} case study · Olude Ifeoluwa`;
        const swaps: [RegExp, string][] = [
          [/(<title>)[^<]*(<\/title>)/, title],
          [/(property="og:title" content=")[^"]*(")/, title],
          [/(name="description" content=")[^"]*(")/, project.tagline],
          [/(property="og:description" content=")[^"]*(")/, project.tagline],
          [/(rel="canonical" href=")[^"]*(")/, url],
          [/(property="og:url" content=")[^"]*(")/, url],
        ];
        const html = swaps.reduce((page, [pattern, value]) => {
          if (!pattern.test(page)) this.error(`${pattern} is missing from index.html`);
          return page.replace(pattern, (_match, before: string, after: string) => before + escapeHtml(value) + after);
        }, home);
        const dir = resolve(outDir, 'work', project.slug);
        mkdirSync(dir, { recursive: true });
        writeFileSync(resolve(dir, 'index.html'), html);
      }
      const urls = [`${SITE}/`, ...FEATURED_PROJECTS.map((p) => `${SITE}/work/${p.slug}`)];
      writeFileSync(
        resolve(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`,
      );
      writeFileSync(resolve(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
    },
  };
};

export default defineConfig({
  plugins: [react(), tailwindcss(), shareablePages()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3000,
    host: true,
  },
});
