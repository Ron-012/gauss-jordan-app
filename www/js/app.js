/* ============================================================
   FILE:   www/js/app.js
   OWNER:  Track C (UI and packaging), name: ______
   STATUS: TODO

   PURPOSE
   Connect the page to the math and scanning code. This is the
   ONLY file that touches the page (DOM).

   USES (README section 5, do not change these)
   parse(text)       -> { vars, M }                  (parser.js)
   solve(M, vars)    -> { steps, status, sol, free, M } (solver.js)
   scanImage(file)   -> Promise<string>               (ocr.js)
   str(fraction)     -> display string                (fraction.js)

   ELEMENT IDS (create these in index.html, then use them here)
   #input      the textarea where equations go
   #solveBtn   Solve button
   #scanBtn    Scan button
   #fileInput  hidden <input type="file" accept="image/*" capture="environment">
   #examples   container holding the example chips
   #error      element with role="alert", hidden when empty
   #answer     where the final answer is shown
   #steps      where the step list is shown

   PSEUDOCODE
   1. On page load: attach click handlers to the buttons and chips.
   2. Example chips: each chip carries an example system. Clicking
      one puts its text in #input and runs the solve flow.
      Use the 7 inputs from README section 8 as the examples
      (3 or 4 chips is enough).
   3. Solve flow (runs on #solveBtn click):
        a. Clear #error, #answer, #steps.
        b. try:
             { vars, M } = parse(input.value)
             result = solve(M, vars)
             renderAnswer(result)
             renderSteps(result.steps, vars)
           catch (err): show err.message in #error.
   4. renderAnswer(result):
        - status 'one':  heading "Unique solution", list result.sol
        - status 'none': heading "No solution"
        - status 'many': heading "Infinitely many solutions",
                         list result.sol
   5. renderSteps(steps, vars):
        FOR each step, make a card with:
          - step number and step.text (innerHTML, it contains <sub>)
          - step.why as plain text (use textContent)
          - a table of the matrix: columns are the variables plus
            the constant; use str() for each cell;
            put a "|" divider before the constant column;
            highlight the cell at step.pv if it is not null.
   6. Scan flow:
        - #scanBtn click opens #fileInput
        - on file chosen: show "Reading image..." and disable the
          button; await scanImage(file);
          put the text in #input (the user must be able to edit it);
          do NOT solve automatically.
          On error, show err.message in #error.
          Always re-enable the button at the end.

   DONE WHEN
   - Clicking each example chip shows the right answer and steps
   - Bad input shows a readable error, no crash
   - Layout works on a phone-width screen
   - Scanning fills the textbox but does not auto-solve

   DO NOT EDIT: fraction.js, parser.js, solver.js, ocr.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  // TODO: implement following the pseudocode above
});
