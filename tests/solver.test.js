/* ============================================================
   FILE:   tests/solver.test.js
   OWNER:  Track A (Math core), name: ______
   STATUS: TODO

   PURPOSE
   Automated checks for the parser and solver. Run with:
       node tests/solver.test.js
   Any change to fraction.js, parser.js or solver.js must keep
   all of these passing. Add cases. Never delete or loosen one.

   TEST CASES (from README section 8)
   #  Input                                        Expected
   1  2x + y - z = 8 / -3x - y + 2z = -11 /        unique: x=2, y=3, z=-1
      -2x + y + 2z = -3
   2  x + y = 3 / x - y = 1                        unique: x=2, y=1
   3  x + y = 2 / x + y = 5                        status 'none'
   4  x + 2y - z = 4 / 2x + 4y - 2z = 8            status 'many'; free y, z;
                                                   x = 4 − 2y + z
   5  1/2x + 1/3y = 1 / x - y = 1/2                unique: x=7/5, y=9/10
   6  2x + y = x + 5 / y = 1                       unique: x=4, y=1
   7  x + y + z = 6 / x - y = 0                    status 'many'; free z;
                                                   x = 3 − 1/2z, y = 3 − 1/2z

   PSEUDOCODE
   1. Import:  const { parse } = require('../www/js/parser.js');
               const { solve } = require('../www/js/solver.js');
               const { str }   = require('../www/js/fraction.js');
   2. Make a list of test objects:
        { name, input (use "\n" between equations),
          status, sol (array of expected lines, or null),
          free (array, optional) }
   3. FOR each test:
        a. { vars, M } = parse(input)
        b. Save a copy of M as text. Run result = solve(M, vars).
        c. Check result.status equals expected status.
        d. Check result.sol lines equal expected (when given).
        e. Check result.free equals expected (when given).
        f. Check M is unchanged (same text as the saved copy).
        g. Check steps[0].pv is null.
        h. Print PASS or FAIL with the test name and what differed.
   4. Add an error test: parse("x + y") must throw.
   5. Print a summary "N passed, M failed".
      process.exit(1) if anything failed, otherwise exit 0.

   DONE WHEN
   All 7 cases plus the error test print PASS.

   DO NOT EDIT: ocr.js, app.js, index.html
   ============================================================ */

// TODO: implement following the pseudocode above
console.log('Tests not written yet. See the instructions at the top of this file.');
process.exit(1);