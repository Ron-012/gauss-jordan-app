# LinearSolve – Linear Equations Solver

LinearSolve is a browser-based calculator that solves systems of linear equations using Gauss-Jordan elimination. It shows the augmented matrix after every row operation and finishes with a clearly labelled answer, so the full working is visible rather than only the result.

## System Overview

LinearSolve is a small web application that runs entirely in the browser. It takes one linear equation per line, converts the system into an augmented matrix, reduces that matrix to reduced row echelon form (RREF), and reports whether the system has a unique solution, no solution, or infinitely many solutions.

It is intended for students and teachers who need to check an answer or study the row operations that produce it. The page uses a single-column layout: an input panel where equations are entered, followed by a solution panel where the steps and final answer appear. The whole system is static; it needs no account, server, database, or internet connection.

## System Features

- **Equation input** – Equations are typed one per line (or separated by semicolons), up to 200 characters, with a live character counter. On desktop browsers the text area can be typed into directly; on touch devices it is read-only and an on-screen keypad is used instead. The keypad provides digits, `+`, `−`, `/`, `.`, the variables `x`, `y`, `z`, space, `=`, a new-line key, backspace, and clear (AC).
- **Example systems** – Four preset buttons load and immediately solve representative systems: three variables, two variables, no solution, and infinitely many solutions.
- **Exact arithmetic** – All coefficients and results are stored as reduced fractions built on JavaScript `BigInt`. Answers such as `7/5` are shown exactly, never as rounded decimals. Integers, fractions (`1/2x`), and decimals (`0.5y`) are all accepted.
- **Flexible equation syntax** – Variables may appear on either side of `=`, in any order, or be missing from an equation. Systems do not have to be square: there may be more or fewer equations than variables. Variables are single Latin letters (`a`–`z` or `A`–`Z`).
- **Solving** – Pressing **Solve System** parses the input, runs Gauss-Jordan elimination, and classifies the result as a unique solution, no solution, or infinitely many solutions. Free variables are reported and pivot variables are written in terms of them.
- **Step-by-step solution** – The solution panel shows the original equations as entered, the augmented matrix, one numbered card for each elementary row operation (with the operation, a short plain-language explanation, and the matrix at that point), and the final RREF matrix. The pivot cell is highlighted in the matrices shown for row operations.
- **Final answer** – A summary banner lists the variable values and a status badge: `Unique solution`, `No solution`, or `Infinitely many solutions`.
- **Input validation** – Invalid equations are rejected with readable messages shown in an alert banner, for example when an equation does not contain exactly one `=` sign, or when parentheses are used.
- **Opening animation** – A short, one-time introductory animation illustrates a sample matrix reduction. It can be skipped with a click/tap or the Escape, Enter, or Space keys, is remembered for the tab, and is skipped automatically when reduced motion is preferred.
- **Responsive, accessible interface** – The layout adapts to smaller screens, controls have accessible labels, solution updates are announced through live regions, and animations respect the reduced-motion setting.

## How the System Works

1. **Input.** The user enters the equations or selects an example, then presses **Solve System**. Example buttons run the solve immediately after filling the text area.
2. **Parsing.** `parser.js` splits the text into equations, strips spaces, moves all terms to the left-hand side of `=`, and collects the variable letters in alphabetical order. Each equation becomes one row of an augmented matrix; a variable missing from an equation gets a coefficient of zero. Numbers, decimals, and number fractions are converted to exact fractions.
3. **Elimination.** `solver.js` works on a copy of the matrix. For each variable column it finds a pivot, swaps it into position if needed, scales the pivot row so the pivot is 1, and then clears that column in every other row — both above and below the pivot. This is what makes the method Gauss-Jordan rather than ordinary Gaussian elimination. After each operation, the solver records the operation text, an explanation, and a copy of the current matrix with the pivot marked.
4. **Reading the result.** If every variable column has a pivot, the answer is unique. If a row has all-zero coefficients but a nonzero constant, the system has no solution. Columns without pivots are free variables, and the remaining variables are expressed in terms of them.
5. **Display.** `app.js` renders the recorded steps as numbered cards, followed by the final RREF matrix and the answer banner. It then scrolls the solution panel into view. If parsing fails, the error message is shown instead and no solution is produced.

## Technologies Used

- **HTML5** for the page structure and controls
- **CSS3** for the layout, matrix and step styling, responsive rules, and animations
- **Vanilla JavaScript** for all parsing, solving, and user-interface logic
- **JavaScript `BigInt`** for exact fraction arithmetic
- **`sessionStorage`** to remember that the opening animation has been shown in the current tab

The application uses no external libraries, frameworks, fonts, APIs, or build tools. There is no backend.

## System Structure

```text
gauss-jordan-app/
├── www/
│   ├── index.html          Page structure: input panel, keypad, solution panel, intro markup
│   ├── css/
│   │   ├── style.css       Application layout, controls, matrices, step cards, responsive rules
│   │   └── intro.css       Styling and keyframes for the opening animation
│   └── js/
│       ├── fraction.js     Exact BigInt fraction arithmetic and display formatting
│       ├── parser.js       Converts typed equations into variables and an augmented matrix
│       ├── solver.js       Gauss-Jordan elimination, step recording, and solution classification
│       ├── app.js          User-interface wiring: keypad, examples, solving, and result rendering
│       └── intro.js        Controls the one-time opening animation
├── tests/
│   └── solver.test.js      Node.js test script for the parser and solver (see Limitations)
├── package.json            Project metadata and the `npm test` script
├── .gitignore              Files excluded from version control
├── project-code.md         Generated text snapshot of the source files
└── README.md               This documentation
```

The scripts are loaded in dependency order in `index.html`: `fraction.js`, `parser.js`, `solver.js`, `app.js`, then `intro.js`.

## How to Run the Application

1. Open `www/index.html` in a modern web browser (double-click the file, or drag it into an open browser window).
2. Optionally skip the short opening animation with a click/tap or the Escape, Enter, or Space key.
3. Type a system of equations into the input area, one equation per line, or choose one of the example buttons. On a touch device, use the on-screen keypad to enter equations.
4. Press **Solve System** and read the steps and final answer in the solution panel below.

No installation, dependency download, local server, or internet connection is needed. If the page is served from a folder instead, serve the `www` directory as the site root so the relative CSS and script paths resolve correctly.

## Limitations

- Variable names must be single Latin letters (`a`–`z` or `A`–`Z`); multi-letter names are not recognised.
- Parentheses are not supported, and division of a variable (`x/2`) must be written as a number fraction (`1/2x`).
- Equations must contain exactly one `=` sign. Only terminating decimal and rational coefficients are handled.
- There is no image, camera, or OCR input; equations must be typed or entered with the on-screen keypad.
- The input is limited to 200 characters.
- JavaScript must be enabled, and the browser must support `BigInt`. Without JavaScript the calculator cannot solve systems.
- The included `tests/solver.test.js` script currently requires a `www/js/ocr.js` file that is not present, so `npm test` fails to start. This does not affect the web application itself.
