// Visual review helper: node scripts/shots.mjs <outdir> [route ...]. Needs a build (npm run build).
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
const out = process.argv[2] || 'shots'; mkdirSync(out, { recursive: true });
const routes = process.argv.slice(3).length ? process.argv.slice(3) : ['/'];
const PORT = 4181;
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 3000));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const errs = [];
try {
  for (const [vw, vh, tag] of [[1440, 900, 'desk'], [390, 844, 'mob']]) {
    for (const theme of ['light', 'dark']) {
      const p = await b.newPage();
      p.on('pageerror', (e) => errs.push(e.message));
      await p.setViewport({ width: vw, height: vh, deviceScaleFactor: 1 });
      await p.evaluateOnNewDocument((t) => localStorage.setItem('bah-theme', t), theme);
      for (const r of routes) {
        await p.goto(`http://localhost:${PORT}/#${r}`, { waitUntil: 'networkidle0' });
        await p.evaluate((t) => { document.documentElement.classList.toggle('dark', t === 'dark'); }, theme);
        await new Promise((r) => setTimeout(r, 1200));
        const name = `${out}/${tag}-${theme}-${r.replace(/[^a-z0-9]+/gi, '_') || 'home'}.png`;
        await p.screenshot({ path: name, fullPage: tag === 'desk' ? false : false });
        const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (ov > 0) errs.push(`overflow ${ov}px on ${tag} ${r}`);
      }
      await p.close();
    }
  }
} finally { await b.close(); server.kill(); }
console.log(errs.length ? errs.join('\n') : 'no errors');
