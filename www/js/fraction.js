/* ============================================================
   FILE:   www/js/fraction.js
   OWNER:  Track A (Math core), name: ______
   STATUS: TODO

   PURPOSE
   Exact fraction arithmetic using BigInt, so answers are like
   3/10 and never 0.30000000000000004. Used by parser.js and
   solver.js. Never use floating point anywhere in the math.

   CONTRACT (README section 5, do not change)
   A fraction is an object { n: BigInt, d: BigInt }
   - always reduced (lowest terms)
   - always d > 0n (the sign lives on n)
   Exports: F(n, d), add, sub, mul, div, neg, abs, isZ, isOne, str

   PSEUDOCODE
   1. gcd(a, b): Euclid's algorithm on BigInt. Return a positive result.
   2. F(n, d = 1n):
        - convert n and d to BigInt
        - if d is 0n, throw Error("Division by zero")
        - if d < 0n, flip the sign of both n and d
        - g = gcd(|n|, d); return { n: n / g, d: d / g }
          (if n is 0n, return { n: 0n, d: 1n })
   3. add(a, b) = F(a.n*b.d + b.n*a.d, a.d*b.d)
   4. sub(a, b) = F(a.n*b.d - b.n*a.d, a.d*b.d)
   5. mul(a, b) = F(a.n*b.n, a.d*b.d)
   6. div(a, b) = F(a.n*b.d, a.d*b.n)   (throw if b is zero)
   7. neg(a)    = F(-a.n, a.d)
   8. abs(a)    = a with n made positive
   9. isZ(a)    = a.n === 0n
  10. isOne(a)  = a.n === 1n && a.d === 1n
  11. str(a)    = display string
        - whole number: "3" or "−3"
        - otherwise:   "3/2" or "−3/2"
        - use the real minus sign "−" (U+2212), not a hyphen

   DONE WHEN
   - str(add(F(1,2), F(1,3))) gives "5/6"
   - str(F(4,-6)) gives "−2/3"
   - str(F(6,3)) gives "2"
   - node tests/solver.test.js still passes (once solver exists)

   DO NOT EDIT: parser.js, solver.js, ocr.js, app.js, index.html
   ============================================================ */

function F(n, d) { throw new Error('F() not implemented yet'); }
function add(a, b) { throw new Error('add() not implemented yet'); }
function sub(a, b) { throw new Error('sub() not implemented yet'); }
function mul(a, b) { throw new Error('mul() not implemented yet'); }
function div(a, b) { throw new Error('div() not implemented yet'); }
function neg(a) { throw new Error('neg() not implemented yet'); }
function abs(a) { throw new Error('abs() not implemented yet'); }
function isZ(a) { throw new Error('isZ() not implemented yet'); }
function isOne(a) { throw new Error('isOne() not implemented yet'); }
function str(a) { throw new Error('str() not implemented yet'); }

// Lets the Node tests import this file. Do not remove.
if (typeof module !== 'undefined') module.exports = { F, add, sub, mul, div, neg, abs, isZ, isOne, str };
