import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const distDir = join(root, 'dist');
const ssrOutDir = join(root, 'dist-ssr');

async function prerender() {
  await build({
    root,
    logLevel: 'silent',
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: ssrOutDir,
      emptyOutDir: true,
    },
  });

  const template = readFileSync(join(distDir, 'index.html'), 'utf-8');
  // Keep a clean SPA shell (empty #root) for non-prerendered routes like /admin
  writeFileSync(join(distDir, '200.html'), template.replace('<!--ssr-outlet-->', ''), 'utf-8');
  const entryPath = pathToFileURL(join(ssrOutDir, 'entry-server.js')).href;
  const { render } = await import(entryPath);

  const routes = [
    { url: '/', file: 'index.html', title: 'Satyam Pandey — Full-Stack &amp; AI Engineer' },
    { url: '/work', file: 'work/index.html', title: 'Work — Satyam Pandey' },
    { url: '/journey', file: 'journey/index.html', title: 'Journey — Satyam Pandey' },
    { url: '/writing', file: 'writing/index.html', title: 'Writing — Satyam Pandey' },
    { url: '/contact', file: 'contact/index.html', title: 'Contact — Satyam Pandey' },
    { url: '/arcade', file: 'arcade/index.html', title: 'Code Blaster Arcade — Satyam Pandey' },
    { url: '/404', file: '404.html', title: '404 — Satyam Pandey' },
  ];

  for (const r of routes) {
    const outPath = join(distDir, r.file);
    mkdirSync(resolve(outPath, '..'), { recursive: true });
    const html = template
      .replace('<!--ssr-outlet-->', render(r.url))
      .replace(
        '<title>Satyam Pandey — Full-Stack &amp; AI Engineer</title>',
        `<title>${r.title}</title>`
      );
    writeFileSync(outPath, html, 'utf-8');
  }

  rmSync(ssrOutDir, { recursive: true, force: true });
  console.log('Prerendered /, /work, /journey, /writing, /contact, /arcade, and /404');
}

await prerender();
