// Run: node tests/solver.test.js
// Cases 1-7 come from README section 8. Add new cases; never loosen old ones.

var parse = require('../www/js/parser.js').parse;
var solve = require('../www/js/solver.js').solve;
var str = require('../www/js/fraction.js').str;
var clean = require('../www/js/ocr.js').clean;

// Expected output formatting constants used when checking solver results.
var MINUS = '\u2212';
var D = ' is free (any value)';

// Valid equation systems covering unique, inconsistent, infinite, fractional, and decimal cases.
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

// Invalid equation strings that parse() must reject with a readable Error.
var BAD_INPUT = ['x + y', 'x + y =', '2(x + y) = 6', 'x/2 = 1', '3 = 3', ''];

// Running pass/fail counters for the final exit summary.
var passed = 0;
var failed = 0;

// Formats a fraction matrix as a single comparable string to detect unintended mutations.
function show(M) {
  return M.map(function (row) { return row.map(str).join(' '); }).join(' | ');
}

// Records and prints whether an individual test case passed or failed.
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

// Verify parsing, Gauss-Jordan solving, immutability of input M, and initial step pivot.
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

// Verify that malformed equations throw an Error with a non-empty message.
BAD_INPUT.forEach(function (text) {
  var threw = false;
  try { parse(text); } catch (e) { threw = e instanceof Error && e.message.length > 0; }
  check('bad input rejected: ' + JSON.stringify(text), threw ? [] : ['parse() should throw']);
});

check('ocr clean()', same(clean('2x \u00D7 y \uFF1D 8\nhello\n x \u2212 y = 1'), '2x * y = 8\nx - y = 1') ? [] : ['unexpected output']);

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);