// End-to-end smoke test: builds must exist (npm run build). Starts `vite preview`, drives Chrome with puppeteer-core.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const PORT = 4179;
const BASE = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS || 'e2e-shots';
mkdirSync(SHOTS, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((r) => setTimeout(r, 4000));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--disable-gpu', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const results = [];
const ok = (name, cond, extra = '') => { results.push([cond ? 'PASS' : 'FAIL', name, extra]); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (hash) => { await page.goto(BASE + '#' + hash, { waitUntil: 'networkidle0' }); await sleep(500); };
const text = () => page.evaluate(() => document.body.innerText);
const clickText = async (sel, t) => {
  const done = await page.evaluate((sel, t) => { const el = [...document.querySelectorAll(sel)].find((e) => e.textContent.trim().includes(t)); if (el) { el.click(); return true; } return false; }, sel, t);
  if (!done) throw new Error(`no ${sel} with text ${t}`);
  await sleep(400);
};
const typeInto = async (selector, value) => { await page.click(selector, { clickCount: 3 }); await page.type(selector, value); };
const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: false });

try {
  await go('/');
  let t = await text();
  ok('dashboard renders', /Welcome to\s+BioMed Academic Hub/.test(t));
  ok('dashboard counts 42 courses', /42\s*Total Courses/.test(t));
  ok('dashboard 156 topics', /156\s*Total Topics/.test(t));
  ok('overall preparation 0%', /0%\s*Overall Preparation/.test(t));
  await shot('01-dashboard-light');

  // Every route renders without crashing
  const routes = ['/workspace', '/workspace?view=calendar', '/workspace?view=board', '/explorer', '/explorer?view=table', '/explorer?view=tree', '/explorer?view=roadmap',
    '/courses', '/courses?collection=supplementary', '/courses/bet-06112', '/levels/level-4', '/levels/level-6?semester=l6-sem-2', '/levels/level-5/notes', '/levels/level-4/tutorials',
    '/levels/level-6/labs', '/levels/level-6/assessments', '/levels/level-6/projects', '/recent', '/bookmarks', '/equipment', '/equipment/eq-ventilator', '/resources',
    '/resources?type=Past%20paper', '/references', '/labs', '/labs/prac-sg-bet-04112-s2', '/formulas', '/simulations', '/questions', '/assessments', '/progress', '/notes',
    '/interview', '/manage/courses', '/manage/topics?course=gst-04111', '/import', '/settings', '/backup'];
  for (const r of routes) {
    await go(r);
    const body = await text();
    ok(`route ${r}`, body.length > 200 && !body.includes('Page not found'));
  }
  await go('/courses/bet-06112'); await shot('02-course-page');
  ok('course header metadata', (await text()).includes('NTA Level 6 | Semester I | 9 Credits'));
  for (const tab of ['Topics', 'Lecture Notes', 'Tutorials', 'Laboratory & Practicals', 'Diagrams & Illustrations', 'Simulations', 'Assignments', 'Quizzes', 'Examination Questions', 'References', 'Teaching Notes', 'Overview']) {
    await clickText('[role=tab]', tab);
  }
  ok('all 12 course tabs clickable', true);
  await go('/explorer?view=roadmap'); await shot('03-roadmap');

  // Course management: add course
  await go('/manage/courses?new=1');
  await page.waitForSelector('[role=dialog] input');
  await page.type('[role=dialog] input', 'E2E Test Course');
  await clickText('[role=dialog] button', 'Create course');
  await go('/courses?q=E2E');
  ok('new course appears in collection', (await text()).includes('E2E Test Course'));

  // Topic management: add topic to new course
  const cid = await page.evaluate(() => new Promise((res) => { const r = indexedDB.open('biomed-academic-hub'); r.onsuccess = () => { const tx = r.result.transaction('courses'); const q = tx.objectStore('courses').getAll(); q.onsuccess = () => res(q.result.find((c) => c.name === 'E2E Test Course').id); }; }));
  await go(`/manage/topics?course=${cid}&new=1`);
  await page.waitForSelector('[role=dialog] input');
  await page.type('[role=dialog] input', 'E2E Topic One');
  await clickText('[role=dialog] button', 'Save');
  ok('topic added', (await text()).includes('E2E Topic One'));
  // add a lesson via topic
  await page.click('button[aria-label="Add lesson"]'); await sleep(300);
  await page.type('[role=dialog] input', 'E2E Lesson');
  await clickText('[role=dialog] button', 'Create and open editor');
  await sleep(800);
  ok('lesson editor opens', (await text()).toLowerCase().includes('lesson content (autosaves)'));
  await page.evaluate(() => { const ta = document.querySelectorAll('textarea[aria-label="Markdown editor"]')[1]; ta.focus(); });
  await page.keyboard.type('\nThe current is $I = V/R$.\n\n$$P = VI$$\n');
  await sleep(1500);
  ok('autosave indicator', (await text()).toLowerCase().includes('all changes saved'));
  await clickText('[role=tab]', 'Read'); await sleep(400);
  ok('katex renders', await page.$('.katex') !== null);
  await shot('04-lesson');

  // Progress: mark topic prepared
  await go(`/courses/${cid}?tab=topics`);
  await clickText('button', 'Mark prepared');
  await go(`/courses/${cid}`);
  ok('course progress updates to 50%', (await text()).includes('50%'));

  // Search
  await go('/');
  await page.keyboard.down('Control'); await page.keyboard.press('k'); await page.keyboard.up('Control');
  await sleep(500);
  await page.type('input[aria-label="Search"]', 'BET 06112'); await sleep(400);
  ok('search finds module code', (await text()).includes('Medical Imaging Equipment'));
  await page.keyboard.press('Enter'); await sleep(600);
  ok('search navigates', page.url().includes('/courses/bet-06112'));
  await page.keyboard.down('Control'); await page.keyboard.press('k'); await page.keyboard.up('Control'); await sleep(400);
  await page.type('input[aria-label="Search"]', 'ventilator'); await sleep(400);
  ok('search finds equipment', (await page.$$eval('[role=dialog] button', (b) => b.map((x) => x.textContent).join('|'))).includes('Ventilator'));
  await page.keyboard.press('Escape');

  // Filters
  await go('/courses?level=level-6&semester=l6-sem-2');
  const cards = await page.$$eval('a[aria-label^="Open "]', (a) => a.length);
  ok('filter Level 6 Semester II = 8 courses', cards === 8, String(cards));

  // Theme toggle + persistence
  await go('/');
  await page.click('button[aria-label="Switch to dark mode"]'); await sleep(400);
  ok('dark mode on', await page.evaluate(() => document.documentElement.classList.contains('dark')));
  await shot('05-dashboard-dark');
  await go('/courses/bet-06112'); await shot('06-course-dark');
  await go('/explorer'); await shot('07-explorer-dark');
  await page.reload({ waitUntil: 'networkidle0' }); await sleep(500);
  ok('theme persists after reload', await page.evaluate(() => document.documentElement.classList.contains('dark')));
  await go('/courses?q=E2E');
  ok('data persists after reload', (await text()).includes('E2E Test Course'));
  await page.click('button[aria-label="Switch to light mode"]'); await sleep(300);

  // Questions + learning/assessment modes
  await go('/questions?new=1');
  await page.waitForSelector('[role=dialog] textarea');
  await page.type('[role=dialog] textarea', 'What is the unit of resistance?');
  const tas = await page.$$('[role=dialog] textarea');
  await tas[1].type('Ohm');
  await clickText('[role=dialog] button', 'Save question');
  await sleep(500);
  const card = () => page.$$eval('main [id^="q-"]', (els) => els.map((e) => e.innerText).join('\n---\n'));
  let qt = await card();
  ok('question saved, answer hidden in assessment mode', qt.includes('What is the unit of resistance?') && !qt.includes('Answer:'), qt);
  await clickText('[role=tab]', 'Learning Mode');
  ok('learning mode shows answer', (await card()).includes('Answer:'));

  // Teaching plan
  await go('/workspace?new=1');
  await page.waitForSelector('[role=dialog] input');
  await page.type('[role=dialog] input', 'E2E Tutorial plan');
  await clickText('[role=dialog] button', 'Save');
  ok('teaching plan saved', (await text()).includes('E2E Tutorial plan'));

  // Bookmark
  await go('/courses/gst-04111');
  await page.click('button[aria-label="Bookmark"]'); await sleep(300);
  await go('/bookmarks');
  ok('bookmark saved', (await text()).includes('Communication Skills'));

  // Mobile layout
  await page.setViewport({ width: 390, height: 844 });
  await go('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok('no horizontal overflow on mobile dashboard', !overflow);
  await shot('08-mobile');
  await page.click('button[aria-label="Open menu"]'); await sleep(400);
  await shot('09-mobile-menu');
  await go('/courses/bet-06112');
  ok('no horizontal overflow on mobile course page', !(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));
  await page.setViewport({ width: 1440, height: 900 });
  await go('/courses'); await shot('10-courses-light');
  await go('/labs/prac-sg-bet-06112-s1'); await shot('11-lab');
  // ── Kinetic Glass redesign checks ──
  await go('/');
  ok('pill nav: Home active on dashboard', await page.evaluate(() => document.querySelector('nav[aria-label="Primary"] a[aria-current="page"]')?.textContent.trim() === 'Home'));
  await page.click('nav[aria-label="Primary"] a[href="#/labs"]'); await sleep(700);
  ok('pill nav: Practicals opens labs', page.url().endsWith('#/labs') && await page.evaluate(() => document.querySelector('nav[aria-label="Primary"] a[aria-current="page"]')?.textContent.trim() === 'Practicals'));
  await page.click('nav[aria-label="Primary"] a[href="#/references"]'); await sleep(700);
  ok('pill nav: Research opens references', page.url().endsWith('#/references'));
  await go('/');
  ok('hero image asset loads', await page.evaluate(() => { const i = document.querySelector('img[src*="hero-lab"]'); return !!i && i.complete && i.naturalWidth > 0; }));
  ok('hero subtitle', (await text()).includes('Your personal workspace for Biomedical Engineering education, academic preparation, research and practical training.'));
  ok('stat cards use tilt surfaces', await page.evaluate(() => document.querySelectorAll('section[aria-label="Statistics"] .tilt').length >= 8));
  // Tilt reacts to the pointer (fresh tab: earlier viewport changes reset the emulated mouse hover)
  {
    const tp = await browser.newPage();
    await tp.setViewport({ width: 1440, height: 900 });
    await tp.goto(BASE + '#/', { waitUntil: 'networkidle0' }); await sleep(600);
    const box = await tp.evaluate(() => { const r = document.querySelector('section[aria-label="Statistics"] .tilt').getBoundingClientRect(); return { x: r.x + r.width * 0.8, y: r.y + r.height * 0.3 }; });
    await tp.mouse.move(box.x, box.y, { steps: 4 }); await sleep(250);
    const st = await tp.evaluate(() => ({ active: !!document.querySelector('section[aria-label="Statistics"] .tilt.is-active'), hover: matchMedia('(hover: hover) and (pointer: fine)').matches }));
    ok('tilt card becomes active under pointer', st.active, JSON.stringify(st));
    await tp.close();
  }
  await page.mouse.move(5, 890); await sleep(200);
  // Command palette: navigation pages + categorised results
  await page.keyboard.down('Control'); await page.keyboard.press('k'); await page.keyboard.up('Control'); await sleep(400);
  ok('palette shows navigation pages', (await text()).includes('NAVIGATE') || (await text()).toLowerCase().includes('navigate'));
  await page.type('input[aria-label="Search"]', 'ventilator'); await sleep(400);
  const pal = (await page.evaluate(() => document.querySelector('[aria-label="Global search"]').innerText)).toLowerCase();
  ok('palette groups results by category', pal.includes('equipment') && /\d/.test(pal));
  await page.keyboard.press('Escape'); await sleep(200);
  // Theme persists across reload
  await page.click('button[aria-label="Switch to dark mode"]'); await sleep(300);
  await page.reload({ waitUntil: 'networkidle0' }); await sleep(400);
  ok('dark theme persists after reload', await page.evaluate(() => document.documentElement.classList.contains('dark')));
  await shot('12-dashboard-dark');
  await page.click('button[aria-label="Switch to light mode"]'); await sleep(300);
  // Reduced motion: page still renders, no tilt
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await go('/');
  ok('reduced motion renders dashboard', /\d+\s*Total Courses/.test(await text()));
  await page.emulateMediaFeatures([]);
  // Tablet width: no overflow
  await page.setViewport({ width: 820, height: 1180 });
  await go('/');
  ok('no horizontal overflow on tablet dashboard', !(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));
  await page.setViewport({ width: 1440, height: 900 });
} catch (e) {
  ok('unexpected exception', false, e.stack);
}
const filteredErrors = errors.filter((e) => !/favicon|ERR_FILE_NOT_FOUND|youtube/i.test(e));
ok('no console/page errors', filteredErrors.length === 0, filteredErrors.slice(0, 5).join('\n'));
for (const [s, n, x] of results) if (s === 'FAIL' || process.env.VERBOSE) console.log(s, n, x);
const fails = results.filter((r) => r[0] === 'FAIL').length;
console.log(`\n${results.length - fails} passed, ${fails} failed`);
await browser.close();
server.kill();
process.exit(fails ? 1 : 0);
