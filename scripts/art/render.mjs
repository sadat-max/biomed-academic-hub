import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const svg = fs.readFileSync(process.argv[2], 'utf8');
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--headless=new'] });
const p = await b.newPage();
await p.setViewport({ width: 1600, height: 1100, deviceScaleFactor: 1 });
await p.setContent(`<html><body style="margin:0;background:#030711">${svg}</body></html>`);
await p.screenshot({ path: process.argv[3], clip: { x: 0, y: 0, width: 1600, height: 1100 } });
await b.close();
