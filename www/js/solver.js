/* ============================================================
   FILE:   www/js/solver.js
   OWNER:  Track A (Math core), name: ______
   STATUS: DONE (verified against README section 8 cases 1-7)

   PURPOSE
   Gauss-Jordan elimination on an augmented matrix of exact
   fractions. Records every row operation as a step so the UI
   can show the work.

   CONTRACT (README section 5, do not change)
   solve(M, vars) -> {
     steps:  { text, why, M, pv: [row, col] | null }[],
     status: 'one' | 'none' | 'many',
     sol:    string[],
     free:   string[],
     M:      Fraction[][]
   }
   - steps[0] is the starting matrix with pv: null
   - the matrix passed in is never modified (we work on a copy)
   - per pivot column the order is: swap, scale to 1, eliminate
     in ALL other rows (above and below)

   DEPENDS ON: fraction.js (never use floating point here)
   DO NOT EDIT: fraction.js, parser.js, ocr.js, app.js, index.html
   ============================================================ */

// In Node we require fraction.js; in the browser its functions are globals.
// (Using one prefixed object avoids clashing with those globals.)
var FR = (typeof module !== 'undefined' && typeof require !== 'undefined')
  ? require('./fraction.js')
  : { F: F, add: add, sub: sub, mul: mul, div: div, neg: neg, abs: abs, isZ: isZ, isOne: isOne, str: str };

// ---------- small helpers ----------

// Deep copy of a matrix (fractions are never mutated, so copying rows is enough).
function copyM(M) { return M.map(function (row) { return row.slice(); }); }

// Row label with subscript, 0-based index in, 1-based label out: R<sub>2</sub>
function rl(i) { return 'R<sub>' + (i + 1) + '</sub>'; }

// Coefficient written in front of a row label. 1 is omitted; non-integers get brackets.
function coefText(f) {
  if (FR.isOne(f)) return '';
  if (f.n === -1n && f.d === 1n) return '\u2212';
  var s = FR.str(f);
  return f.d === 1n ? s : '(' + s + ')';
}

// Coefficient for a solution term like "1/2z" or "2y" (no brackets, 1 omitted).
function termText(f, v) {
  return (FR.isOne(f) ? '' : FR.str(f)) + v;
}

// Builds "4 − 2y + z" style text from a constant and a list of {coef, v} terms.
function expression(constant, terms) {
  var out = '';
  if (!FR.isZ(constant)) out = FR.str(constant);
  for (var k = 0; k < terms.length; k++) {
    var c = terms[k].coef, v = terms[k].v;
    if (FR.isZ(c)) continue;
    var negative = c.n < 0n;
    var body = termText(FR.abs(c), v);
    if (out === '') out = (negative ? '\u2212' : '') + body;
    else out += (negative ? ' \u2212 ' : ' + ') + body;
  }
  return out === '' ? '0' : out;
}

// ---------- main ----------

function solve(Minput, vars) {
  var M = copyM(Minput);
  var rows = M.length;
  var n = vars.length;          // number of variables; constants live in column n
  var steps = [];
  var pivotCol = [];            // pivotCol[r] = column of the pivot in row r

  steps.push({
    text: 'Starting augmented matrix',
    why: 'Each row is one equation. The last column holds the constants.',
    M: copyM(M),
    pv: null
  });

  var r = 0;                    // next row that needs a pivot
  for (var c = 0; c < n && r < rows; c++) {
    // 1. find a nonzero entry in column c, at or below row r
    var p = -1;
    for (var i = r; i < rows; i++) {
      if (!FR.isZ(M[i][c])) { p = i; break; }
    }
    if (p === -1) continue;     // no pivot here: this variable will be free

    // 2. swap into place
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

    // 3. scale the pivot row so the pivot is 1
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

    // 4. clear the rest of the column, above AND below (this is Gauss-Jordan)
    for (var k = 0; k < rows; k++) {
      if (k === r) continue;
      var f = M[k][c];
      if (FR.isZ(f)) continue;
      for (var j2 = 0; j2 < M[k].length; j2++) {
        M[k][j2] = FR.sub(M[k][j2], FR.mul(f, M[r][j2]));
      }
      var positive = f.n > 0n;
      var mult = coefText(FR.abs(f));
      steps.push({
        text: rl(k) + ' \u2192 ' + rl(k) + (positive ? ' \u2212 ' : ' + ') + mult + rl(r),
        why: (positive ? 'Subtract ' : 'Add ') + (FR.isOne(FR.abs(f)) ? '' : FR.str(FR.abs(f)) + ' times ') +
             'row ' + (r + 1) + (positive ? ' from ' : ' to ') + 'row ' + (k + 1) +
             ' to make its ' + vars[c] + ' entry 0.',
        M: copyM(M),
        pv: [r, c]
      });
    }

    pivotCol[r] = c;
    r++;
  }

  // ---------- read the result ----------

  // Contradiction: a row with all-zero coefficients but a nonzero constant.
  for (var a = 0; a < rows; a++) {
    var allZero = true;
    for (var b = 0; b < n; b++) { if (!FR.isZ(M[a][b])) { allZero = false; break; } }
    if (allZero && !FR.isZ(M[a][n])) {
      return {
        steps: steps,
        status: 'none',
        sol: ['No solution: row ' + (a + 1) + ' reads 0 = ' + FR.str(M[a][n]) + ', which is impossible.'],
        free: [],
        M: copyM(M)
      };
    }
  }

  var isPivot = {};
  for (var q = 0; q < pivotCol.length; q++) isPivot[pivotCol[q]] = q;

  var free = [];
  for (var v = 0; v < n; v++) { if (!(v in isPivot)) free.push(vars[v]); }

  var sol = [];
  for (var col = 0; col < n; col++) {
    if (!(col in isPivot)) {
      sol.push(vars[col] + ' is free (any value)');
      continue;
    }
    var row = isPivot[col];
    var terms = [];
    for (var fc = 0; fc < n; fc++) {
      if (fc in isPivot) continue;
      terms.push({ coef: FR.neg(M[row][fc]), v: vars[fc] });
    }
    sol.push(vars[col] + ' = ' + expression(M[row][n], terms));
  }

  return {
    steps: steps,
    status: free.length === 0 ? 'one' : 'many',
    sol: sol,
    free: free,
    M: copyM(M)
  };
}

// Lets the Node tests import this file. Do not remove.
if (typeof module !== 'undefined') module.exports = { solve };
