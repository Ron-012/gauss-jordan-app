# Gauss-Jordan Solver

A mobile-friendly web app that solves systems of linear equations using Gauss-Jordan elimination and shows every row operation. The user types the system (or scans it with the camera), and the app returns the answer plus a step-by-step solution, similar to Mathway.

> **This file is the single source of truth for the project.** Humans and AI coding tools should read it before touching any code, and update the **Project Log** section (bottom) whenever something meaningful changes.

---

## 1. How to use this file

**If you are a teammate:** read sections 1 to 6 once, then work only on the files you own (section 6).

**If you are an AI coding tool:** read the whole file first. Then:

1. Edit **only** the files the person says they own.
2. Do not change the function contracts in section 5 unless the person confirms the whole team agreed.
3. Do not refactor, rename, reformat, or "clean up" code that was not part of the request.
4. Do not add dependencies or build tools. The project is plain HTML, CSS, and JavaScript on purpose.
5. After any change to `parser.js`, `solver.js`, or `fraction.js`, run the tests (section 8) and report the result.
6. When a task is finished, add one line to the Project Log (section 12).

---

## 2. What the app does

- **Input:** a system of linear equations, typed or scanned from a photo.
- **Process:** parse the text into an augmented matrix, then run Gauss-Jordan elimination using exact fractions.
- **Output:** the final answer and every step, each with a plain-language reason and the matrix at that moment (the pivot cell is highlighted).
- **Handles three outcomes:**
  - Unique solution
  - No solution (a row reduces to `0 = nonzero`)
  - Infinitely many solutions (free variables, e.g. `x = 2 − 3z`)
- **Also supports:** non-square systems, variables on both sides, variables in any order or missing from some equations, fractions and decimals.

### Out of scope (do not build unless the team agrees)

- Nonlinear equations
- Parentheses in input, such as `2(x + y) = 6`
- Accounts, servers, databases, or any backend
- Using an LLM or any external API to solve the math (the solver must stay deterministic and offline)

---

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | HTML, CSS, vanilla JavaScript | One language for everyone, no build step |
| Math | `BigInt` fractions (`fraction.js`) | Exact answers like `3/10`, never `0.30000000000000004` |
| OCR (scan) | Tesseract.js, loaded from jsdelivr | Free, open source, runs in the browser |
| Editor | VS Code with the Live Server extension | Instant preview |
| Version control | Git and GitHub | Group collaboration |
| Hosting (optional) | GitHub Pages | HTTPS is required for the phone camera |
| Android app (optional, late) | Capacitor + Android Studio | Wraps the same web app as an APK |

**Why no Java or Python:** the prototype was written in JavaScript, and a single language lets every teammate's AI tool work on the same code. Capacitor can still produce an Android APK from it.

---

## 4. Architecture

```
[Camera / photo] → ocr.js → text ─┐
                                  ├→ parser.js → matrix → solver.js → steps + answer → app.js (UI)
[Typed input] ────────────────────┘
```

`fraction.js` is used by both the parser and the solver. `app.js` is the only file that touches the page (DOM).

---

## 5. Function contracts (do not break these)

These are the agreements between files. Each person's code can change freely inside a file as long as these hold.

### `fraction.js`

A fraction is an object `{ n: BigInt, d: BigInt }`, always reduced, with `d > 0n`.

Exports: `F(n, d)`, `add`, `sub`, `mul`, `div`, `neg`, `abs`, `isZ(a)` (is zero), `isOne(a)`, `str(a)` (display string, e.g. `−3/2`).

### `parser.js`

```js
parse(text: string) -> { vars: string[], M: Fraction[][] }
```

- `vars` is the sorted list of variable letters, e.g. `['x', 'y', 'z']`.
- `M` is the augmented matrix. Each row is `[coef_1, ..., coef_n, constant]`.
- Throws an `Error` with a user-readable message on bad input (for example: `Equation 2 needs exactly one “=” sign.`).
- Equations are separated by a newline or `;`. Variables are single letters. Whitespace is ignored.

Supported term forms: `3x`, `-y`, `x`, `1/2x`, `0.5y`, `2*x`, plain numbers, and variables on both sides of `=`.
Not supported: parentheses, `x/2` (write `1/2x`), multi-letter variable names.

### `solver.js`

```js
solve(M: Fraction[][], vars: string[]) -> {
  steps:  { text: string, why: string, M: Fraction[][], pv: [row, col] | null }[],
  status: 'one' | 'none' | 'many',
  sol:    string[],     // lines like "x = 2" or "z is free (any value)"
  free:   string[],     // names of free variables (empty if unique)
  M:      Fraction[][]  // final reduced matrix
}
```

- `steps[0]` is always the starting matrix with `pv: null`.
- `text` may contain `<sub>` tags for row labels (e.g. `R<sub>2</sub> → R<sub>2</sub> − 3R<sub>1</sub>`).
- The solver must **not** modify the matrix it is given (it works on a copy).
- Row operations are recorded in this order for each pivot column: swap, scale to 1, eliminate in all other rows (above and below, which is what makes it Gauss-Jordan).

### `ocr.js`

```js
scanImage(file: File) -> Promise<string>   // cleaned text, ready for the textbox
clean(rawText: string) -> string           // normalizes OCR output
```

- `scanImage` must never solve anything. It only returns text for the user to review and edit.
- On failure it rejects with an `Error` that has a user-readable message.
- `clean` replaces `×` with `*`, the various dashes and minus signs with `-`, `＝`/`≡` with `=`, strips unexpected characters, and keeps only lines that contain `=`.

### `app.js`

Connects the above to the page: reads the textbox, calls `parse` then `solve`, renders the answer and steps, wires up the Scan and Solve buttons and the example chips. Shows errors in the element with `role="alert"`.

---

## 6. Repository structure and ownership

```
gauss-jordan-app/
├── README.md              ← this file
├── .gitignore
├── package.json           ← no dependencies, only the test script
├── www/
│   ├── index.html         ← page shell only
│   ├── css/style.css
│   └── js/
│       ├── fraction.js
│       ├── parser.js
│       ├── solver.js
│       ├── ocr.js
│       └── app.js
└── tests/
    └── solver.test.js
```

### Ownership (fill in names)

| Track | Person | Files |
|---|---|---|
| A: Math core | _name_ | `fraction.js`, `parser.js`, `solver.js`, `tests/` |
| B: Scanning | _name_ | `ocr.js` |
| C: UI and packaging | _name_ | `index.html`, `style.css`, `app.js` |

If you need a change in a file you do not own, ask the owner. Do not let your AI tool edit it.

---

## 7. Setup and running locally

1. Install **Git**, **VS Code** (with the **Live Server** extension), and **Node.js** (LTS).
2. Clone the repo and open the folder in VS Code:
   ```
   git clone https://github.com/OWNER/gauss-jordan-app.git
   cd gauss-jordan-app
   code .
   ```
3. Right-click `www/index.html` and choose **Open with Live Server**.
4. Click an example chip and confirm you get a solution with steps.

If step 4 fails on a fresh clone, tell the group before changing anything.

---

## 8. Testing

Run the tests with:

```
node tests/solver.test.js
```

Any change to the math files must keep all of these passing. Add new cases to the list; do not delete or loosen existing ones.

| # | Input | Expected |
|---|---|---|
| 1 | `2x + y - z = 8` / `-3x - y + 2z = -11` / `-2x + y + 2z = -3` | unique: `x = 2`, `y = 3`, `z = -1` |
| 2 | `x + y = 3` / `x - y = 1` | unique: `x = 2`, `y = 1` |
| 3 | `x + y = 2` / `x + y = 5` | no solution |
| 4 | `x + 2y - z = 4` / `2x + 4y - 2z = 8` | infinitely many; free variables `y`, `z`; `x = 4 − 2y + z` |
| 5 | `1/2x + 1/3y = 1` / `x - y = 1/2` | unique: `x = 7/5`, `y = 9/10` |
| 6 | `2x + y = x + 5` / `y = 1` | unique: `x = 4`, `y = 1` |
| 7 | `x + y + z = 6` / `x - y = 0` | infinitely many; free `z`; `x = 3 − 1/2z`, `y = 3 − 1/2z` |

Also check by hand: a missing variable in one equation, a decimal coefficient, and a system with more equations than unknowns.

**OCR cannot be unit tested reliably.** Test it with at least 5 real photos of printed systems (different lighting, angles, fonts) and record the results in the Project Log.

---

## 9. Git workflow

- **Never commit directly to `main`.** Work on your own branch: `feature/solver`, `feature/ocr`, `feature/ui`.
- Pull before you start: `git checkout main`, `git pull`, then `git checkout your-branch` and `git merge main`.
- Commit after every change that works, with a clear message.
- Open a pull request when a chunk is done. Someone else looks at it, then it is merged.
- After a merge, everyone pulls `main` into their branch.
- If the AI breaks something, `git checkout .` discards uncommitted changes. That is usually better than asking it to patch the patch.
- Post a short note in the group chat after each merge.

---

## 10. Working with AI tools

- Open the **whole repo** in your tool so it can read this file.
- First message template:
  > Read README.md. I own only `www/js/ocr.js`. Do not edit other files. Task: _describe one small thing_.
- Ask for one small change at a time, run the app, and look at the result before committing.
- Never commit code you have not seen working.
- Do not paste API keys or personal data into the repo or the chat.
- Be able to explain every line you commit. The professor will ask.

---

## 11. Known limitations and decisions

- **Scan accuracy:** free OCR is fine for printed text and poor on handwriting. The scan always lands in an editable box so the user can correct mistakes before solving. A paid service such as Mathpix would handle handwriting better, but is out of scope.
- **Scan needs internet on first use.** Tesseract downloads its English language data. Typing and solving work fully offline. Bundling Tesseract locally is a stretch goal.
- **Camera needs HTTPS.** `localhost` counts as secure. For testing on phones, use GitHub Pages (Settings → Pages) or another HTTPS host.
- **No external AI is used for solving.** Gauss-Jordan is deterministic, so a hand-written solver is exact, free, offline, and gives full control over the step display.
- **Exact fractions only.** Never switch the math to floating point.
- **Pages note:** GitHub Pages can only serve the repo root or a `/docs` folder. If we publish, either rename `www` to `docs` or add a deploy workflow.

---

## 12. Project log

Keep this section updated. Newest entries at the top.

### Status checklist

- [ ] Repo created, teammates invited and cloned
- [ ] Prototype split into the file structure
- [x] Tests written and passing
- [ ] Parser edge cases handled
- [ ] Scan feature tested on 5+ real photos
- [ ] Mobile layout checked on a real phone
- [ ] Merged to `main`
- [ ] (Optional) GitHub Pages enabled
- [ ] (Optional) Android APK built with Capacitor
- [ ] Explanation rehearsed, each person can explain their own module

### Decisions

| Date | Decision | Why |
|---|---|---|
| _day 0_ | Web app in plain JavaScript, no backend | Fastest for a 3-day timeline, one language for the group |
| _day 0_ | Hand-written Gauss-Jordan, no AI API for solving | Exact, deterministic, free, offline, shows steps |
| _day 0_ | OCR with Tesseract.js, results always editable | Free and in-browser; OCR makes mistakes |

### Changelog

| Date | Who | Change |
|---|---|---|
| _day 0_ | _owner_ | Working prototype created as a single HTML file (parser, solver, steps, scan) |
| 2026-11-30 | cleanup | Removed the unused React/Vite login page, dead code and long header comments; shortened comments; wrote `tests/solver.test.js` (17 checks); removed `"type": "module"` from `package.json` so `npm test` runs |

### Open issues

_None yet. Add bugs and questions here, with who is handling each._

### OCR test results

| # | Photo description | Recognized text | Correct? | Notes |
|---|---|---|---|---|
| | | | | |

---

## 13. Plan (3 days)

- **Day 1:** setup, split the prototype, README, tests, everyone cloned and pushing a trivial change. Start each track.
- **Day 2:** finish tracks, merge, test on real phones.
- **Day 3 (buffer):** bug fixes only, no new features. Rehearse the demo.

**If time runs short, cut in this order:** offline scanning, then the APK, then history and extra polish. The core is solver, steps, typed input, and basic scanning.

---

## 14. How it works (for the professor)

Every team member should be able to explain this in their own words.

1. **Parsing:** each line becomes one row of an augmented matrix. `2x + y = 8` becomes `[2, 1 | 8]`. Everything after the `=` is moved to the left, so variables on both sides work.
2. **Gauss-Jordan elimination:** go column by column. Find a pivot (a nonzero entry; swap rows if needed). Divide the pivot row so the pivot is 1. Then subtract multiples of that row from **every other row** so the rest of the column becomes 0. Doing this above the pivot as well as below it is what separates Gauss-Jordan from plain Gaussian elimination, and it means the answer can be read directly from the final matrix.
3. **Reading the result:**
   - Every variable column has a pivot: unique solution.
   - A row reads `0 = nonzero`: no solution (contradiction).
   - A variable column has no pivot: that variable is free, and the pivot variables are written in terms of it: infinitely many solutions.
4. **Exact fractions** are used so results are never rounded.
5. **Scanning:** the photo is converted to text by OCR, cleaned up, and shown to the user to confirm before solving, because OCR is not perfectly reliable.