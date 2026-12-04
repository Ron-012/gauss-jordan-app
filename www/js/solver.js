// Gauss-Jordan elimination on an augmented matrix of exact fractions.
// Every row operation is recorded as a step so the UI can show the work.
//
// solve(M, vars) -> {
//   steps:  [{ text, why, M, pv: [row, col] | null }],   steps[0] is the start, with pv: null
//   status: 'one' | 'none' | 'many',
//   sol:    ['x = 2', 'z is free (any value)', ...],
//   free:   names of free variables,
//   M:      final reduced matrix
// }
// The matrix you pass in is never changed. Per pivot column the order is:
// swap, scale to 1, then clear the column in ALL other rows (above and below).

// Browser: fraction.js functions are globals (window). Node: load the file.
var FR = typeof module !== 'undefined' ? require('./fraction.js') : window;

// ---------- helpers ----------

// Clones the 2D matrix array so row operations do not mutate the caller's matrix.
function copyM(M) { return M.map(function (row) { return row.slice(); }); }

// Row label, 0-based in and 1-based out: rl(1) -> R<sub>2</sub>
function rl(i) { return 'R<sub>' + (i + 1) + '</sub>'; }

// Multiplier written before a row label: 1 is omitted, fractions get brackets.
function coefText(f) {
  if (FR.isOne(f)) return '';
  if (f.n === -1n && f.d === 1n) return '\u2212';
  var s = FR.str(f);
  return f.d === 1n ? s : '(' + s + ')';
}

// Builds "4 − 2y + z" from a constant and a list of { coef, v } terms.
function expression(constant, terms) {
  // Start with the constant unless it is zero (so "0 + 2y" becomes just "2y").
  var out = FR.isZ(constant) ? '' : FR.str(constant);
  terms.forEach(function (t) {
    if (FR.isZ(t.coef)) return;
    var minus = t.coef.n < 0n;
    var a = FR.abs(t.coef);
    // Omit a coefficient of 1 (e.g. write "y" instead of "1y").
    var body = (FR.isOne(a) ? '' : FR.str(a)) + t.v;
    if (out === '') out = (minus ? '\u2212' : '') + body;
    else out += (minus ? ' \u2212 ' : ' + ') + body;
  });
  return out === '' ? '0' : out;
}

// ---------- main ----------

// Runs Gauss-Jordan elimination and returns step snapshots plus the final solution.
function solve(Minput, vars) {
  var M = copyM(Minput);
  // rows is the number of equations; steps stores each snapshot for the UI.
  var rows = M.length;
  var n = vars.length;       // constants live in column n
  var steps = [];
  var pivotRow = {};         // pivotRow[col] = row holding that column's pivot

  // Record the initial matrix before performing any row operations.
  steps.push({
    text: 'Starting augmented matrix',
    why: 'Each row is one equation. The last column holds the constants.',
    M: copyM(M),
    pv: null
  });

  var r = 0;                 // next row that needs a pivot
  // Process each variable column from left to right until all columns or rows are used.
  for (var c = 0; c < n && r < rows; c++) {
    // 1. Find a nonzero entry in column c, at or below row r.
    var p = -1;
    for (var i = r; i < rows; i++) {
      if (!FR.isZ(M[i][c])) { p = i; break; }
    }
    if (p === -1) continue;  // no pivot: this variable is free

    // 2. Swap it into place.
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

    // 3. Scale the pivot row so the pivot is 1.
    var pivot = M[r][c];
    if (!FR.isOne(pivot)) {
      // Multiply the entire row by the reciprocal (1 / pivot) using exact fractions.
      var inv = FR.div(FR.F(1n), pivot);
      for (var j = 0; j < M[r].length; j++) M[r][j] = FR.mul(M[r][j], inv);
      steps.push({
        text: rl(r) + ' \u2192 ' + coefText(inv) + rl(r),
        why: 'Divide row ' + (r + 1) + ' by ' + FR.str(pivot) + ' so the pivot becomes 1.',
        M: copyM(M),
        pv: [r, c]
      });
    }

    // 4. Clear the rest of the column, above AND below (this is Gauss-Jordan).
    for (var k = 0; k < rows; k++) {
      if (k === r) continue;
      // f is the value we want to eliminate to 0 in row k, column c.
      var f = M[k][c];
      if (FR.isZ(f)) continue;
      // Subtract f * (pivot row) from row k across all columns, including the constant.
      for (var j2 = 0; j2 < M[k].length; j2++) {
        M[k][j2] = FR.sub(M[k][j2], FR.mul(f, M[r][j2]));
      }
      var positive = f.n > 0n;
      var size = FR.abs(f);
      steps.push({
        text: rl(k) + ' \u2192 ' + rl(k) + (positive ? ' \u2212 ' : ' + ') + coefText(size) + rl(r),
        why: (positive ? 'Subtract ' : 'Add ') + (FR.isOne(size) ? '' : FR.str(size) + ' times ') +
             'row ' + (r + 1) + (positive ? ' from ' : ' to ') + 'row ' + (k + 1) +
             ' to make its ' + vars[c] + ' entry 0.',
        M: copyM(M),
        pv: [r, c]
      });
    }

    // Save this column's pivot row and advance to the next row.
    pivotRow[c] = r;
    r++;
  }

  // ---------- read the result ----------

  // No solution: a row of all-zero coefficients with a nonzero constant (0 = something).
  for (var a = 0; a < rows; a++) {
    if (M[a].slice(0, n).every(FR.isZ) && !FR.isZ(M[a][n])) {
      return {
        steps: steps,
        status: 'none',
        sol: ['No solution: row ' + (a + 1) + ' reads 0 = ' + FR.str(M[a][n]) + ', which is impossible.'],
        free: [],
        M: M
      };
    }
  }

  // Any variable column without a pivot is a free variable.
  var freeCols = [];
  for (var col = 0; col < n; col++) {
    if (!(col in pivotRow)) freeCols.push(col);
  }

  // Each pivot variable = constant minus (its entry in each free column) times that free variable.
  var sol = [];
  for (col = 0; col < n; col++) {
    if (!(col in pivotRow)) {
      sol.push(vars[col] + ' is free (any value)');
      continue;
    }
    var row = pivotRow[col];
    // Move free-variable terms to the right side of "=" by negating their coefficients.
    var terms = freeCols.map(function (fc) { return { coef: FR.neg(M[row][fc]), v: vars[fc] }; });
    sol.push(vars[col] + ' = ' + expression(M[row][n], terms));
  }

  return {
    steps: steps,
    status: freeCols.length === 0 ? 'one' : 'many',
    sol: sol,
    free: freeCols.map(function (fc) { return vars[fc]; }),
    M: M
  };
}

if (typeof module !== 'undefined') module.exports = { solve };  // for the Node tests