// Exact fractions with BigInt, so answers are 3/10, never 0.30000000000000004.
// A fraction is { n: BigInt, d: BigInt }: always reduced, and d > 0n (the sign lives on n).

// Computes the greatest common divisor using the Euclidean algorithm.
// Signs are removed first so simplification works the same for negative fractions.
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
  // Default denominator to 1 when building a whole number.
  d = d === undefined ? 1n : toBig(d);
  if (d === 0n) throw new Error('Division by zero');
  // Normalize zero to 0/1 so every zero fraction has the same shape.
  if (n === 0n) return { n: 0n, d: 1n };
  // Keep the minus sign on the numerator so the denominator is always positive.
  if (d < 0n) { n = -n; d = -d; }
  // Divide numerator and denominator by their GCD to simplify to lowest terms.
  var g = gcd(n, d);
  return { n: n / g, d: d / g };
}

// Fraction arithmetic helpers; F() automatically simplifies every result.
function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
function div(a, b) { return F(a.n * b.d, a.d * b.n); }   // F() throws on a zero divisor
// Sign and comparison helpers used during elimination and output formatting.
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