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
  // Count digits after the decimal point and divide by 10^places (e.g. 0.25 -> 25/100 -> 1/4).
  var places = s.length - dot - 1;
  return FR.F(BigInt(s.replace('.', '')), 10n ** BigInt(places));
}

// A number at the start of a string: 12, 0.5, .25 or 5.
var NUMBER_AT_START = /^(\d+\.?\d*|\.\d+)/;

// Parses one side of an equation into { coefs: { letter: Fraction }, c: Fraction }.
// k is the equation number, used in error messages.
function parseSide(s, k) {
  // coefs maps each variable letter to its summed fraction; c holds the plain constant sum.
  var coefs = {};
  var c = FR.F(0n);
  // Current character index while scanning the expression from left to right.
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
      // If followed by "/", parse the denominator and divide to form an exact fraction.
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
    // A variable written without a number (like x or -y) has an implied coefficient of 1.
    var term = val === null ? FR.F(1n) : val;
    if (negative) term = FR.neg(term);
    // Add plain numbers to the constant total, or combine like variable terms.
    if (letter === null) {
      c = FR.add(c, term);
    } else {
      coefs[letter] = coefs[letter] === undefined ? term : FR.add(coefs[letter], term);
    }
  }

  return { coefs: coefs, c: c };
}

// Validates the full equation system and builds the sorted variable list and matrix.
function parse(text) {
  if (typeof text !== 'string') throw new Error('Please type a system of equations.');

  // Accept the minus and times signs the app displays.
  var normalized = text.replace(/\u2212/g, '-').replace(/\u00D7/g, '*');

  // Split input into individual equations on newlines or semicolons, ignoring blank lines.
  var lines = normalized.split(/[\r\n;]+/)
    .map(function (l) { return l.trim(); })
    .filter(function (l) { return l.length > 0; });
  if (lines.length === 0) throw new Error('Please type at least one equation.');

  // parsed stores each equation's normalized terms; letters tracks all variables seen.
  var parsed = [];
  var letters = {};

  for (var e = 0; e < lines.length; e++) {
    // 1-based equation number shown to the user in validation messages.
    var k = e + 1;
    // Strip all spaces so terms like "2 x + y" parse cleanly.
    var eq = lines[e].replace(/\s+/g, '');

    if (/[()\[\]{}]/.test(eq)) {
      throw new Error('Equation ' + k + ': parentheses are not supported yet. Expand them first ' +
                      '(write 2x + 2y instead of 2(x + y)).');
    }

    // Every equation must have a left-hand side and a right-hand side around one "=".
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

  // Sort variable names alphabetically so matrix columns follow a predictable order.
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