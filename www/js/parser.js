/* ============================================================
   FILE:   www/js/parser.js
   OWNER:  Track A (Math core), name: ______
   STATUS: DONE (verified against README section 8 cases 1-7)

   PURPOSE
   Turns the user's text into an augmented matrix of exact
   fractions. Everything after "=" is moved to the left, so
   variables on both sides work.

   CONTRACT (README section 5, do not change)
   parse(text: string) -> { vars: string[], M: Fraction[][] }
   - vars is the sorted list of variable letters, e.g. ['x','y','z']
   - M rows are [coef_1, ..., coef_n, constant]
   - throws an Error with a user-readable message on bad input
   - equations are separated by a newline or ";"
   - variables are single letters; whitespace is ignored

   SUPPORTED:     3x  -y  x  1/2x  0.5y  2*x  plain numbers,
                  variables on both sides of "="
   NOT SUPPORTED: parentheses, x/2 (write 1/2x), multi-letter names

   DEPENDS ON: fraction.js (never use floating point here)
   DO NOT EDIT: fraction.js, solver.js, ocr.js, app.js, index.html
   ============================================================ */

// In Node we require fraction.js; in the browser its functions are globals.
// (Using one prefixed object avoids clashing with those globals.)
var FR = (typeof module !== 'undefined' && typeof require !== 'undefined')
  ? require('./fraction.js')
  : { F: F, add: add, sub: sub, mul: mul, div: div, neg: neg, abs: abs, isZ: isZ, isOne: isOne, str: str };

// "12" -> 12, "0.5" -> 5/10 -> 1/2, ".25" -> 1/4, "5." -> 5. Exact, no floats.
function decimalToFraction(s) {
  var dot = s.indexOf('.');
  if (dot === -1) return FR.F(BigInt(s));
  var digits = s.replace('.', '');
  var places = s.length - dot - 1;
  return FR.F(BigInt(digits), 10n ** BigInt(places));
}

// Matches a number like 12, 0.5, .25 or 5. at the start of a string.
var NUMBER_AT_START = /^(\d+\.?\d*|\.\d+)/;

// Parses one side of an equation (no "=") into { coefs: {letter: Fraction}, c: Fraction }.
function parseSide(s, k) {
  var coefs = {};
  var c = FR.F(0n);
  var i = 0;

  while (i < s.length) {
    // 1. any run of + and - signs (first term may have none)
    var negative = false;
    while (s[i] === '+' || s[i] === '-') {
      if (s[i] === '-') negative = !negative;
      i++;
    }
    if (i >= s.length) {
      throw new Error('Equation ' + k + ' ends with a + or \u2212 and nothing after it.');
    }

    // 2. optional number, optionally a fraction like 1/2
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

    // 3. optional "*" (only between a number and a variable)
    var star = false;
    if (s[i] === '*') {
      if (val === null) {
        throw new Error('Equation ' + k + ': \u201C*\u201D must come after a number, like 2*x.');
      }
      star = true;
      i++;
    }

    // 4. optional single-letter variable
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

    // 5. whatever follows must be the end or the next term's sign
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

    // 6. record the term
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

  // Accept the real minus sign and multiplication sign that other parts of the app display.
  var normalized = text.replace(/\u2212/g, '-').replace(/\u00D7/g, '*');

  var lines = normalized.split(/[\r\n;]+/).map(function (l) { return l.trim(); })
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

    // Move everything to the left: coef = left - right; constant = right - left.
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

  var M = parsed.map(function (p) {
    var row = vars.map(function (v) { return p.coefs[v] === undefined ? FR.F(0n) : p.coefs[v]; });
    row.push(p.c);
    return row;
  });

  return { vars: vars, M: M };
}

// Lets the Node tests import this file. Do not remove.
if (typeof module !== 'undefined') module.exports = { parse };