]633;E;for f in package.json $(find www tests -type f \\( -name '*.js' -o -name '*.html' -o -name '*.css' \\) | sort)\x3b do   ext="${f##*.}"\x3b   echo "## $f"\x3b   printf '\\x60\\x60\\x60%s\\n' "$ext"\x3b   cat "$f"\x3b   printf '\\n\\x60\\x60\\x60\\n\\n'\x3b done > project-code.md;37badf4d-7559-4915-930a-67c2411e995f]633;C## package.json
```json
{
  "name": "gauss-jordan-solver",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "test": "node tests/solver.test.js"
  }
}
```

## tests/solver.test.js
```js
// Run: node tests/solver.test.js
// Cases 1-7 come from README section 8. Add new cases; never loosen old ones.

var parse = require('../www/js/parser.js').parse;
var solve = require('../www/js/solver.js').solve;
var str = require('../www/js/fraction.js').str;
var clean = require('../www/js/ocr.js').clean;

var MINUS = '\u2212';
var D = ' is free (any value)';

var CASES = [
  { name: '1  3x3 unique', input: '2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3',
    status: 'one', sol: ['x = 2', 'y = 3', 'z = -1'], free: [] },
  { name: '2  2x2 unique', input: 'x + y = 3\nx - y = 1',
    status: 'one', sol: ['x = 2', 'y = 1'], free: [] },
  { name: '3  no solution', input: 'x + y = 2\nx + y = 5',
    status: 'none', sol: null, free: [] },
  { name: '4  two free variables', input: 'x + 2y - z = 4\n2x + 4y - 2z = 8',
    status: 'many', sol: ['x = 4 - 2y + z', 'y' + D, 'z' + D], free: ['y', 'z'] },
  { name: '5  fractions', input: '1/2x + 1/3y = 1\nx - y = 1/2',
    status: 'one', sol: ['x = 7/5', 'y = 9/10'], free: [] },
  { name: '6  variables on both sides', input: '2x + y = x + 5\ny = 1',
    status: 'one', sol: ['x = 4', 'y = 1'], free: [] },
  { name: '7  one free variable', input: 'x + y + z = 6\nx - y = 0',
    status: 'many', sol: ['x = 3 - 1/2z', 'y = 3 - 1/2z', 'z' + D], free: ['z'] },
  { name: '8  variable missing from some equations', input: 'x + z = 4\ny = 2\nx - z = 0',
    status: 'one', sol: ['x = 2', 'y = 2', 'z = 2'], free: [] },
  { name: '9  decimal coefficients', input: '0.5x + y = 2.5\nx - y = 0.5',
    status: 'one', sol: ['x = 2', 'y = 3/2'], free: [] },
  { name: '10 more equations than unknowns', input: 'x + y = 3\nx - y = 1\n2x + y = 5',
    status: 'one', sol: ['x = 2', 'y = 1'], free: [] },
];

var BAD_INPUT = ['x + y', 'x + y =', '2(x + y) = 6', 'x/2 = 1', '3 = 3', ''];

var passed = 0;
var failed = 0;

function show(M) {
  return M.map(function (row) { return row.map(str).join(' '); }).join(' | ');
}

function check(name, problems) {
  if (problems.length === 0) {
    passed++;
    console.log('PASS ' + name);
  } else {
    failed++;
    console.log('FAIL ' + name + '\n     ' + problems.join('\n     '));
  }
}

function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

CASES.forEach(function (t) {
  var problems = [];
  try {
    var p = parse(t.input);
    var before = show(p.M);
    var r = solve(p.M, p.vars);
    var sol = r.sol.map(function (s) { return s.split(MINUS).join('-'); });

    if (r.status !== t.status) problems.push('status ' + r.status + ', expected ' + t.status);
    if (t.sol && !same(sol, t.sol)) problems.push('sol ' + JSON.stringify(sol) + ', expected ' + JSON.stringify(t.sol));
    if (!same(r.free, t.free)) problems.push('free ' + JSON.stringify(r.free) + ', expected ' + JSON.stringify(t.free));
    if (show(p.M) !== before) problems.push('solve() changed the matrix it was given');
    if (r.steps[0].pv !== null) problems.push('steps[0].pv should be null');
  } catch (e) {
    problems.push('threw: ' + e.message);
  }
  check(t.name, problems);
});

BAD_INPUT.forEach(function (text) {
  var threw = false;
  try { parse(text); } catch (e) { threw = e instanceof Error && e.message.length > 0; }
  check('bad input rejected: ' + JSON.stringify(text), threw ? [] : ['parse() should throw']);
});

check('ocr clean()', same(clean('2x \u00D7 y \uFF1D 8\nhello\n x \u2212 y = 1'), '2x * y = 8\nx - y = 1') ? [] : ['unexpected output']);

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
```

## www/css/intro.css
```css
/* ============================================================
   FILE:   www/css/intro.css
   Purpose: One-time opening animation for LinearSolve.

   Presentation only. It adds a single overlay on top of the
   existing application and a short reveal transition for the
   existing .page-shell. No calculator selector is redefined.
   Total sequence: ~4.1s reveal + ~0.55s dissolve.
   ============================================================ */

.intro {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  overflow: hidden;
  pointer-events: none; /* never blocks the calculator underneath */
  background:
    radial-gradient(900px 540px at 50% 28%, rgba(255, 255, 255, .98) 0%, rgba(255, 255, 255, 0) 66%),
    linear-gradient(160deg, #ffffff 0%, #f3f8ff 52%, #e4efff 100%);
  opacity: 1;
  transition: opacity .55s ease;
}
.intro--leaving { opacity: 0; }
.intro--gone { display: none !important; }

/* 1. Background reveal — a faint coordinate grid. */
.intro-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(29, 78, 216, .06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(29, 78, 216, .06) 1px, transparent 1px);
  background-size: 46px 46px;
  -webkit-mask-image: radial-gradient(ellipse at 50% 45%, #000 26%, transparent 90%);
  mask-image: radial-gradient(ellipse at 50% 45%, #000 26%, transparent 90%);
  opacity: 0;
  animation: introGridIn 1s ease .14s forwards;
}

/* Faint mathematical marginalia drifting into view. */
.intro-notes { position: absolute; inset: 0; }
.intro-note {
  position: absolute;
  font: italic 400 clamp(1rem, 2.3vw, 1.5rem)/1 var(--math);
  letter-spacing: .03em;
  color: var(--blue-700);
  white-space: nowrap;
  opacity: 0;
  animation: introNoteIn .8s ease forwards;
}
.intro-note--1 { top: 14%; left: 8%; animation-delay: .35s; }
.intro-note--2 { top: 24%; right: 7%; animation-delay: .52s; }
.intro-note--3 { bottom: 23%; left: 9%; animation-delay: .69s; }
.intro-note--4 { bottom: 15%; right: 11%; animation-delay: .86s; }

/* Centred stage: row-operation cue, augmented matrix, branding. */
.intro-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(22px, 5vh, 44px);
  padding: 24px;
}

/* 2a. Restrained row-operation arrow. */
.intro-operation {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font: italic 500 clamp(.82rem, 2vw, 1.05rem)/1.3 var(--math);
  letter-spacing: .01em;
  color: var(--blue-700);
  opacity: 0;
  animation: introRiseIn .6s ease 2s forwards;
}
.intro-operation-arrow {
  width: 180px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: .62;
}

/* 2b. Two stacked matrices cross-fade: original -> RREF. */
.intro-matrix-stage {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 112px;
}
.intro-matrix {
  position: absolute;
  display: grid;
  grid-template-columns: repeat(3, clamp(2.3rem, 8vw, 3rem));
  gap: 8px 12px;
  padding: 10px 0;
  font: 400 clamp(1.4rem, 4.6vw, 2.05rem)/1 var(--math);
  font-variant-numeric: tabular-nums;
  color: var(--blue-950);
}
.intro-matrix::before,
.intro-matrix::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: .34em;
  border: 2px solid var(--blue-800);
  opacity: .75;
}
.intro-matrix::before { left: -.55em; border-right: 0; border-radius: 5px 0 0 5px; }
.intro-matrix::after { right: -.55em; border-left: 0; border-radius: 0 5px 5px 0; }
.intro-matrix span {
  display: grid;
  place-items: center;
  min-width: 2.3rem;
  padding: 3px 2px;
  opacity: 0;
}
.intro-matrix--before {
  animation: introFadeAway .55s ease 2.32s forwards;
}
.intro-matrix--before span {
  animation: introCellIn .5s cubic-bezier(.2, .8, .2, 1) forwards;
}
.intro-matrix--before span:nth-child(1) { animation-delay: 1.03s; }
.intro-matrix--before span:nth-child(2) { animation-delay: 1.12s; }
.intro-matrix--before span:nth-child(3) { animation-delay: 1.22s; }
.intro-matrix--before span:nth-child(4) { animation-delay: 1.31s; }
.intro-matrix--before span:nth-child(5) { animation-delay: 1.41s; }
.intro-matrix--before span:nth-child(6) { animation-delay: 1.51s; }

.intro-matrix--after {
  opacity: 0;
  animation: introMatrixShow .45s ease 2.42s forwards;
}
.intro-matrix--after span {
  animation: introCellIn .5s cubic-bezier(.2, .8, .2, 1) forwards;
}
.intro-matrix--after span:nth-child(1) { animation-delay: 2.53s; }
.intro-matrix--after span:nth-child(2) { animation-delay: 2.63s; }
.intro-matrix--after span:nth-child(3) { animation-delay: 2.73s; }
.intro-matrix--after span:nth-child(4) { animation-delay: 2.83s; }
.intro-matrix--after span:nth-child(5) { animation-delay: 2.93s; }
.intro-matrix--after span:nth-child(6) { animation-delay: 3.03s; }
.intro-matrix--after .intro-pivot {
  background: rgba(37, 99, 235, .12);
  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, .22);
  border-radius: 6px;
  color: var(--blue-800);
  font-weight: 700;
}

/* 3. Branding reveal — the existing icon, title and subtitle. */
.intro-brand { display: flex; flex-direction: column; align-items: center; }
.intro-icon {
  display: grid;
  place-items: center;
  width: clamp(52px, 12vw, 64px);
  height: clamp(52px, 12vw, 64px);
  color: var(--blue-800);
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 10px 26px rgba(18, 59, 181, .18);
  opacity: 0;
  transform: scale(.82);
  animation: introBrandIn .66s cubic-bezier(.2, .8, .2, 1) 2.86s forwards;
}
.intro-icon svg { width: 62%; height: 62%; }
.intro-title {
  margin-top: 14px;
  font: 800 clamp(1.55rem, 5.4vw, 2.35rem)/1.15 var(--sans);
  letter-spacing: -.02em;
  color: var(--blue-950);
  opacity: 0;
  animation: introRiseIn .66s cubic-bezier(.2, .8, .2, 1) 3.07s forwards;
}
.intro-tagline {
  margin-top: 5px;
  font: italic 500 clamp(.92rem, 2.6vw, 1.15rem)/1.3 var(--sans);
  color: var(--blue-700);
  opacity: 0;
  animation: introRiseIn .6s ease 3.29s forwards;
}

/* 4. Application transition — the real page eases into place. */
.page-shell {
  transition: opacity .66s ease, transform .66s cubic-bezier(.2, .8, .2, 1);
}
body.intro-active .page-shell {
  opacity: 0;
  transform: translateY(14px) scale(.99);
}

/* ---------- keyframes ---------- */
@keyframes introGridIn { to { opacity: 1; } }
@keyframes introNoteIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: .14; transform: translateY(0); }
}
@keyframes introRiseIn {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes introBrandIn {
  from { opacity: 0; transform: scale(.82) translateY(12px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes introCellIn {
  from { opacity: 0; transform: translateY(10px) scale(.94); filter: blur(2px); }
  to   { opacity: 1; transform: translateY(0) scale(1); filter: none; }
}
@keyframes introFadeAway {
  from { opacity: 1; }
  to   { opacity: 0; transform: translateY(-8px) scale(.98); }
}
@keyframes introMatrixShow { to { opacity: 1; } }

/* ---------- responsive ---------- */
@media (max-width: 620px) {
  .intro-content { gap: 20px; padding: 16px; }
  .intro-operation-arrow { width: 140px; }
  .intro-note--2, .intro-note--4 { display: none; }
  .intro-matrix { gap: 6px 9px; }
  .intro-matrix-stage { min-height: 96px; }
}
@media (max-height: 560px) {
  .intro-content { gap: 14px; }
  .intro-matrix-stage { min-height: 88px; }
  .intro-note--3, .intro-note--4 { display: none; }
}

/* ---------- accessibility: no motion, no waiting ---------- */
@media (prefers-reduced-motion: reduce) {
  .intro { display: none !important; }
  body.intro-active .page-shell { opacity: 1; transform: none; }
}

```

## www/css/style.css
```css
/* ============================================================
   FILE:   www/css/style.css
   OWNER:  Track C (UI and packaging)
   STATUS: DONE — redesigned to match the LinearSolve reference
           (two-column blue dashboard). All selectors below are
           presentation only; no application logic lives here.
   ============================================================ */

/* ---------- 1. Design tokens ---------- */
:root {
  --blue-950: #071d63;
  --blue-900: #0b2b8f;
  --blue-800: #123bb5;
  --blue-700: #1d4ed8;
  --blue-600: #2563eb;
  --blue-500: #3b82f6;
  --blue-100: #e8f1ff;
  --blue-050: #f4f8ff;
  --ink: #162a6b;
  --ink-soft: #4a63a8;
  --paper: #eef5ff;
  --card: #ffffff;
  --line: #d6e4ff;
  --line-strong: #b9d2ff;
  --highlight: #ffe066;
  --highlight-ink: #6b5000;
  --danger-bg: #fff0f0;
  --danger-line: #f4b8b8;
  --danger-ink: #b3261e;

  --sans: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --math: "Cambria Math", Georgia, "Times New Roman", serif;
  --mono: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace;
}

/* ---------- 2. Base ---------- */
*, *::before, *::after { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  min-height: 100vh;
  padding: 18px;
  font: 16px/1.5 var(--sans);
  color: var(--ink);
  /* Soft white / light-blue academic palette. */
  background:
    radial-gradient(1100px 620px at 8% -8%, rgba(255, 255, 255, .96) 0%, rgba(255, 255, 255, 0) 60%),
    radial-gradient(980px 640px at 100% 4%, rgba(188, 215, 255, .45) 0%, rgba(188, 215, 255, 0) 58%),
    linear-gradient(160deg, #fbfdff 0%, #f0f6ff 48%, #e3edff 100%);
  background-attachment: fixed;
  overflow-x: hidden;
}

/* ---------- 2b. Mathematical backdrop ----------
   A single fixed, non-interactive layer. Everything here is faint by design:
   it reads as paper texture / marginal notes, never as foreground content. */
.math-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

/* Coordinate-plane grid, faded toward the edges. */
.math-backdrop::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(29, 78, 216, .055) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(29, 78, 216, .055) 1px, transparent 1px);
  background-size: 48px 48px;
  -webkit-mask-image: radial-gradient(ellipse at 50% 42%, #000 28%, transparent 92%);
  mask-image: radial-gradient(ellipse at 50% 42%, #000 28%, transparent 92%);
}

/* Gentle corner glows — a softer refinement of the previous bottom waves. */
.math-backdrop::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(620px 320px at 0% 108%, rgba(147, 189, 255, .28), transparent 70%),
    radial-gradient(760px 340px at 102% 106%, rgba(110, 163, 245, .22), transparent 72%);
}

/* Faint floating expressions / row-operation notes in the margins. */
.math-glyph {
  position: absolute;
  font: italic 400 1.35rem/1 var(--math);
  letter-spacing: .02em;
  color: var(--blue-700);
  opacity: .085;
  white-space: nowrap;
  animation: glyphDrift 22s ease-in-out infinite alternate;
}
.math-glyph sub { font-size: .68em; }
.math-glyph--1 { top: 11%; left: 3%; font-size: 1.75rem; animation-delay: -3s; }
.math-glyph--2 { top: 22%; right: 2.5%; font-size: 1.15rem; animation-delay: -9s; }
.math-glyph--3 { top: 55%; left: 1.5%; font-size: 1.3rem; animation-delay: -15s; }
.math-glyph--4 { top: 71%; right: 3%; font-size: 1.55rem; animation-delay: -6s; }
.math-glyph--5 { bottom: 5%; left: 24%; font-size: 1.05rem; animation-delay: -12s; }
.math-glyph--6 { bottom: 10%; right: 20%; font-size: 1.2rem; animation-delay: -18s; }

@keyframes glyphDrift {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(10px, -16px, 0); }
}

/* Augmented-matrix brackets in the margins. */
.matrix-deco {
  position: absolute;
  display: grid;
  grid-template-columns: repeat(3, 1.5em) 1.7em;
  gap: 6px 8px;
  padding: 9px 0;
  font: italic 1.05rem/1 var(--math);
  color: var(--blue-700);
  opacity: .07;
}
.matrix-deco::before,
.matrix-deco::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: .34em;
  border: 2px solid currentColor;
}
.matrix-deco::before { left: -.5em; border-right: 0; border-radius: 5px 0 0 5px; }
.matrix-deco::after { right: -.5em; border-left: 0; border-radius: 0 5px 5px 0; }
.matrix-deco span:nth-child(4) { border-left: 2px solid currentColor; padding-left: .4em; }
.matrix-deco--a { top: 14%; right: 6%; transform: rotate(-6deg); }
.matrix-deco--b { bottom: 14%; left: 4%; transform: rotate(5deg); }

/* Thin plotted-line / row-operation hint. */
.math-lines {
  position: absolute;
  top: 32%;
  right: -3%;
  width: min(38vw, 480px);
  height: auto;
  color: var(--blue-700);
  opacity: .065;
  transform: rotate(-8deg);
}
.math-lines path { fill: none; stroke: currentColor; stroke-width: 1.5; }

h1, h2, h3, p { margin: 0; }

:focus-visible { outline: 3px solid var(--blue-500); outline-offset: 2px; }

.page-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
}

/* ---------- 3. Header ---------- */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 18px 30px;
  color: #fff;
  background: linear-gradient(115deg, var(--blue-950) 0%, var(--blue-800) 48%, var(--blue-600) 100%);
  border: 1px solid rgba(255, 255, 255, .25);
  border-radius: 26px;
  box-shadow: 0 12px 28px rgba(12, 45, 130, .24), inset 0 1px 0 rgba(255, 255, 255, .28);
}

.brand { display: flex; align-items: center; gap: 18px; min-width: 0; }

.brand-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  color: var(--blue-800);
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 3px 10px rgba(4, 24, 80, .25);
}
.brand-icon svg { width: 34px; height: 34px; }

.brand-text { min-width: 0; }
.brand-text h1 {
  font-size: clamp(1.5rem, 2.4vw, 2.15rem);
  font-weight: 800;
  letter-spacing: -.02em;
  line-height: 1.15;
}
.brand-tagline {
  margin-top: 4px;
  font-size: 1rem;
  font-style: italic;
  font-weight: 500;
  color: #cfe0ff;
}

.header-note {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px;
  font-size: .9rem;
  font-weight: 600;
  color: #eaf2ff;
  background: rgba(255, 255, 255, .11);
  border: 1px solid rgba(255, 255, 255, .32);
  border-radius: 999px;
  white-space: nowrap;
}
.header-note svg { width: 20px; height: 20px; flex: none; }

/* ---------- 4. Single-column dashboard ---------- */
.dashboard {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 20px;
  margin-top: 20px;
}

.panel {
  min-width: 0;
  overflow: hidden;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 22px;
  box-shadow: 0 2px 6px rgba(18, 59, 181, .05), 0 14px 34px rgba(18, 59, 181, .09);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 62px;
  padding: 13px 22px;
  color: #fff;
  background: linear-gradient(100deg, var(--blue-900), var(--blue-700));
}
.panel-header .header-icon { width: 24px; height: 24px; flex: none; }
.panel-header h2 {
  flex: 1;
  min-width: 0;
  font-size: 1.16rem;
  font-weight: 750;
  letter-spacing: .01em;
}

.panel-body { padding: 20px; }

/* Scan button lives in the input panel header. */
.scan-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font: 600 .85rem var(--sans);
  color: #fff;
  background: rgba(255, 255, 255, .14);
  border: 1px solid rgba(255, 255, 255, .42);
  border-radius: 999px;
  cursor: pointer;
  transition: background .18s ease, transform .18s ease;
}
.scan-button svg { width: 16px; height: 16px; }
.scan-button:hover { background: rgba(255, 255, 255, .25); transform: translateY(-1px); }
.scan-button:disabled { opacity: .6; cursor: not-allowed; transform: none; }

/* ---------- 5. Equation input ---------- */
.input-wrap {
  position: relative;
  width: 100%;
  max-width: 620px;
  margin: 0 auto;
}

#input {
  display: block;
  width: 100%;
  min-height: 180px;
  padding: 18px 18px 40px;
  font: 600 1.22rem/1.65 var(--mono);
  color: var(--blue-800);
  background: #fff;
  border: 2px solid var(--line-strong);
  border-radius: 14px;
  resize: vertical;
  transition: border-color .18s ease, box-shadow .18s ease;
}
#input::placeholder { color: #9bb2e0; font-weight: 500; }
#input:focus {
  outline: none;
  border-color: var(--blue-600);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, .12);
}

.char-count {
  position: absolute;
  right: 16px;
  bottom: 12px;
  font: 600 .82rem var(--sans);
  color: var(--ink-soft);
  pointer-events: none;
}

/* Example chips (existing functionality, restyled). */
.examples {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  width: 100%;
  max-width: 620px;
  margin: 12px auto;
}
.examples button {
  min-height: 30px;
  padding: 0 11px;
  font: 600 .8rem var(--sans);
  color: var(--blue-800);
  background: var(--blue-100);
  border: 1px solid var(--line);
  border-radius: 999px;
  cursor: pointer;
  transition: background .18s ease, border-color .18s ease;
}
.examples button:hover { background: #d9e8ff; border-color: var(--blue-500); }

/* Error banner. */
#error {
  width: 100%;
  max-width: 620px;
  margin: 0 auto 14px;
  padding: 11px 14px;
  font-size: .9rem;
  font-weight: 600;
  color: var(--danger-ink);
  background: var(--danger-bg);
  border: 1px solid var(--danger-line);
  border-left: 5px solid var(--danger-ink);
  border-radius: 10px;
}
#error:empty { display: none; }

/* ---------- 6. Keypad ---------- */
.keypad {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  width: 100%;
  max-width: 620px;
  margin: 4px auto 0;
}

.key {
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 56px;
  padding: 0 4px;
  font: 700 1.32rem var(--sans);
  color: var(--blue-800);
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 12px;
  box-shadow: 0 2px 5px rgba(18, 59, 181, .05);
  cursor: pointer;
  transition: transform .14s ease, box-shadow .14s ease, background .14s ease;
}
.key svg { width: 24px; height: 24px; }
.key:hover { background: #f3f7ff; transform: translateY(-2px); box-shadow: 0 6px 14px rgba(18, 59, 181, .12); }
.key:active { transform: translateY(0); box-shadow: 0 1px 3px rgba(18, 59, 181, .12); }

.key--op, .key--fn {
  font-size: 1.05rem;
  background: #eaf2ff;
  border-color: #d2e2ff;
}
.key--op:hover, .key--fn:hover { background: #ddeaff; }
.key--clear {
  font-size: 1.05rem;
  color: #d14343;
  background: #fff0f0;
  border-color: #ffd6d6;
}
.key--clear:hover { background: #ffe3e3; }

.solve-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  max-width: 620px;
  min-height: 62px;
  margin: 16px auto 0;
  font: 700 1.28rem var(--sans);
  color: #fff;
  background: linear-gradient(100deg, var(--blue-800), var(--blue-600));
  border: none;
  border-radius: 14px;
  box-shadow: 0 8px 18px rgba(18, 59, 181, .25);
  cursor: pointer;
  transition: transform .16s ease, box-shadow .16s ease, filter .16s ease;
}
.solve-button svg { width: 25px; height: 25px; }
.solve-button:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(18, 59, 181, .32); filter: brightness(1.05); }
.solve-button:active { transform: translateY(0); }
.solve-button:disabled { opacity: .6; cursor: not-allowed; transform: none; }

/* ---------- 7. Solution steps ---------- */
.solution-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 100%;
}

.steps { display: flex; flex-direction: column; gap: 12px; }

.empty-state {
  padding: 40px 20px;
  text-align: center;
  font-size: 1rem;
  color: var(--ink-soft);
}
.empty-state strong { color: var(--blue-800); }

@keyframes stepIn {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0); }
}

.step-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  min-width: 0;
  padding: 16px 20px;
  background: linear-gradient(180deg, #fff 0%, #fbfdff 100%);
  border: 1px solid #dbe8ff;
  border-radius: 16px;
  box-shadow: 0 2px 4px rgba(18, 59, 181, .04), 0 8px 18px rgba(18, 59, 181, .05);
  transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease;
  animation: stepIn .34s ease backwards;
}
.step-card:hover {
  transform: translateY(-2px);
  border-color: var(--line-strong);
  box-shadow: 0 10px 24px rgba(18, 59, 181, .10);
}
.step-card--operation { background: linear-gradient(180deg, #fff 0%, #f4f9ff 100%); }
.step-card--result {
  background: linear-gradient(110deg, #eef5ff, #f8fbff);
  border-color: #bdd5ff;
}

.step-number {
  flex: none;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  margin-top: 1px;
  font: 700 .92rem/1 var(--sans);
  color: #fff;
  background: linear-gradient(145deg, var(--blue-600), var(--blue-900));
  border: 2px solid #fff;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(18, 59, 181, .3);
}

.step-text { flex: 1 1 auto; min-width: 0; }
.step-title {
  font: 700 1.02rem/1.45 var(--sans);
  color: var(--blue-900);
  overflow-wrap: anywhere;
}
.step-title sub { font-size: .72em; }
.step-card--operation .step-title {
  font: 700 1.12rem/1.45 var(--math);
  color: var(--blue-800);
  letter-spacing: .01em;
}
.step-card--result .step-title { font-weight: 800; }
.step-why {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #d9e6ff;
  font-size: .88rem;
  font-style: italic;
  line-height: 1.5;
  color: var(--ink-soft);
  overflow-wrap: anywhere;
}

.step-matrix {
  flex: 0 0 auto;
  max-width: 100%;
  min-width: 0;
  padding: 8px 12px;
  overflow-x: auto;
  background: #fff;
  border: 1px solid #e3edff;
  border-radius: 12px;
  -webkit-overflow-scrolling: touch;
}

/* Original system with a large curly brace. */
.system-lines {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  min-width: 0;
}
.system-brace {
  flex: none;
  font: 400 3.1rem/.75 var(--math);
  color: var(--blue-800);
  transform: scaleX(.78);
  transform-origin: right center;
}
.system-equations { min-width: 0; }
.system-equations p {
  font: italic 1.08rem/1.6 var(--math);
  color: var(--blue-900);
  white-space: nowrap;
}

/* Matrices. */
.matrix-wrap { max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
.matrix {
  margin: 0 auto;
  border-collapse: separate;
  border-spacing: 0;
  font: 1.05rem/1.45 var(--math);
  font-variant-numeric: tabular-nums;
  color: var(--blue-950);
  border-left: 2.5px solid var(--blue-800);
  border-right: 2.5px solid var(--blue-800);
  border-radius: 4px;
}
.matrix td {
  min-width: 2.4rem;
  padding: 7px 11px;
  text-align: center;
  white-space: nowrap;
  transition: background .15s ease;
}
.matrix tbody tr:hover td { background: #f3f8ff; }
.matrix td:last-child {
  border-left: 2px solid var(--blue-800);
  padding-left: 18px;
}
.matrix td.pivot {
  background: var(--highlight);
  color: var(--highlight-ink);
  font-weight: 800;
  border-radius: 6px;
  box-shadow: inset 0 0 0 1px #f2c94c;
}
.matrix tbody tr:hover td.pivot { background: #ffd84d; }

/* Final answer card. */
.answer:empty { display: none; }
.final-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 18px 22px;
  background: linear-gradient(110deg, #e7f1ff 0%, #f2f8ff 60%, #eaf3ff 100%);
  border: 1px solid #bcd5ff;
  border-radius: 16px;
  box-shadow: 0 4px 10px rgba(18, 59, 181, .06), inset 0 1px 0 #fff;
  color: var(--blue-900);
  animation: stepIn .4s ease backwards;
  animation-delay: .12s;
}
.final-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: #fff;
  background: linear-gradient(145deg, var(--blue-600), var(--blue-900));
  border-radius: 50%;
  box-shadow: 0 3px 9px rgba(18, 59, 181, .28);
}
.final-icon svg { width: 24px; height: 24px; }
.final-label { font-weight: 800; font-size: 1.12rem; letter-spacing: .01em; }
.final-value {
  flex: 1 1 280px;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 6px;
  min-width: 0;
  font: italic 1.15rem/1.5 var(--math);
  color: var(--blue-950);
}
.final-var { white-space: nowrap; }
.final-var + .final-var::before { content: ", "; font-style: normal; color: var(--blue-800); }
.final-status {
  padding: 6px 12px;
  font: 700 .78rem var(--sans);
  color: var(--blue-800);
  background: #fff;
  border: 1px solid #cfe0ff;
  border-radius: 999px;
  box-shadow: 0 1px 3px rgba(18, 59, 181, .06);
  white-space: nowrap;
}

/* ---------- 8. Responsive ---------- */
@media (max-width: 1020px) {
  .header-note { white-space: normal; }
}

@media (max-width: 620px) {
  body { padding: 10px; }
  /* Thin out the marginal decorations on narrow screens. */
  .math-glyph--3, .math-glyph--5, .matrix-deco--b { display: none; }
  .math-lines { right: -14%; width: 70vw; opacity: .04; }
  .app-header { padding: 16px 18px; border-radius: 20px; gap: 14px; }
  .brand-icon { width: 48px; height: 48px; border-radius: 13px; }
  .brand-icon svg { width: 28px; height: 28px; }
  .header-note { font-size: .8rem; padding: 7px 12px; }
  .panel-header { padding: 12px 16px; min-height: 56px; }
  .panel-header h2 { font-size: 1.04rem; }
  .panel-body { padding: 14px; }
  #input { min-height: 150px; font-size: 1.1rem; }
  .keypad { gap: 7px; }
  .key { min-height: 50px; font-size: 1.15rem; border-radius: 10px; }
  .key--op, .key--fn, .key--clear { font-size: .95rem; }
  .steps { gap: 10px; }
  .step-card { padding: 13px 14px; gap: 12px; flex-wrap: wrap; }
  .step-number { width: 30px; height: 30px; font-size: .84rem; }
  .step-matrix { width: 100%; padding: 6px 8px; }
  .matrix td { min-width: 2rem; padding: 5px 8px; font-size: .94rem; }
  .matrix td:last-child { padding-left: 13px; }
  .final-bar { padding: 14px 16px; gap: 10px; }
  .final-icon { width: 38px; height: 38px; }
  .final-icon svg { width: 21px; height: 21px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition: none !important;
    animation: none !important;
    scroll-behavior: auto !important;
  }
}

```

## www/index.html
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#123bb5">
  <meta name="description" content="Solve systems of linear equations step by step with Gauss-Jordan elimination.">
  <title>Linear Equations Solver — LinearSolve</title>
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/intro.css">
  <noscript><style>.intro { display: none !important; }</style></noscript>
</head>
<body>
  <!-- One-time opening animation. Purely visual and removed after the reveal;
       the real application below is never rebuilt or reloaded. -->
  <div class="intro" id="intro" aria-hidden="true">
    <div class="intro-grid"></div>

    <div class="intro-notes">
      <span class="intro-note intro-note--1">Ax = b</span>
      <span class="intro-note intro-note--2">R₂ &rarr; R₂ &minus; 2R₁</span>
      <span class="intro-note intro-note--3">[ A | b ]</span>
      <span class="intro-note intro-note--4">x, y, z</span>
    </div>

    <div class="intro-content">
      <div class="intro-operation">
        <span class="intro-operation-text">R₁ &rarr; &frac12;R₁ &nbsp;/&nbsp; R₂ &rarr; R₂ &minus; R₁</span>
        <svg class="intro-operation-arrow" viewBox="0 0 180 14" aria-hidden="true">
          <path d="M2 7 H170 M162 2 L170 7 L162 12"></path>
        </svg>
      </div>

      <div class="intro-matrix-stage">
        <div class="intro-matrix intro-matrix--before">
          <span>2</span><span>1</span><span>8</span>
          <span>1</span><span>&minus;1</span><span>1</span>
        </div>
        <div class="intro-matrix intro-matrix--after">
          <span class="intro-pivot">1</span><span>0</span><span>3</span>
          <span>0</span><span class="intro-pivot">1</span><span>2</span>
        </div>
      </div>

      <div class="intro-brand">
        <span class="intro-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="3"></rect>
            <rect x="7.5" y="5.5" width="9" height="3.5" rx="1"></rect>
            <circle cx="8" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="12" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="16" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="8" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="12" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="16" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
          </svg>
        </span>
        <p class="intro-title">Linear Equations Solver</p>
        <p class="intro-tagline">Transform &bull; Eliminate &bull; Solve</p>
      </div>
    </div>
  </div>

  <!-- Decorative mathematical backdrop. Purely visual: hidden from assistive tech
       and unable to receive pointer events, so it never affects the calculator. -->
  <div class="math-backdrop" aria-hidden="true">
    <span class="math-glyph math-glyph--1">Ax = b</span>
    <span class="math-glyph math-glyph--2">R₂ &rarr; R₂ &minus; 2R₁</span>
    <span class="math-glyph math-glyph--3">[ A | b ]</span>
    <span class="math-glyph math-glyph--4">x + y + z</span>
    <span class="math-glyph math-glyph--5">&Sigma; a<sub>ij</sub>x<sub>j</sub> = b<sub>i</sub></span>
    <span class="math-glyph math-glyph--6">&rarr; rref(A)</span>

    <div class="matrix-deco matrix-deco--a">
      <span>1</span><span>2</span><span>&minus;1</span><span>8</span>
      <span>0</span><span>1</span><span>3</span><span>5</span>
    </div>
    <div class="matrix-deco matrix-deco--b">
      <span>1</span><span>0</span><span>2</span><span>7</span>
      <span>0</span><span>1</span><span>&minus;3</span><span>1</span>
    </div>

    <svg class="math-lines" viewBox="0 0 520 220" aria-hidden="true">
      <path d="M10 190 H510"></path>
      <path d="M40 210 V10"></path>
      <path d="M70 175 L470 45"></path>
      <path d="M150 150 H350" stroke-dasharray="6 7"></path>
      <path d="m340 143 10 7 -10 7"></path>
    </svg>
  </div>

  <div class="page-shell">
    <!-- Full-width branded header -->
    <header class="app-header">
      <div class="brand">
        <span class="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="3"></rect>
            <rect x="7.5" y="5.5" width="9" height="3.5" rx="1"></rect>
            <circle cx="8" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="12" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="16" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="8" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="12" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
            <circle cx="16" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
          </svg>
        </span>
        <div class="brand-text">
          <h1>Linear Equations Solver</h1>
          <p class="brand-tagline">Transform &bull; Eliminate &bull; Solve</p>
        </div>
      </div>
      <p class="header-note">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 4 2 9l10 5 10-5-10-5Z"></path>
          <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"></path>
          <path d="M22 9v5"></path>
        </svg>
        <span>Solve Systems of Linear Equations with Ease</span>
      </p>
    </header>

    <main class="dashboard">
      <!-- Left column: input -->
      <section class="panel input-panel" aria-labelledby="input-heading">
        <div class="panel-header">
          <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20h9"></path>
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
          </svg>
          <h2 id="input-heading">Enter Your Equations</h2>
          <button id="scanBtn" class="scan-button" type="button" title="Scan equations from a photo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 8h3l1.5-2h9L18 8h3v11H3z"></path>
              <circle cx="12" cy="13" r="3.2"></circle>
            </svg>
            <span class="scan-label">Scan</span>
          </button>
          <input type="file" id="fileInput" accept="image/*" capture="environment" hidden>
        </div>

        <div class="panel-body">
          <div class="input-wrap">
            <textarea id="input" rows="5" maxlength="200" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="2x + y = 8&#10;x - y = 1" aria-label="Equations, one per line" readonly></textarea>
            <span id="charCount" class="char-count" aria-live="polite">0 / 200</span>
          </div>

          <div id="examples" class="examples" aria-label="Example systems"></div>

          <div id="error" role="alert"></div>

          <div class="keypad" role="group" aria-label="Equation keypad">
            <button type="button" class="key" data-insert="1">1</button>
            <button type="button" class="key" data-insert="2">2</button>
            <button type="button" class="key" data-insert="3">3</button>
            <button type="button" class="key key--op" data-insert="+">+</button>
            <button type="button" class="key key--op" data-insert="-">&#8722;</button>

            <button type="button" class="key" data-insert="4">4</button>
            <button type="button" class="key" data-insert="5">5</button>
            <button type="button" class="key" data-insert="6">6</button>
            <button type="button" class="key key--fn" data-action="backspace" aria-label="Backspace">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L2 12z"></path>
                <path d="m12 9 5 6M17 9l-5 6"></path>
              </svg>
            </button>
            <button type="button" class="key key--clear" data-action="clear">AC</button>

            <button type="button" class="key" data-insert="7">7</button>
            <button type="button" class="key" data-insert="8">8</button>
            <button type="button" class="key" data-insert="9">9</button>
            <button type="button" class="key key--op" data-insert="x">x</button>
            <button type="button" class="key key--op" data-insert="y">y</button>

            <button type="button" class="key" data-insert="0">0</button>
            <button type="button" class="key key--op" data-insert="=">=</button>
            <button type="button" class="key key--fn" data-insert=" ">Space</button>
            <button type="button" class="key key--op" data-insert="z">z</button>
            <button type="button" class="key key--fn" data-action="enter" aria-label="New line">&#8629;</button>
          </div>

          <button id="solveBtn" class="solve-button" type="button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="2" width="16" height="20" rx="3"></rect>
              <rect x="7.5" y="5.5" width="9" height="3.5" rx="1"></rect>
              <circle cx="8" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
              <circle cx="12" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
              <circle cx="16" cy="13" r="1.05" fill="currentColor" stroke="none"></circle>
              <circle cx="8" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
              <circle cx="12" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
              <circle cx="16" cy="17.5" r="1.05" fill="currentColor" stroke="none"></circle>
            </svg>
            <span>Solve System</span>
          </button>
        </div>
      </section>

      <!-- Right column: solution -->
      <section class="panel solution-panel" aria-labelledby="solution-heading">
        <div class="panel-header">
          <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9"></circle>
            <path d="m8 12 3 3 5-6"></path>
          </svg>
          <h2 id="solution-heading">Solution &amp; RREF Transformation</h2>
        </div>

        <div class="panel-body solution-body">
          <div id="steps" class="steps" aria-live="polite">
            <p class="empty-state">Enter your equations and press <strong>Solve System</strong> to watch each Gauss&ndash;Jordan transformation, step by step.</p>
          </div>
          <div id="answer" class="answer" aria-live="polite"></div>
        </div>
      </section>
    </main>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <script src="js/fraction.js"></script>
  <script src="js/parser.js"></script>
  <script src="js/solver.js"></script>
  <script src="js/ocr.js"></script>
  <script src="js/app.js"></script>
  <script src="js/intro.js"></script>
</body>
</html>

```

## www/js/app.js
```js
/* ============================================================
   FILE:   www/js/app.js
   OWNER:  Track C (UI and packaging)
   STATUS: DONE — redesigned presentation; all original behavior
           (parse, solve, scan, examples, errors) is preserved.

   USES (README section 5, do not change these)
   parse(text)       -> { vars, M }                   (parser.js)
   solve(M, vars)    -> { steps, status, sol, free, M } (solver.js)
   scanImage(file)   -> Promise<string>               (ocr.js)
   str(fraction)     -> display string                (fraction.js)
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  // ---------- 1. Find the page elements ----------
  var input = document.getElementById('input')
  var solveBtn = document.getElementById('solveBtn')
  var scanBtn = document.getElementById('scanBtn')
  var fileInput = document.getElementById('fileInput')
  var examples = document.getElementById('examples')
  var errorBox = document.getElementById('error')
  var answer = document.getElementById('answer')
  var steps = document.getElementById('steps')
  var charCount = document.getElementById('charCount')
  var keypad = document.querySelector('.keypad')

  var missing = []
  if (!input) missing.push('input')
  if (!solveBtn) missing.push('solveBtn')
  if (!scanBtn) missing.push('scanBtn')
  if (!fileInput) missing.push('fileInput')
  if (!examples) missing.push('examples')
  if (!errorBox) missing.push('error')
  if (!answer) missing.push('answer')
  if (!steps) missing.push('steps')

  if (missing.length > 0) {
    var message = 'app.js cannot start. Missing element(s): #' + missing.join(', #')
    console.error(message)
    if (errorBox) errorBox.textContent = message
    return
  }

  // The textarea is readonly by default (see index.html) so the native mobile
  // keyboard never pops up. On non-touch (desktop) browsers we re-enable typing.
  if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) {
    input.removeAttribute('readonly')
  }

  var MAX_LEN = 200
  var scanLabel = scanBtn.querySelector('.scan-label')

  // Four of the seven systems from README section 8. Each shows a different
  // kind of result: a 3x3 system, a 2x2 system, no solution, and free variables.
  var EXAMPLES = [
    {
      label: '3 variables',
      system: '2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3',
    },
    {
      label: '2 variables',
      system: 'x + y = 3\nx - y = 1',
    },
    {
      label: 'No solution',
      system: 'x + y = 2\nx + y = 5',
    },
    {
      label: 'Infinitely many',
      system: 'x + 2y - z = 4\n2x + 4y - 2z = 8',
    },
  ]

  // ---------- 2. Small helpers ----------
  function clearResults() {
    errorBox.textContent = ''
    answer.textContent = ''
    steps.textContent = ''
  }

  function showError(err) {
    errorBox.textContent = err && err.message ? err.message : 'Something went wrong. Please try again.'
  }

  function updateCharCount() {
    if (charCount) charCount.textContent = input.value.length + ' / ' + MAX_LEN
  }

  // Bring the solution panel into view after solving. The page is a single
  // column, so this lands the user at the top of the solution — not at the
  // bottom of the page.
  function revealSolution() {
    var panel = document.querySelector('.solution-panel')
    var inputPanel = document.querySelector('.input-panel')
    if (!panel || !inputPanel) return

    // Skip if the solution is already on screen.
    if (panel.getBoundingClientRect().top < inputPanel.getBoundingClientRect().bottom - 1) return

    var top = panel.getBoundingClientRect().top
    if (top >= 0 && top < 80) return // already in view

    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: Math.max(0, window.scrollY + top - 14),
      behavior: reduceMotion ? 'auto' : 'smooth'
    })
  }

  // Insert text at the caret (or replace the current selection). This is what
  // keeps the calculator keypad and the textarea as one editable input.
  function insertText(text) {
    var start = input.selectionStart
    var end = input.selectionEnd
    if (start === null || end === null) start = end = input.value.length

    var room = MAX_LEN - input.value.length + (end - start)
    if (room <= 0) return
    text = text.slice(0, room)

    input.value = input.value.slice(0, start) + text + input.value.slice(end)
    var caret = start + text.length
    input.setSelectionRange(caret, caret)
    input.focus()
    updateCharCount()
  }

  function backspace() {
    var start = input.selectionStart
    var end = input.selectionEnd
    if (start === null || end === null) start = end = input.value.length
    if (start === end) {
      if (start === 0) return
      start = end - 1
    }
    input.value = input.value.slice(0, start) + input.value.slice(end)
    input.setSelectionRange(start, start)
    input.focus()
    updateCharCount()
  }

  // ---------- 3. Keypad: digits, variables, operators, edit keys ----------
  if (keypad) {
    keypad.addEventListener('click', function (event) {
      var button = event.target.closest('button')
      if (!button) return

      if (button.hasAttribute('data-insert')) {
        insertText(button.getAttribute('data-insert'))
        return
      }

      var action = button.getAttribute('data-action')
      if (action === 'backspace') backspace()
      else if (action === 'clear') {
        input.value = ''
        updateCharCount()
        input.focus()
      } else if (action === 'enter') insertText('\n')
    })
  }

  // ---------- 4. Final answer ----------
  function renderAnswer(result) {
    var bar = document.createElement('div')
    bar.className = 'final-bar'

    var icon = document.createElement('span')
    icon.className = 'final-icon'
    icon.setAttribute('aria-hidden', 'true')
    // Static trophy markup only — no user input is ever placed in innerHTML.
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"></path>' +
      '<path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3"></path>' +
      '<path d="M12 13v4M9 21h6M10 17h4v4h-4z"></path></svg>'

    var label = document.createElement('span')
    label.className = 'final-label'
    label.textContent = 'Final Answer:'

    var value = document.createElement('span')
    value.className = 'final-value'
    if (Array.isArray(result.sol)) {
      var lines = result.status === 'none' ? [result.sol.join(' ')] : result.sol
      lines.forEach(function (line) {
        var item = document.createElement('span')
        item.className = 'final-var'
        item.textContent = line
        value.appendChild(item)
      })
    }

    var status = document.createElement('span')
    status.className = 'final-status'
    status.textContent = result.status === 'one' ? 'Unique solution'
      : result.status === 'many' ? 'Infinitely many solutions' : 'No solution'

    bar.appendChild(icon)
    bar.appendChild(label)
    bar.appendChild(value)
    bar.appendChild(status)
    answer.appendChild(bar)
  }

  // ---------- 5. One matrix as a table ----------
  function buildMatrixTable(matrix, vars, pivot) {
    var wrap = document.createElement('div')
    wrap.className = 'matrix-wrap step-matrix'

    var table = document.createElement('table')
    table.className = 'matrix'
    var tbody = document.createElement('tbody')

    matrix.forEach(function (row, rowIndex) {
      var tableRow = document.createElement('tr')

      row.forEach(function (fraction, colIndex) {
        var cell = document.createElement('td')
        cell.textContent = str(fraction)

        // step.pv is [row, column] when there is a pivot in this step.
        if (pivot && pivot[0] === rowIndex && pivot[1] === colIndex) {
          cell.className = 'pivot'
        }
        tableRow.appendChild(cell)
      })

      tbody.appendChild(tableRow)
    })

    table.appendChild(tbody)
    wrap.appendChild(table)
    return wrap
  }

  // ---------- 6. Step cards ----------
  function makeStepCard(number, title, whyText, variant) {
    var card = document.createElement('div')
    card.className = 'step-card'
    if (variant) card.classList.add('step-card--' + variant)

    var badge = document.createElement('span')
    badge.className = 'step-number'
    badge.textContent = number

    var text = document.createElement('div')
    text.className = 'step-text'

    var titleNode = document.createElement('p')
    titleNode.className = 'step-title'
    if (title.indexOf('<') === -1) titleNode.textContent = title
    else titleNode.innerHTML = title // solver.js row labels only contain <sub> tags

    text.appendChild(titleNode)

    if (whyText) {
      var why = document.createElement('p')
      why.className = 'step-why'
      why.textContent = whyText
      text.appendChild(why)
    }

    card.appendChild(badge)
    card.appendChild(text)
    return { card: card, text: text }
  }

  // The user's own equations, shown verbatim beside a curly brace.
  function renderOriginalSystem(systemText, number) {
    var built = makeStepCard(number, 'Original System of Equations')
    var system = document.createElement('div')
    system.className = 'system-lines'

    var brace = document.createElement('span')
    brace.className = 'system-brace'
    brace.setAttribute('aria-hidden', 'true')
    brace.textContent = '{'

    var lines = document.createElement('div')
    lines.className = 'system-equations'
    systemText.split(/[\r\n;]+/).forEach(function (line) {
      line = line.trim()
      if (!line) return
      var p = document.createElement('p')
      p.textContent = line
      lines.appendChild(p)
    })

    system.appendChild(brace)
    system.appendChild(lines)
    built.text.appendChild(system)
    return built.card
  }

  function renderSteps(result, parsed, systemText) {
    var fragment = document.createDocumentFragment()
    var number = 1

    // 1. The system exactly as the user entered it.
    fragment.appendChild(renderOriginalSystem(systemText, number++))

    // 2. The augmented matrix the solver actually receives.
    var converted = makeStepCard(number++, 'Convert to Augmented Matrix')
    converted.text.appendChild(buildMatrixTable(parsed.M, parsed.vars, null))
    fragment.appendChild(converted.card)

    // 3. Every elementary row operation recorded by the solver.
    //    steps[0] is the starting matrix, already shown above.
    result.steps.slice(1).forEach(function (step) {
      var card = makeStepCard(number++, step.text, step.why, 'operation')
      if (Array.isArray(step.M)) {
        card.card.appendChild(buildMatrixTable(step.M, parsed.vars, step.pv))
      }
      fragment.appendChild(card.card)
    })

    // 4. The reduced row echelon form produced by the solver.
    var rref = makeStepCard(number++, 'Reduced Row Echelon Form (RREF)', null, 'result')
    rref.text.appendChild(buildMatrixTable(result.M, parsed.vars, null))
    fragment.appendChild(rref.card)

    // Gentle staggered entrance for the freshly generated cards.
    Array.prototype.forEach.call(fragment.children, function (card, i) {
      card.style.animationDelay = Math.min(i * 35, 350) + 'ms'
    })

    steps.appendChild(fragment)
  }

  // ---------- 7. Solve flow ----------
  function solveFlow() {
    clearResults()
    updateCharCount()

    if (typeof parse !== 'function' || typeof solve !== 'function' || typeof str !== 'function') {
      errorBox.textContent = 'The solver scripts did not load. Reload the page and try again.'
      return
    }

    try {
      var systemText = input.value
      var parsed = parse(systemText)
      var result = solve(parsed.M, parsed.vars)
      renderAnswer(result)
      renderSteps(result, parsed, systemText)
      revealSolution()
    } catch (err) {
      showError(err)
    }
  }

  // ---------- 8. Scan flow ----------
  async function handleFileChosen(event) {
    var file = event.target.files && event.target.files[0]
    if (!file) return

    errorBox.textContent = ''

    if (typeof scanImage !== 'function') {
      errorBox.textContent = 'Scanning is unavailable. Check your connection and reload the page.'
      fileInput.value = ''
      return
    }

    scanBtn.disabled = true
    if (scanLabel) scanLabel.textContent = 'Reading image...'

    try {
      var text = await scanImage(file)
      // The text stays editable; scanning never solves automatically.
      input.value = text
      updateCharCount()
    } catch (err) {
      showError(err)
    } finally {
      scanBtn.disabled = false
      if (scanLabel) scanLabel.textContent = 'Scan'
      // Let the same photo be chosen again.
      fileInput.value = ''
    }
  }

  // ---------- 9. Wire everything up ----------
  EXAMPLES.forEach(function (example) {
    var chip = document.createElement('button')
    chip.type = 'button'
    chip.textContent = example.label
    chip.title = example.system
    chip.addEventListener('click', function () {
      input.value = example.system
      updateCharCount()
      solveFlow()
    })
    examples.appendChild(chip)
  })

  input.addEventListener('input', updateCharCount)
  solveBtn.addEventListener('click', solveFlow)
  scanBtn.addEventListener('click', function () {
    fileInput.click()
  })
  fileInput.addEventListener('change', handleFileChosen)
  updateCharCount()
})

```

## www/js/fraction.js
```js
// Exact fractions with BigInt, so answers are 3/10, never 0.30000000000000004.
// A fraction is { n: BigInt, d: BigInt }: always reduced, and d > 0n (the sign lives on n).

function gcd(a, b) {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b !== 0n) {
    var t = a % b;
    a = b;
    b = t;
  }
  return a;
}

// Accepts a BigInt, integer Number or integer string. Rejects 0.5 so floats never sneak in.
function toBig(x) {
  if (typeof x === 'number' && !Number.isInteger(x)) {
    throw new Error('Fractions need whole-number parts, got ' + x);
  }
  return BigInt(x);
}

// Builds a reduced fraction. F(6, 4) -> 3/2, F(5) -> 5.
function F(n, d) {
  n = toBig(n);
  d = d === undefined ? 1n : toBig(d);
  if (d === 0n) throw new Error('Division by zero');
  if (n === 0n) return { n: 0n, d: 1n };
  if (d < 0n) { n = -n; d = -d; }
  var g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
function div(a, b) { return F(a.n * b.d, a.d * b.n); }   // F() throws on a zero divisor
function neg(a) { return F(-a.n, a.d); }
function abs(a) { return a.n < 0n ? F(-a.n, a.d) : a; }
function isZ(a) { return a.n === 0n; }
function isOne(a) { return a.n === 1n && a.d === 1n; }

// Display text with a real minus sign (U+2212): "3", "−3", "3/2", "−3/2".
function str(a) {
  var s = a.d === 1n ? a.n.toString() : a.n + '/' + a.d;
  return s.replace('-', '\u2212');
}

if (typeof module !== 'undefined') module.exports = { F, add, sub, mul, div, neg, abs, isZ, isOne, str };  // for the Node tests
```

## www/js/intro.js
```js
/* ============================================================
   FILE:   www/js/intro.js
   Purpose: Drive the one-time opening overlay and reveal the
            existing application. Presentation only — it never
            touches parse/solve/scan or any calculator state.
   ============================================================ */
(function () {
  'use strict';

  var overlay = document.getElementById('intro');
  if (!overlay) return;

  var SEEN_KEY = 'linearsolve.intro.seen';
  var REVEAL_AT_MS = 4100; // brief hold after the last beat, then the dissolve
  var DISSOLVE_MS = 550;   // ~4.65s end to end

  var seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { /* storage may be unavailable */ }

  var reduced = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var finished = false;
  var revealTimer = null;

  function markSeen() {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* ignore */ }
  }

  function removeOverlay() {
    overlay.classList.add('intro--gone');
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  }

  function finish() {
    if (finished) return;
    finished = true;
    if (revealTimer) clearTimeout(revealTimer);
    window.removeEventListener('pointerdown', onSkip, true);
    window.removeEventListener('keydown', onKeyDown, true);

    document.body.classList.remove('intro-active');
    document.body.classList.add('intro-done');
    overlay.classList.add('intro--leaving');
    markSeen();
    setTimeout(removeOverlay, DISSOLVE_MS);
  }

  function onSkip() { finish(); }
  function onKeyDown(event) {
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') finish();
  }

  // Reduced motion, or a repeat visit in the same tab: no intro, no waiting.
  if (reduced || seen) {
    document.body.classList.remove('intro-active');
    document.body.classList.add('intro-done');
    removeOverlay();
    markSeen();
    return;
  }

  document.body.classList.add('intro-active');
  revealTimer = setTimeout(finish, REVEAL_AT_MS);
  window.addEventListener('pointerdown', onSkip, true);
  window.addEventListener('keydown', onKeyDown, true);
})();

```

## www/js/ocr.js
```js
// Reads a photo of printed equations and returns text for the user to review and edit.
// It never solves anything.
//
// scanImage(file) -> Promise<string>   rejects with a readable Error on failure
// clean(rawText)  -> string            normalizes OCR output
// Needs the global "Tesseract" (loaded from a CDN in index.html).

// Fix symbols OCR commonly gets wrong, drop stray characters, keep only lines with "=".
function clean(rawText) {
  return rawText
    .replace(/×/g, '*')
    .replace(/[−–—‒]/g, '-')
    .replace(/[＝≡]/g, '=')
    .replace(/[^A-Za-z0-9 +\-*/.;=\r\n]/g, '')
    .split(/\r?\n/)
    .map(function (line) { return line.trim(); })
    .filter(function (line) { return line.indexOf('=') !== -1; })
    .join('\n');
}

async function scanImage(file) {
  if (!file) {
    throw new Error('No image selected. Choose a photo of your equations.');
  }
  if (file.type.indexOf('image/') !== 0) {
    throw new Error('That file is not an image. Choose a photo or screenshot of your equations.');
  }
  if (typeof Tesseract === 'undefined') {
    throw new Error('Scanning needs an internet connection the first time.');
  }

  var result;
  try {
    result = await Tesseract.recognize(file, 'eng');
  } catch (err) {
    throw new Error('Could not read the image. Try a clearer, well-lit photo.');
  }

  var cleaned = clean(result.data.text || '');
  if (cleaned === '') {
    throw new Error('No equations found. Try a clearer photo or type them in.');
  }
  return cleaned;
}

if (typeof module !== 'undefined') module.exports = { clean, scanImage };  // for the Node tests
```

## www/js/parser.js
```js
// Turns text like "2x + y = 8" into an augmented matrix of exact fractions.
// Everything after "=" is moved to the left, so variables on both sides work.
//
// parse(text) -> { vars: ['x','y',...], M }   each row of M is [coef_1, ..., coef_n, constant]
// Throws an Error with a readable message on bad input.
// Supports: 3x  -y  x  1/2x  0.5y  2*x  plain numbers.   Not supported: parentheses, x/2, long names.

// Browser: fraction.js functions are globals (window). Node: load the file.
var FR = typeof module !== 'undefined' ? require('./fraction.js') : window;

// "12" -> 12, "0.5" -> 1/2, ".25" -> 1/4, "5." -> 5. Exact, no floats.
function decimalToFraction(s) {
  var dot = s.indexOf('.');
  if (dot === -1) return FR.F(BigInt(s));
  var places = s.length - dot - 1;
  return FR.F(BigInt(s.replace('.', '')), 10n ** BigInt(places));
}

// A number at the start of a string: 12, 0.5, .25 or 5.
var NUMBER_AT_START = /^(\d+\.?\d*|\.\d+)/;

// Parses one side of an equation into { coefs: { letter: Fraction }, c: Fraction }.
// k is the equation number, used in error messages.
function parseSide(s, k) {
  var coefs = {};
  var c = FR.F(0n);
  var i = 0;

  while (i < s.length) {
    // 1. Signs: any run of + and -. The first term may have none.
    var negative = false;
    while (s[i] === '+' || s[i] === '-') {
      if (s[i] === '-') negative = !negative;
      i++;
    }
    if (i >= s.length) {
      throw new Error('Equation ' + k + ' ends with a + or \u2212 and nothing after it.');
    }

    // 2. Optional number, or a fraction like 1/2.
    var val = null;
    var m = NUMBER_AT_START.exec(s.slice(i));
    if (m) {
      val = decimalToFraction(m[1]);
      i += m[1].length;
      if (s[i] === '/') {
        i++;
        var m2 = NUMBER_AT_START.exec(s.slice(i));
        if (!m2) {
          throw new Error('Equation ' + k + ': after \u201C/\u201D there must be a number. ' +
                          'Write x/2 as 1/2x.');
        }
        var den = decimalToFraction(m2[1]);
        if (FR.isZ(den)) throw new Error('Equation ' + k + ' divides by zero.');
        val = FR.div(val, den);
        i += m2[1].length;
      }
    }

    // 3. Optional "*", only between a number and a variable.
    var star = false;
    if (s[i] === '*') {
      if (val === null) {
        throw new Error('Equation ' + k + ': \u201C*\u201D must come after a number, like 2*x.');
      }
      star = true;
      i++;
    }

    // 4. Optional single-letter variable.
    var letter = null;
    if (i < s.length && /[A-Za-z]/.test(s[i])) {
      letter = s[i];
      i++;
    }
    if (star && letter === null) {
      throw new Error('Equation ' + k + ': after \u201C*\u201D write a variable letter, like 2*x.');
    }
    if (val === null && letter === null) {
      throw new Error('Equation ' + k + ' has an unexpected character \u201C' + s[i] + '\u201D.');
    }

    // 5. The term must end here, or at the next term's sign.
    if (i < s.length && s[i] !== '+' && s[i] !== '-') {
      var ch = s[i];
      if (/[A-Za-z]/.test(ch)) {
        throw new Error('Equation ' + k + ': variables must be single letters, and terms must be ' +
                        'separated by + or \u2212 (found \u201C' + s.slice(i - 1, i + 1) + '\u201D).');
      }
      if (ch === '/') {
        throw new Error('Equation ' + k + ': division is only supported as a number fraction, ' +
                        'like 1/2x. Write x/2 as 1/2x.');
      }
      throw new Error('Equation ' + k + ' has an unexpected character \u201C' + ch + '\u201D.');
    }

    // 6. Record the term.
    var term = val === null ? FR.F(1n) : val;
    if (negative) term = FR.neg(term);
    if (letter === null) {
      c = FR.add(c, term);
    } else {
      coefs[letter] = coefs[letter] === undefined ? term : FR.add(coefs[letter], term);
    }
  }

  return { coefs: coefs, c: c };
}

function parse(text) {
  if (typeof text !== 'string') throw new Error('Please type a system of equations.');

  // Accept the minus and times signs the app displays.
  var normalized = text.replace(/\u2212/g, '-').replace(/\u00D7/g, '*');

  var lines = normalized.split(/[\r\n;]+/)
    .map(function (l) { return l.trim(); })
    .filter(function (l) { return l.length > 0; });
  if (lines.length === 0) throw new Error('Please type at least one equation.');

  var parsed = [];
  var letters = {};

  for (var e = 0; e < lines.length; e++) {
    var k = e + 1;
    var eq = lines[e].replace(/\s+/g, '');

    if (/[()\[\]{}]/.test(eq)) {
      throw new Error('Equation ' + k + ': parentheses are not supported yet. Expand them first ' +
                      '(write 2x + 2y instead of 2(x + y)).');
    }

    var parts = eq.split('=');
    if (parts.length !== 2) {
      throw new Error('Equation ' + k + ' needs exactly one \u201C=\u201D sign.');
    }
    if (parts[0] === '') throw new Error('Equation ' + k + ' has nothing before the \u201C=\u201D sign.');
    if (parts[1] === '') throw new Error('Equation ' + k + ' has nothing after the \u201C=\u201D sign.');

    var left = parseSide(parts[0], k);
    var right = parseSide(parts[1], k);

    // Move everything to the left: coef = left - right, constant = right - left.
    var coefs = {};
    var name;
    for (name in left.coefs) coefs[name] = left.coefs[name];
    for (name in right.coefs) {
      coefs[name] = coefs[name] === undefined ? FR.neg(right.coefs[name])
                                              : FR.sub(coefs[name], right.coefs[name]);
    }
    for (name in coefs) letters[name] = true;

    parsed.push({ coefs: coefs, c: FR.sub(right.c, left.c) });
  }

  var vars = Object.keys(letters).sort();
  if (vars.length === 0) {
    throw new Error('No variables found. Write equations like \u201C2x + y = 8\u201D.');
  }

  // Build the matrix: one column per variable (0 if missing), then the constant.
  var M = parsed.map(function (p) {
    var row = vars.map(function (v) { return p.coefs[v] === undefined ? FR.F(0n) : p.coefs[v]; });
    row.push(p.c);
    return row;
  });

  return { vars: vars, M: M };
}

if (typeof module !== 'undefined') module.exports = { parse };  // for the Node tests
```

## www/js/solver.js
```js
// Gauss-Jordan elimination on an augmented matrix of exact fractions.
// Every row operation is recorded as a step so the UI can show the work.
//
// solve(M, vars) -> {
//   steps:  [{ text, why, M, pv: [row, col] | null }],   steps[0] is the start, with pv: null
//   status: 'one' | 'none' | 'many',
//   sol:    ['x = 2', 'z is free (any value)', ...],
//   free:   names of free variables,
//   M:      final reduced matrix
// }
// The matrix you pass in is never changed. Per pivot column the order is:
// swap, scale to 1, then clear the column in ALL other rows (above and below).

// Browser: fraction.js functions are globals (window). Node: load the file.
var FR = typeof module !== 'undefined' ? require('./fraction.js') : window;

// ---------- helpers ----------

function copyM(M) { return M.map(function (row) { return row.slice(); }); }

// Row label, 0-based in and 1-based out: rl(1) -> R<sub>2</sub>
function rl(i) { return 'R<sub>' + (i + 1) + '</sub>'; }

// Multiplier written before a row label: 1 is omitted, fractions get brackets.
function coefText(f) {
  if (FR.isOne(f)) return '';
  if (f.n === -1n && f.d === 1n) return '\u2212';
  var s = FR.str(f);
  return f.d === 1n ? s : '(' + s + ')';
}

// Builds "4 − 2y + z" from a constant and a list of { coef, v } terms.
function expression(constant, terms) {
  var out = FR.isZ(constant) ? '' : FR.str(constant);
  terms.forEach(function (t) {
    if (FR.isZ(t.coef)) return;
    var minus = t.coef.n < 0n;
    var a = FR.abs(t.coef);
    var body = (FR.isOne(a) ? '' : FR.str(a)) + t.v;
    if (out === '') out = (minus ? '\u2212' : '') + body;
    else out += (minus ? ' \u2212 ' : ' + ') + body;
  });
  return out === '' ? '0' : out;
}

// ---------- main ----------

function solve(Minput, vars) {
  var M = copyM(Minput);
  var rows = M.length;
  var n = vars.length;       // constants live in column n
  var steps = [];
  var pivotRow = {};         // pivotRow[col] = row holding that column's pivot

  steps.push({
    text: 'Starting augmented matrix',
    why: 'Each row is one equation. The last column holds the constants.',
    M: copyM(M),
    pv: null
  });

  var r = 0;                 // next row that needs a pivot
  for (var c = 0; c < n && r < rows; c++) {
    // 1. Find a nonzero entry in column c, at or below row r.
    var p = -1;
    for (var i = r; i < rows; i++) {
      if (!FR.isZ(M[i][c])) { p = i; break; }
    }
    if (p === -1) continue;  // no pivot: this variable is free

    // 2. Swap it into place.
    if (p !== r) {
      var tmp = M[p]; M[p] = M[r]; M[r] = tmp;
      steps.push({
        text: rl(r) + ' \u2194 ' + rl(p),
        why: 'Row ' + (r + 1) + ' has a 0 in the ' + vars[c] + ' column, so swap it with row ' +
             (p + 1) + ' to get a nonzero pivot.',
        M: copyM(M),
        pv: [r, c]
      });
    }

    // 3. Scale the pivot row so the pivot is 1.
    var pivot = M[r][c];
    if (!FR.isOne(pivot)) {
      var inv = FR.div(FR.F(1n), pivot);
      for (var j = 0; j < M[r].length; j++) M[r][j] = FR.mul(M[r][j], inv);
      steps.push({
        text: rl(r) + ' \u2192 ' + coefText(inv) + rl(r),
        why: 'Divide row ' + (r + 1) + ' by ' + FR.str(pivot) + ' so the pivot becomes 1.',
        M: copyM(M),
        pv: [r, c]
      });
    }

    // 4. Clear the rest of the column, above AND below (this is Gauss-Jordan).
    for (var k = 0; k < rows; k++) {
      if (k === r) continue;
      var f = M[k][c];
      if (FR.isZ(f)) continue;
      for (var j2 = 0; j2 < M[k].length; j2++) {
        M[k][j2] = FR.sub(M[k][j2], FR.mul(f, M[r][j2]));
      }
      var positive = f.n > 0n;
      var size = FR.abs(f);
      steps.push({
        text: rl(k) + ' \u2192 ' + rl(k) + (positive ? ' \u2212 ' : ' + ') + coefText(size) + rl(r),
        why: (positive ? 'Subtract ' : 'Add ') + (FR.isOne(size) ? '' : FR.str(size) + ' times ') +
             'row ' + (r + 1) + (positive ? ' from ' : ' to ') + 'row ' + (k + 1) +
             ' to make its ' + vars[c] + ' entry 0.',
        M: copyM(M),
        pv: [r, c]
      });
    }

    pivotRow[c] = r;
    r++;
  }

  // ---------- read the result ----------

  // No solution: a row of all-zero coefficients with a nonzero constant (0 = something).
  for (var a = 0; a < rows; a++) {
    if (M[a].slice(0, n).every(FR.isZ) && !FR.isZ(M[a][n])) {
      return {
        steps: steps,
        status: 'none',
        sol: ['No solution: row ' + (a + 1) + ' reads 0 = ' + FR.str(M[a][n]) + ', which is impossible.'],
        free: [],
        M: M
      };
    }
  }

  var freeCols = [];
  for (var col = 0; col < n; col++) {
    if (!(col in pivotRow)) freeCols.push(col);
  }

  // Each pivot variable = constant minus (its entry in each free column) times that free variable.
  var sol = [];
  for (col = 0; col < n; col++) {
    if (!(col in pivotRow)) {
      sol.push(vars[col] + ' is free (any value)');
      continue;
    }
    var row = pivotRow[col];
    var terms = freeCols.map(function (fc) { return { coef: FR.neg(M[row][fc]), v: vars[fc] }; });
    sol.push(vars[col] + ' = ' + expression(M[row][n], terms));
  }

  return {
    steps: steps,
    status: freeCols.length === 0 ? 'one' : 'many',
    sol: sol,
    free: freeCols.map(function (fc) { return vars[fc]; }),
    M: M
  };
}

if (typeof module !== 'undefined') module.exports = { solve };  // for the Node tests
```

