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

## www/css/style.css
```css
/* Mobile-first: styled for a phone screen, then widened for desktop. */

/* ---------- Colors and fonts ---------- */
:root {
  --ink: #16233f;
  --ink-soft: #52607a;
  --paper: #f4f7fb;
  --card: #ffffff;
  --rule: #d5dde9;
  --grid: #e3e9f2;
  --brand: #1e3a8a;
  --brand-hover: #17306f;
  --hi: #ffd84d;            /* highlighter yellow for the pivot */
  --err-bg: #fdecea;
  --err-line: #c0392b;
  --err-ink: #7a1f16;

  --sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --serif: Georgia, "Times New Roman", serif;
  --mono: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace;
}

/* ---------- Page ---------- */
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  padding: 16px;
  font: 16px/1.5 var(--sans);   /* 16px minimum stops iOS zooming on focus */
  color: var(--ink);
  background-color: var(--paper);
  /* graph paper */
  background-image:
    linear-gradient(var(--grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 24px 24px;
}

main { max-width: 720px; margin: 0 auto; min-width: 0; }

h1, h2 { font-family: var(--serif); line-height: 1.25; margin: 0 0 .5rem; }
h1 { font-size: 1.75rem; }
p { margin: 0 0 .75rem; }

:focus-visible { outline: 3px solid var(--brand); outline-offset: 2px; }

/* ---------- Input ---------- */
#input {
  display: block;
  width: 100%;
  min-height: 9.5rem;            /* about 4 equations */
  padding: 12px;
  font: 1.0625rem/1.6 var(--mono);
  color: var(--ink);
  background: var(--card);
  border: 1px solid var(--rule);
  border-radius: 8px;
  resize: vertical;
}

/* ---------- Buttons ---------- */
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }

#solveBtn, #scanBtn {
  min-height: 44px;
  padding: 0 20px;
  font: 600 1rem var(--sans);
  border-radius: 8px;
  cursor: pointer;
}
#solveBtn {
  flex: 1 1 10rem;
  color: #fff;
  background: var(--brand);
  border: 1px solid var(--brand);
}
#solveBtn:hover { background: var(--brand-hover); }
#scanBtn {
  color: var(--brand);
  background: var(--card);
  border: 1px solid var(--brand);
}
#scanBtn:hover { background: #eaf0ff; }
#solveBtn:disabled, #scanBtn:disabled { opacity: .55; cursor: not-allowed; }

/* ---------- Example chips ---------- */
#examples { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 16px; }
#examples button {
  min-height: 36px;
  padding: 0 14px;
  font: .9375rem var(--mono);
  color: var(--ink);
  background: var(--card);
  border: 1px solid var(--rule);
  border-radius: 999px;
  cursor: pointer;
}
#examples button:hover { border-color: var(--brand); }

/* ---------- Error message (hidden when empty) ---------- */
#error {
  margin: 0 0 16px;
  padding: 12px 14px;
  color: var(--err-ink);
  background: var(--err-bg);
  border: 1px solid var(--err-line);
  border-left-width: 5px;
  border-radius: 8px;
}
#error:empty { display: none; }

/* ---------- Answer (hidden when empty) ---------- */
#answer {
  margin: 0 0 20px;
  padding: 16px;
  background: var(--card);
  border: 2px solid var(--ink);
  border-radius: 8px;
  font-size: 1.25rem;
  overflow-wrap: anywhere;
}
#answer:empty { display: none; }
#answer h2 { font-size: 1.375rem; }
#answer ul { margin: 0; padding: 0; list-style: none; }
#answer li { font: 1.375rem/1.7 var(--serif); }

/* ---------- Step cards ---------- */
#steps { counter-reset: step -1; }   /* the starting matrix is step 0 */

.step {
  counter-increment: step;
  margin: 0 0 12px;
  padding: 14px;
  background: var(--card);
  border: 1px solid var(--rule);
  border-radius: 8px;
  min-width: 0;
}
.step-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font: 600 1.0625rem var(--serif);
  margin: 0 0 .25rem;
}
.step-title::before {            /* round step number */
  content: counter(step);
  flex: none;
  min-width: 1.75rem;
  padding: 0 .4rem;
  text-align: center;
  font: 600 .875rem/1.75rem var(--sans);
  color: #fff;
  background: var(--ink);
  border-radius: 999px;
}
.step-why { color: var(--ink-soft); margin: 0 0 .75rem; }

/* ---------- Matrix ---------- */
.matrix-wrap { max-width: 100%; overflow-x: auto; }   /* wide matrices scroll here, not the page */
.matrix {
  margin: 0 auto;
  border-collapse: collapse;
  font: 1rem var(--mono);
  font-variant-numeric: tabular-nums;
  border-left: 2px solid var(--ink);    /* [ ] brackets */
  border-right: 2px solid var(--ink);
  border-radius: 6px;
}
.matrix td {
  min-width: 2.75rem;
  padding: 6px 10px;
  text-align: center;
  white-space: nowrap;
}
.matrix td:last-child { border-left: 2px dashed var(--ink-soft); }   /* divider before the constants */
.matrix td.pivot { background: var(--hi); font-weight: 700; border-radius: 4px; }

/* ---------- Wider screens ---------- */
@media (min-width: 600px) {
  body { padding: 32px 24px; }
  h1 { font-size: 2.125rem; }
  #solveBtn { flex: 0 0 auto; }
  .step { padding: 16px 20px; }
}
```

## www/index.html
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Gauss-Jordan Solver</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <main>
    <h1>Gauss-Jordan Solver</h1>
    <p>Type a system of linear equations, one per line, or scan it from a photo.</p>

    <label for="input">Equations</label>
    <textarea id="input" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="2x + y = 8&#10;x - y = 1"></textarea>

    <div class="actions">
      <button id="solveBtn" type="button">Solve</button>
      <button id="scanBtn" type="button">Scan</button>
      <input type="file" id="fileInput" accept="image/*" capture="environment" hidden>
    </div>

    <div id="examples" aria-label="Examples"></div>

    <div id="error" role="alert"></div>
    <section id="answer" aria-live="polite"></section>
    <section id="steps"></section>
  </main>

  <!-- Order matters: later scripts use the earlier ones. -->
  <script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
  <script src="js/fraction.js"></script>
  <script src="js/parser.js"></script>
  <script src="js/solver.js"></script>
  <script src="js/ocr.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

## www/js/app.js
```js
// Connects the page to the parser, solver and scanner. The only file that touches the page.
//   parse(text) -> { vars, M }      solve(M, vars) -> { steps, status, sol, free, M }
//   scanImage(file) -> Promise<text>   str(fraction) -> display text

document.addEventListener('DOMContentLoaded', function () {
  var input = document.getElementById('input');
  var solveBtn = document.getElementById('solveBtn');
  var scanBtn = document.getElementById('scanBtn');
  var fileInput = document.getElementById('fileInput');
  var examples = document.getElementById('examples');
  var errorBox = document.getElementById('error');
  var answer = document.getElementById('answer');
  var steps = document.getElementById('steps');

  var EXAMPLES = [
    { label: '3 variables', system: '2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3' },
    { label: '2 variables', system: 'x + y = 3\nx - y = 1' },
    { label: 'No solution', system: 'x + y = 2\nx + y = 5' },
    { label: 'Infinitely many', system: 'x + 2y - z = 4\n2x + 4y - 2z = 8' },
  ];

  var TITLES = { one: 'Unique solution', none: 'No solution', many: 'Infinitely many solutions' };

  function showError(err) {
    errorBox.textContent = err.message || 'Something went wrong. Please try again.';
  }

  // Heading plus one line per answer (e.g. "x = 2").
  function renderAnswer(result) {
    var heading = document.createElement('h2');
    heading.textContent = TITLES[result.status];
    answer.appendChild(heading);

    var list = document.createElement('ul');
    result.sol.forEach(function (line) {
      var item = document.createElement('li');
      item.textContent = line;
      list.appendChild(item);
    });
    answer.appendChild(list);
  }

  // One matrix as a table. pivot is [row, col] (highlighted) or null.
  function buildMatrixTable(matrix, pivot) {
    var wrap = document.createElement('div');
    wrap.className = 'matrix-wrap';
    var table = document.createElement('table');
    table.className = 'matrix';
    var tbody = document.createElement('tbody');

    matrix.forEach(function (row, r) {
      var tr = document.createElement('tr');
      row.forEach(function (fraction, c) {
        var td = document.createElement('td');
        td.textContent = str(fraction);
        if (pivot && pivot[0] === r && pivot[1] === c) td.className = 'pivot';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  // One card per step: what was done, why, and the matrix afterwards.
  function renderSteps(stepList) {
    stepList.forEach(function (step) {
      var card = document.createElement('div');
      card.className = 'step';

      var title = document.createElement('p');
      title.className = 'step-title';
      title.innerHTML = step.text;   // safe: written by solver.js (only <sub> tags), never user input
      card.appendChild(title);

      var why = document.createElement('p');
      why.className = 'step-why';
      why.textContent = step.why;
      card.appendChild(why);

      card.appendChild(buildMatrixTable(step.M, step.pv));
      steps.appendChild(card);
    });
  }

  function solveFlow() {
    errorBox.textContent = '';
    answer.textContent = '';
    steps.textContent = '';

    try {
      var parsed = parse(input.value);
      var result = solve(parsed.M, parsed.vars);
      renderAnswer(result);
      renderSteps(result.steps);
    } catch (err) {
      showError(err);
    }
  }

  // Scan a photo into the textbox. It never solves, so the user can fix OCR mistakes first.
  async function handleFileChosen(event) {
    var file = event.target.files[0];
    if (!file) return;

    errorBox.textContent = '';
    scanBtn.disabled = true;
    scanBtn.textContent = 'Reading image...';

    try {
      input.value = await scanImage(file);
    } catch (err) {
      showError(err);
    } finally {
      scanBtn.disabled = false;
      scanBtn.textContent = 'Scan';
      fileInput.value = '';   // lets the same photo be chosen again
    }
  }

  EXAMPLES.forEach(function (example) {
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = example.label;
    chip.title = example.system;
    chip.addEventListener('click', function () {
      input.value = example.system;
      solveFlow();
    });
    examples.appendChild(chip);
  });

  solveBtn.addEventListener('click', solveFlow);
  scanBtn.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', handleFileChosen);
});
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

