/* ============================================================
   FILE:   www/js/fraction.js
   OWNER:  Track A (Math core), name: ______
   STATUS: DONE (implemented, see checks in README section 8)

   PURPOSE
   Exact fraction arithmetic using BigInt, so answers are like
   3/10 and never 0.30000000000000004. Used by parser.js and
   solver.js. Never use floating point anywhere in the math.

   CONTRACT (README section 5, do not change)
   A fraction is an object { n: BigInt, d: BigInt }
   - always reduced (lowest terms)
   - always d > 0n (the sign lives on n)
   Exports: F(n, d), add, sub, mul, div, neg, abs, isZ, isOne, str

   DO NOT EDIT: parser.js, solver.js, ocr.js, app.js, index.html
   ============================================================ */

// Euclid's algorithm on BigInt. Always returns a positive result
// (gcd(0n, 0n) returns 0n, but F() never calls it that way).
function gcd(a, b) {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

// Converts a BigInt, an integer Number, or an integer string to BigInt.
// Anything else (like 0.5) is rejected so floats never sneak in.
function toBig(x) {
  if (typeof x === 'bigint') return x;
  if (typeof x === 'number' && !Number.isInteger(x)) {
    throw new Error('Fractions need whole-number parts, got ' + x);
  }
  try {
    return BigInt(x);
  } catch (e) {
    throw new Error('Cannot make a fraction from "' + x + '"');
  }
}

// Builds a reduced fraction with a positive denominator.
function F(n, d) {
  n = toBig(n);
  d = d === undefined ? 1n : toBig(d);
  if (d === 0n) throw new Error('Division by zero');
  if (n === 0n) return { n: 0n, d: 1n };
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
function mul(a, b) { return F(a.n * b.n, a.d * b.d); }

function div(a, b) {
  if (b.n === 0n) throw new Error('Division by zero');
  return F(a.n * b.d, a.d * b.n);
}

function neg(a) { return F(-a.n, a.d); }
function abs(a) { return a.n < 0n ? F(-a.n, a.d) : a; }
function isZ(a) { return a.n === 0n; }
function isOne(a) { return a.n === 1n && a.d === 1n; }

// Display string using the real minus sign (U+2212): "3", "−3", "3/2", "−3/2".
function str(a) {
  const s = a.d === 1n ? a.n.toString() : a.n + '/' + a.d;
  return s.replace('-', '\u2212');
}

// Lets the Node tests import this file. Do not remove.
if (typeof module !== 'undefined') module.exports = { F, add, sub, mul, div, neg, abs, isZ, isOne, str };