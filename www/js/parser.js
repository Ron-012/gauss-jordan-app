// ============================================================
// parser.js : "THE TRANSLATOR"
//
// Job: turn the text the user typed, like "2x + y = 8", into an
// augmented matrix (a grid of exact fractions) for solver.js can use.
//
// Big picture of this file (read it in this order):
//   1. decimalToFraction()  small helper: "0.5" -> 1/2
//   2. NUMBER_AT_START      a pattern used to spot numbers in text
//   3. parseSide()          reads ONE side of an equation (left OR right of "=")
//   4. parse()              the main function: handles the whole text, line by line
//
// Result of parse(text):  { vars: ['x','y',...], M }
//   vars = the variable letters found, in alphabetical order
//   M    = the matrix. Each row is one equation: [coef_1, ..., coef_n, constant]
//
// Example:  "2x + y = 8"  and  "x - y = 1"
//   vars = ['x', 'y']
//   M    = [ [2,  1, 8],
//           [1, -1, 1] ]
//
// If the text is bad, it throws an Error with a readable message.
// app.js catches that and shows it in the red banner.


// ---------- Loading the fraction tools ----------
// line decides where to get the fraction functions (F, add, sub, neg, div...).
var FR = typeof module !== 'undefined' ? require('./fraction.js') : window;



// 1. HELPER: decimal text -> exact fraction

function decimalToFraction(s) {
  // Find where the decimal point is (-1 means there is none).
  var dot = s.indexOf('.');
  // No decimal point: it is a whole number, so just make it a fraction.
  // The "n" in BigInt(...) means BigInt, a number type that never loses precision.
  if (dot === -1) return FR.F(BigInt(s));

  // Count the digits after the point. "0.5" has 1 place, "2.75" has 2 places.
  var places = s.length - dot - 1;

  // Remove the point and divide by 10 raised to the number of places.
  // "0.5"  -> 5 / 10^1  = 5/10   = 1/2   (F() reduces it automatically)
  // "2.75" -> 275 / 10^2 = 275/100 = 11/4
  return FR.F(BigInt(s.replace('.', '')), 10n ** BigInt(places));
}



// 2. PATTERN: "a number at the start of a string"
var NUMBER_AT_START = /^(\d+\.?\d*|\.\d+)/;



// 3. parseSide(): read ONE side of an equation


function parseSide(s, k) {
  var coefs = {};          // collects variable coefficients, e.g. { x: 2, y: 1 }
  var c = FR.F(0n);        // collects the plain-number part (the constant), starts at 0
  var i = 0;               // our position in the text (like a finger moving along it)

  // Keep going until we have read every character of this side.
  while (i < s.length) {

    // ---------- STEP 1: Signs ----------
    // 1. Signs: any run of + and -. The first term may have none.
    // Handles things like "+", "-", or even "--" (two minuses cancel into a plus).
    var negative = false;
    while (s[i] === '+' || s[i] === '-') {
      if (s[i] === '-') negative = !negative;   // each minus flips the sign
      i++;                                      // move the finger forward
    }
    // If the text ran out right after a sign, like "2x+", there is no term after it.
    if (i >= s.length) {
      throw new Error('Equation ' + k + ' ends with a + or \u2212 and nothing after it.');
    }

    // ---------- STEP 2: Optional number (or fraction like 1/2) ----------
    // 2. Optional number, or a fraction like 1/2.
    var val = null;                                   // null means "no number found yet"
    var m = NUMBER_AT_START.exec(s.slice(i));         // look for a number starting at position i
    if (m) {
      val = decimalToFraction(m[1]);                  // convert the matched text to an exact fraction
      i += m[1].length;                               // move the finger past the number

      // Did a "/" come right after? Then this is a fraction like 1/2.
      if (s[i] === '/') {
        i++;                                          // skip the "/"
        var m2 = NUMBER_AT_START.exec(s.slice(i));    // read the number AFTER the slash (the denominator)
        if (!m2) {
          throw new Error('Equation ' + k + ': after \u201C/\u201D there must be a number. ' +
                          'Write x/2 as 1/2x.');
        }
        var den = decimalToFraction(m2[1]);
        if (FR.isZ(den)) throw new Error('Equation ' + k + ' divides by zero.');
        val = FR.div(val, den);                       // top / bottom, kept exact
        i += m2[1].length;                            // move the finger past the denominator
      }
    }

    // ---------- STEP 3: Optional "*" ----------
    // 3. Optional "*", only between a number and a variable.
    // Lets people write 2*x instead of 2x.
    var star = false;
    if (s[i] === '*') {
      if (val === null) {
        throw new Error('Equation ' + k + ': \u201C*\u201D must come after a number, like 2*x.');
      }
      star = true;
      i++;
    }

    // ---------- STEP 4: Optional variable letter ----------
    // 4. Optional single-letter variable.
    var letter = null;
    if (i < s.length && /[A-Za-z]/.test(s[i])) {
      letter = s[i];                                  // remember which letter, e.g. "x"
      i++;
    }
    // "2*" with no letter after it is an error.
    if (star && letter === null) {
      throw new Error('Equation ' + k + ': after \u201C*\u201D write a variable letter, like 2*x.');
    }
    // No number AND no letter means we hit something we cannot read (like "@" or "#").
    if (val === null && letter === null) {
      throw new Error('Equation ' + k + ' has an unexpected character \u201C' + s[i] + '\u201D.');
    }

    // ---------- STEP 5: The term must end properly ----------
    // 5. The term must end here, or at the next term's sign.
    // After a term, the next character must be a + or - (a new term) or the end.
    // Anything else means the input is something we do not support.
    if (i < s.length && s[i] !== '+' && s[i] !== '-') {
      var ch = s[i];
      if (/[A-Za-z]/.test(ch)) {
        // Example: "xy" or "2xy". Two letters in a row are not allowed.
        throw new Error('Equation ' + k + ': variables must be single letters, and terms must be ' +
                        'separated by + or \u2212 (found \u201C' + s.slice(i - 1, i + 1) + '\u201D).');
      }
      if (ch === '/') {
        // Example: "x/2". Division after a variable is not allowed.
        throw new Error('Equation ' + k + ': division is only supported as a number fraction, ' +
                        'like 1/2x. Write x/2 as 1/2x.');
      }
      throw new Error('Equation ' + k + ' has an unexpected character \u201C' + ch + '\u201D.');
    }

    // ---------- STEP 6: Record the term ----------
    // 6. Record the term.
    // If there was no number, the coefficient is 1 (so "x" means 1x).
    var term = val === null ? FR.F(1n) : val;
    if (negative) term = FR.neg(term);                // apply the sign collected in step 1

    if (letter === null) {
      // A plain number: add it to the constant.
      c = FR.add(c, term);
    } else {
      // A variable term: add it to that letter's coefficient.
      // If the letter appeared before (like "x + 2x"), the coefficients are combined.
      coefs[letter] = coefs[letter] === undefined ? term : FR.add(coefs[letter], term);
    }
    // The loop now repeats for the next term, starting from the finger's position.
  }

  return { coefs: coefs, c: c };
}


// ============================================================
// 4. parse(): the main function (this is what app.js calls)
// ============================================================

function parse(text) {
  // Safety check: the input must be text.
  if (typeof text !== 'string') throw new Error('Please type a system of equations.');

  // ---------- PART A: Clean the raw text ----------
  // Accept the minus and times signs the app displays.
  // The keypad shows a fancy minus (U+2212) and a times sign. Swap them for plain
  // "-" and "*" so the rest of the code only has to deal with one kind.
  var normalized = text.replace(/\u2212/g, '-').replace(/\u00D7/g, '*');

  // Split into lines (new lines or ";" both separate equations),
  // trim spaces around each line, and throw away empty lines.
  var lines = normalized.split(/[\r\n;]+/)
    .map(function (l) { return l.trim(); })
    .filter(function (l) { return l.length > 0; });
  if (lines.length === 0) throw new Error('Please type at least one equation.');

  var parsed = [];       // will hold one result per equation: { coefs, c }
  var letters = {};      // a "set" of every variable letter seen across ALL equations

  // ---------- PART B: Process each equation ----------
  for (var e = 0; e < lines.length; e++) {
    var k = e + 1;                                    // human-friendly equation number (starts at 1)
    var eq = lines[e].replace(/\s+/g, '');            // remove ALL spaces: "2x + y = 8" -> "2x+y=8"

    // Parentheses/brackets are not supported, so reject them early.
    if (/[()\[\]{}]/.test(eq)) {
      throw new Error('Equation ' + k + ': parentheses are not supported yet. Expand them first ' +
                      '(write 2x + 2y instead of 2(x + y)).');
    }

    // Split at "=". A valid equation gives exactly 2 parts: left side and right side.
    var parts = eq.split('=');
    if (parts.length !== 2) {
      throw new Error('Equation ' + k + ' needs exactly one \u201C=\u201D sign.');
    }
    if (parts[0] === '') throw new Error('Equation ' + k + ' has nothing before the \u201C=\u201D sign.');
    if (parts[1] === '') throw new Error('Equation ' + k + ' has nothing after the \u201C=\u201D sign.');

    // Read each side with parseSide() (section 3 above).
    var left = parseSide(parts[0], k);
    var right = parseSide(parts[1], k);

    // ---------- PART C: Move everything to the left ----------
    // Move everything to the left: coef = left - right, constant = right - left.
    // This is how "2x + y = x + 5" becomes "x + y = 5":
    //   x coefficient: 2 - 1 = 1,   y: 1,   constant: 5 - 0 = 5
    var coefs = {};
    var name;
    // Start with the left side's coefficients as they are.
    for (name in left.coefs) coefs[name] = left.coefs[name];
    // Subtract the right side's coefficients (moving a term across "=" flips its sign).
    for (name in right.coefs) {
      coefs[name] = coefs[name] === undefined ? FR.neg(right.coefs[name])
                                              : FR.sub(coefs[name], right.coefs[name]);
    }
    // Remember every letter we saw, so we know all the variables of the whole system.
    for (name in coefs) letters[name] = true;

    // The constant ends up on the right: right constant minus left constant.
    parsed.push({ coefs: coefs, c: FR.sub(right.c, left.c) });
  }

  // ---------- PART D: Decide the variable list (column order) ----------
  // All distinct letters, sorted alphabetically: x, y, z. This fixes the column order.
  var vars = Object.keys(letters).sort();
  if (vars.length === 0) {
    throw new Error('No variables found. Write equations like \u201C2x + y = 8\u201D.');
  }

  // ---------- PART E: Build the matrix ----------
  // Build the matrix: one column per variable (0 if missing), then the constant.
  // Every equation becomes a row with the SAME columns. If an equation does not
  // mention a variable (like y in "x + z = 4"), that spot is filled with 0.
  var M = parsed.map(function (p) {
    var row = vars.map(function (v) { return p.coefs[v] === undefined ? FR.F(0n) : p.coefs[v]; });
    row.push(p.c);                                    // the constant goes in the last column
    return row;
  });

  // Hand the result to the caller (app.js passes it on to solve()).
  return { vars: vars, M: M };
}

// ---------- Export for the Node tests ----------
// In Node, share parse() with the test file. In the browser this line does nothing.
if (typeof module !== 'undefined') module.exports = { parse };  // for the Node tests