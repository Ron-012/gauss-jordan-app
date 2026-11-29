/* ============================================================
   FILE:   www/js/parser.js
   OWNER:  Track A (Math core), name: ______
   STATUS: TODO

   PURPOSE
   Turn the user's text into an augmented matrix.
   "2x + y = 8"  becomes the row  [2, 1 | 8]

   CONTRACT (README section 5, do not change)
   parse(text: string) -> { vars: string[], M: Fraction[][] }
   - vars: sorted variable letters, e.g. ['x', 'y', 'z']
   - M: each row is [coef_1, ..., coef_n, constant]
   - On bad input, throw an Error with a message a normal person
     can read, e.g.  Equation 2 needs exactly one "=" sign.
   - Equations are separated by a newline or ";"
   - Variables are single letters. Whitespace is ignored.

   SUPPORTED:     3x   -y   x   1/2x   0.5y   2*x   plain numbers,
                  variables on BOTH sides of "="
   NOT SUPPORTED: parentheses, x/2 (user writes 1/2x), multi-letter names
                  (give a clear error message for these)

   PSEUDOCODE
   1. Split text on newlines and ";". Trim each piece. Drop empty ones.
      If none are left, throw "Please enter at least one equation."
   2. FOR each equation (remember its number, for error messages):
        a. Split on "=". If there is not exactly one "=", throw.
        b. Remove all whitespace from both sides.
        c. Reject "(" or ")" with a clear message.
        d. parseSide(left)  -> { varName: fraction, ..., const: fraction }
           parseSide(right) -> same
        e. Move everything to the left:
             coef[v]  = left[v] - right[v]
             constant = right.const - left.const
   3. parseSide(s):
        a. Break s into terms. A term starts at a "+" or "-" sign.
           Example: "-3x+1/2y-4" -> ["-3x", "+1/2y", "-4"]
        b. FOR each term:
             - sign = + or - (default +)
             - body = the rest. Drop a "*" if present.
             - If body ends with a letter: that letter is the variable,
               the rest is the coefficient. Empty coefficient means 1.
             - Otherwise the term is a constant.
             - Coefficient text can be "3", "0.5" or "1/2".
               Convert to an exact fraction:
                 "0.5"  -> F(5, 10)  (digits without the dot, over 10^decimals)
                 "1/2"  -> F(1, 2)
                 "3"    -> F(3, 1)
             - Add it into the running total for that variable
               (so "x + x" works).
        c. Throw a clear error for anything unreadable.
   4. vars = all letters seen in any equation, sorted alphabetically.
      A variable missing from an equation gets coefficient 0 there.
   5. Build M: one row per equation, columns in vars order, constant last.
   6. Return { vars, M }.

   DONE WHEN
   - Tests 1 to 7 in README section 8 parse correctly
   - Also check by hand: a missing variable in one equation,
     a decimal coefficient, more equations than unknowns,
     and each error message.

   DO NOT EDIT: fraction.js, solver.js, ocr.js, app.js, index.html
   ============================================================ */

// Lets this file use fraction.js in Node. In the browser, the functions
// are already global because index.html loads fraction.js first.
if (typeof module !== 'undefined') {
  var { F, add, sub, mul, div, neg, abs, isZ, isOne, str } = require('./fraction.js');
}

function parse(text) {
  // TODO: implement following the pseudocode above
  throw new Error('parse() not implemented yet');
}

if (typeof module !== 'undefined') module.exports = { parse };
