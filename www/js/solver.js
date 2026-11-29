/* ============================================================
   FILE:   www/js/solver.js
   OWNER:  Track A (Math core), name: ______
   STATUS: TODO

   PURPOSE
   Turn an augmented matrix into reduced row echelon form
   (Gauss-Jordan) and record every row operation as a step.

   CONTRACT (README section 5, do not change)
   solve(M, vars) -> {
     steps:  { text, why, M, pv: [row, col] | null }[],
     status: 'one' | 'none' | 'many',
     sol:    string[],   // "x = 2"  or  "z is free (any value)"
     free:   string[],   // names of free variables (empty if unique)
     M:      Fraction[][] // final reduced matrix
   }
   - steps[0] is the starting matrix with pv: null
   - "text" may contain <sub> tags, e.g.
       R<sub>2</sub> → R<sub>2</sub> − 3R<sub>1</sub>
   - "why" is a plain-language reason for the step
   - every step stores its OWN COPY of the matrix
   - NEVER modify the M you were given. Work on a copy.
   - Order per pivot column: swap, scale to 1, eliminate in ALL
     other rows (above and below). That is what makes it Gauss-Jordan.
   - Use only fraction.js math. No floating point, ever.

   PSEUDOCODE
   1. A = deep copy of M. Push step 0: "Starting matrix", pv = null.
   2. row = 0;  pivotCols = []
   3. FOR each column c from 0 to vars.length - 1:
        (stop early if row >= number of rows)
        a. Find the first r >= row with A[r][c] not zero.
        b. If none: column c has no pivot (free variable). Next column.
        c. If r != row: swap rows r and row.
           Record step: text "R<sub>row</sub> ↔ R<sub>r</sub>",
           why "Row <row> has a zero in the pivot spot, so swap in a
           row with a nonzero entry." pv = [row, c]
        d. If the pivot is not 1: divide the whole row by the pivot.
           Record step. pv = [row, c]
        e. FOR every OTHER row i (above AND below):
             if A[i][c] is not zero:
               factor = A[i][c]
               A[i] = A[i] - factor * A[row]
               Record step. pv = [row, c]
        f. Add c to pivotCols. row = row + 1.
   4. Contradiction check: if any row has all coefficients zero
      but a nonzero constant, status = 'none'. sol = ["No solution"].
      free = []. Return.
   5. Otherwise free = variables whose column is NOT in pivotCols.
      If free is empty, status = 'one'. Else status = 'many'.
   6. Build sol lines.
        - Unique: "x = 2"
        - Many: for each pivot variable, read its row and write it
          using the free variables, e.g. "x = 4 − 2y + z".
          Hide zero terms. Write "1/2z" for coefficients like 1/2.
          For each free variable add "y is free (any value)".
   7. Push a final step "Done" if helpful (pv = null).
   8. Return { steps, status, sol, free, M: A }.

   DONE WHEN
   node tests/solver.test.js passes cases 1 to 7.
   Also confirm the original M passed in is unchanged afterwards.

   DO NOT EDIT: fraction.js, parser.js, ocr.js, app.js, index.html
   ============================================================ */

if (typeof module !== 'undefined') {
  var { F, add, sub, mul, div, neg, abs, isZ, isOne, str } = require('./fraction.js');
}

function solve(M, vars) {
  // TODO: implement following the pseudocode above
  throw new Error('solve() not implemented yet');
}

if (typeof module !== 'undefined') module.exports = { solve };
