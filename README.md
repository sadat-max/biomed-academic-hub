# BioMed Academic Hub

**Biomedical Equipment Engineering — Teaching & Learning Portal (NTA Levels 4–6)**
Prepared by Eng. Sadati. Academic reference: Dar es Salaam Institute of Technology (DIT).

> An independent personal academic resource. It is **not** an official or endorsed DIT website.

A local-first teaching workspace for a Tutorial Assistant: curriculum explorer, course pages, lesson
editor (Markdown + KaTeX), laboratory manuals, equipment encyclopedia, question bank and assessment
builder, teaching planner (list / calendar / board), interview preparation, resource library, progress
tracking, and backup/restore. Everything is stored in your browser (IndexedDB) — no accounts, servers
or API keys needed.

## Run it locally

Requirements: [Node.js](https://nodejs.org) 20 or newer (includes npm).

```bash
cd biomed-academic-hub
npm install          # first time only
npm run dev          # opens a dev server at http://localhost:5173
```

Production build (faster, what you would deploy):

```bash
npm run build        # outputs to dist/
npm run preview      # serves dist/ at http://localhost:4173
```

`dist/` can be hosted on any static host (Firebase Hosting, Netlify, GitHub Pages). The app uses
hash URLs (`/#/courses/bet-06112`) so no server rewrite rules are needed.

### Tests

```bash
npm test             # unit tests: curriculum import, progress, search, persistence, backup
npm run build && npm run test:e2e   # browser tests (needs Google Chrome; set CHROME_PATH if not /usr/bin/google-chrome)
```

## Your data

- Data lives in the browser profile you use (IndexedDB database `biomed-academic-hub`). A different
  browser or computer starts with the starter curriculum again.
- **Back up regularly:** System → Backup and Restore → *Download full backup*. Restore it on any
  machine. The bell icon reminds you if no backup has been made for 14 days.
- Settings → *Request persistent storage* asks the browser not to evict your data.

## Curriculum status

The starter curriculum was extracted from an AI chat transcript, **not** an official DIT document:

| Collection | What | Status |
|---|---|---|
| Core | 30 module codes (7 at Level 4, 7 at Level 5, 16 at Level 6 with credits and semesters) | Pending Verification |
| Supplementary | 12 subject areas listed in the transcript but not in the module lists (4 at L4, 3 at L5, 5 at L6) | Supplementary |

Notes recorded on the affected courses:
- *Medical Imaging Equipment* appears as BET 05112 (L5) and BET 06112 (L6) — both kept.
- The L5 topic list headed "Mathematics for Engineering" is stored under GST 05112 Engineering Mathematics as an alias.
- No topic outlines were given for COT 04111, BET 04113, any Level 5 BET module, GST 05111, or any Level 6 module → marked **Topics Pending**.
- Practical activities stated in the transcript are imported per course; 12 *suggested* practicals are clearly labelled as not verified DIT practicals.

When you obtain official documents: add them under **Import Curriculum → Curriculum sources**, then
correct codes/credits/topics and set each course to **Verified**.

## Continuing development in future conversations

Each course is data, not a page. To develop one:

1. Open the course (e.g. *All Courses → Medical Electronics*) and use **Topics** to add topics,
   subtopics and lessons. Lessons start from the standard template (introduction → review questions).
2. Or ask Claude: *"Develop BET 05111 Medical Electronics completely"* and attach a curriculum
   **JSON export** of that course (Backup and Restore → *Export curriculum as JSON*). Claude can return
   a JSON file in the same format with topics, lessons, practicals and questions; import it through
   **Import Curriculum** (it merges by id and never deletes).
3. To add a course, use **Quick Add → Course** or **Manage Courses**. New levels and semesters are added there too.

Useful ids: courses use their code in lower case (`bet-05111`), levels are `level-4/5/6`, Level 6 semesters are `l6-sem-1` and `l6-sem-2`.

## Interface design (Kinetic Glass)

- **Tokens** live as CSS variables in `src/styles/index.css` (`:root` for light, `.dark` for dark) plus the `night`, `neon` and `frost` colours in `tailwind.config.js`.
- **Surfaces:** `Card` (`src/components/ui.tsx`) is frosted glass with a cursor spotlight. Pass `tilt` for the 3D hover tilt, `glow` to pick the edge colour, or `solid` for calm opaque reading surfaces (lessons, labs, equipment, course fields).
- **Pointer effects:** one tracker in `src/lib/pointer.ts` writes CSS variables on the hovered card. Elements with `data-depth="N"` inside a `.tilt` or `.parallax` element move with the cursor. Nothing runs on touch screens or with reduced motion, and weaker devices get a lighter blur.
- **Navigation:** the floating pill nav (`Topbar.tsx`) uses a Framer Motion `layoutId` indicator. "Research" opens Reference Materials, "Curriculum" opens the Curriculum Explorer and "Resources" opens the Library.
- **Hero artwork:** `src/assets/hero-lab.webp` (1200px) and `hero-lab-720.webp` come from the owner's laboratory photo. `scripts/art/hero-lab.svg` is an alternative vector scene (`node scripts/art/render.mjs` renders it).
- **Profile photo:** `src/assets/profile.webp` is the default avatar. Settings → Profile can replace it with a photo stored locally in the browser (pref `profilePhoto`).
- **Visual review:** `npm run build && node scripts/shots.mjs shots / /courses` saves desktop and mobile screenshots in both themes and reports any horizontal overflow.

## Project structure

```
src/
  data/       types.ts (data model) · db.ts (Dexie/IndexedDB) · repo.ts (data access layer) · hooks.ts · seed.ts (transcript curriculum)
  lib/        progress.ts · search.ts · categories.ts · theme.tsx
  components/ Layout, Sidebar, Topbar (search, quick add, notifications), Markdown editor/viewer, course cards, topic tree, UI kit
  pages/      Dashboard, Explorer, Courses, CourseDetail (12 tabs), LessonPage (3-column reader), LevelPage, Labs, Equipment,
              Resources, Formulas, Simulations, Questions, Assessments, Workspace, Progress, Notes, Interview, Manage, System
tests/        Vitest unit tests        scripts/e2e.mjs  Browser end-to-end test
```

### Adding cloud sync later (Phase 4)

All reads and writes go through `src/data/repo.ts` and `src/data/hooks.ts`. To add Firebase, implement the
same functions against Firestore/Storage (every record already has a string `id`, `createdAt` and
`updatedAt`), keep IndexedDB as the offline cache, and add Firebase Authentication for a private
administrator account. Never commit Firebase keys or service-account files to a public repository.

Keyboard shortcuts: `Ctrl/⌘ K` or `/` search · `Ctrl/⌘ Shift L` theme · `Esc` close dialogs.

## Deployment

**GitHub Pages (automatic).** `.github/workflows/deploy-pages.yml` runs the unit tests, builds and
publishes `dist/` on every push to `main`. Enable it once in the repository: *Settings → Pages →
Build and deployment → Source: GitHub Actions*. (GitHub Pages on a private repository needs a paid
GitHub plan; on the free plan make the repository public or use Firebase.)

**Firebase Hosting (manual, free Spark plan).**

```bash
npm install -g firebase-tools
firebase login
firebase use --add            # pick or create your Firebase project
npm run build && firebase deploy --only hosting
```

`firebase.json` is included; no keys are stored in the repository. Each deployed site keeps its own
browser data, so export a backup from your local copy and restore it on the deployed site.
