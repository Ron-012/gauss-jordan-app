/* ============================================================
   FILE:   www/js/app.js
   OWNER:  Track C (UI and packaging)
   STATUS: DONE — redesigned presentation; all original behavior
           (parse, solve, scan, examples, errors) is preserved.

   USES (README section 5, do not change these)
   parse(text)       -> { vars, M }                   (parser.js)
   solve(M, vars)    -> { steps, status, sol, free, M } (solver.js)
   str(fraction)     -> display string                (fraction.js)
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  // ---------- 1. Find the page elements ----------
  // Cache DOM references used for input, controls, errors, and output rendering.
  var input = document.getElementById('input')
  var solveBtn = document.getElementById('solveBtn')
  var examples = document.getElementById('examples')
  var errorBox = document.getElementById('error')
  var answer = document.getElementById('answer')
  var steps = document.getElementById('steps')
  var charCount = document.getElementById('charCount')
  var keypad = document.querySelector('.keypad')

  // Stop initialization early if any required HTML element is missing.
  var missing = []
  if (!input) missing.push('input')
  if (!solveBtn) missing.push('solveBtn')
  if (!examples) missing.push('examples')
  if (!errorBox) missing.push('error')
  if (!answer) missing.push('answer')
  if (!steps) missing.push('steps')

  if (missing.length > 0) {
    var message = 'app.js cannot start. Missing element(s): #' + missing.join(', #')
    console.error(message)
    if (errorBox) errorBox.textContent = message
    return
  }

  // The textarea is readonly by default (see index.html) so the native mobile
  // keyboard never pops up. On non-touch (desktop) browsers we re-enable typing.
  if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) {
    input.removeAttribute('readonly')
  }

  // Maximum allowed characters in the equation textarea (matches HTML maxlength).
  var MAX_LEN = 200

  // Four of the seven systems from README section 8. Each shows a different
  // kind of result: a 3x3 system, a 2x2 system, no solution, and free variables.
  var EXAMPLES = [
    {
      label: '3 variables',
      system: '2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3',
    },
    {
      label: '2 variables',
      system: 'x + y = 3\nx - y = 1',
    },
    {
      label: 'No solution',
      system: 'x + y = 2\nx + y = 5',
    },
    {
      label: 'Infinitely many',
      system: 'x + 2y - z = 4\n2x + 4y - 2z = 8',
    },
  ]

  // ---------- 2. Small helpers ----------
  // Wipe previous error messages, final answer, and step cards before solving again.
  function clearResults() {
    errorBox.textContent = ''
    answer.textContent = ''
    steps.textContent = ''
  }

  // Display validation or runtime errors inside the alert banner.
  function showError(err) {
    errorBox.textContent = err && err.message ? err.message : 'Something went wrong. Please try again.'
  }

  // Keep the "X / 200" character counter synchronized with the textarea contents.
  function updateCharCount() {
    if (charCount) charCount.textContent = input.value.length + ' / ' + MAX_LEN
  }

  // Bring the solution panel into view after solving. The page is a single
  // column, so this lands the user at the top of the solution — not at the
  // bottom of the page.
  function revealSolution() {
    var panel = document.querySelector('.solution-panel')
    var inputPanel = document.querySelector('.input-panel')
    if (!panel || !inputPanel) return

    // Skip if the solution is already on screen.
    if (panel.getBoundingClientRect().top < inputPanel.getBoundingClientRect().bottom - 1) return

    var top = panel.getBoundingClientRect().top
    if (top >= 0 && top < 80) return // already in view

    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: Math.max(0, window.scrollY + top - 14),
      behavior: reduceMotion ? 'auto' : 'smooth'
    })
  }

  // Insert text at the caret (or replace the current selection). This is what
  // keeps the calculator keypad and the textarea as one editable input.
  function insertText(text) {
    var start = input.selectionStart
    var end = input.selectionEnd
    if (start === null || end === null) start = end = input.value.length

    // Calculate remaining space, counting characters currently selected for replacement.
    var room = MAX_LEN - input.value.length + (end - start)
    if (room <= 0) return
    text = text.slice(0, room)

    // Splice the new text in and place the cursor right after what was inserted.
    input.value = input.value.slice(0, start) + text + input.value.slice(end)
    var caret = start + text.length
    input.setSelectionRange(caret, caret)
    input.focus()
    updateCharCount()
  }

  // Delete the selected text, or the single character immediately before the cursor.
  function backspace() {
    var start = input.selectionStart
    var end = input.selectionEnd
    if (start === null || end === null) start = end = input.value.length
    if (start === end) {
      if (start === 0) return
      start = end - 1
    }
    input.value = input.value.slice(0, start) + input.value.slice(end)
    input.setSelectionRange(start, start)
    input.focus()
    updateCharCount()
  }

  // ---------- 3. Keypad: digits, variables, operators, edit keys ----------
  // Use a single delegated click listener on the keypad container for all buttons.
  if (keypad) {
    keypad.addEventListener('click', function (event) {
      var button = event.target.closest('button')
      if (!button) return

      // Buttons with data-insert append their character/symbol directly at the cursor.
      if (button.hasAttribute('data-insert')) {
        insertText(button.getAttribute('data-insert'))
        return
      }

      // Function keys use data-action for editing commands (backspace, AC, newline).
      var action = button.getAttribute('data-action')
      if (action === 'backspace') backspace()
      else if (action === 'clear') {
        input.value = ''
        updateCharCount()
        input.focus()
      } else if (action === 'enter') insertText('\n')
    })
  }

  // ---------- 4. Final answer ----------
  // Build and display the summary banner with variable values and solution status badge.
  function renderAnswer(result) {
    var bar = document.createElement('div')
    bar.className = 'final-bar'

    var icon = document.createElement('span')
    icon.className = 'final-icon'
    icon.setAttribute('aria-hidden', 'true')
    // Static trophy markup only — no user input is ever placed in innerHTML.
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"></path>' +
      '<path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3"></path>' +
      '<path d="M12 13v4M9 21h6M10 17h4v4h-4z"></path></svg>'

    var label = document.createElement('span')
    label.className = 'final-label'
    label.textContent = 'Final Answer:'

    var value = document.createElement('span')
    value.className = 'final-value'
    if (Array.isArray(result.sol)) {
      var lines = result.status === 'none' ? [result.sol.join(' ')] : result.sol
      lines.forEach(function (line) {
        var item = document.createElement('span')
        item.className = 'final-var'
        item.textContent = line
        value.appendChild(item)
      })
    }

    var status = document.createElement('span')
    status.className = 'final-status'
    status.textContent = result.status === 'one' ? 'Unique solution'
      : result.status === 'many' ? 'Infinitely many solutions' : 'No solution'

    bar.appendChild(icon)
    bar.appendChild(label)
    bar.appendChild(value)
    bar.appendChild(status)
    answer.appendChild(bar)
  }

  // ---------- 5. One matrix as a table ----------
  // Render a 2D array of fraction objects as an HTML table, highlighting the pivot cell if present.
  function buildMatrixTable(matrix, vars, pivot) {
    var wrap = document.createElement('div')
    wrap.className = 'matrix-wrap step-matrix'

    var table = document.createElement('table')
    table.className = 'matrix'
    var tbody = document.createElement('tbody')

    matrix.forEach(function (row, rowIndex) {
      var tableRow = document.createElement('tr')

      row.forEach(function (fraction, colIndex) {
        var cell = document.createElement('td')
        cell.textContent = str(fraction)

        // step.pv is [row, column] when there is a pivot in this step.
        if (pivot && pivot[0] === rowIndex && pivot[1] === colIndex) {
          cell.className = 'pivot'
        }
        tableRow.appendChild(cell)
      })

      tbody.appendChild(tableRow)
    })

    table.appendChild(tbody)
    wrap.appendChild(table)
    return wrap
  }

  // ---------- 6. Step cards ----------
  // Create a numbered card container with a step title, optional explanation, and style variant.
  function makeStepCard(number, title, whyText, variant) {
    var card = document.createElement('div')
    card.className = 'step-card'
    if (variant) card.classList.add('step-card--' + variant)

    var badge = document.createElement('span')
    badge.className = 'step-number'
    badge.textContent = number

    var text = document.createElement('div')
    text.className = 'step-text'

    var titleNode = document.createElement('p')
    titleNode.className = 'step-title'
    if (title.indexOf('<') === -1) titleNode.textContent = title
    else titleNode.innerHTML = title // solver.js row labels only contain <sub> tags

    text.appendChild(titleNode)

    if (whyText) {
      var why = document.createElement('p')
      why.className = 'step-why'
      why.textContent = whyText
      text.appendChild(why)
    }

    card.appendChild(badge)
    card.appendChild(text)
    return { card: card, text: text }
  }

  // The user's own equations, shown verbatim beside a curly brace.
  function renderOriginalSystem(systemText, number) {
    var built = makeStepCard(number, 'Original System of Equations')
    var system = document.createElement('div')
    system.className = 'system-lines'

    var brace = document.createElement('span')
    brace.className = 'system-brace'
    brace.setAttribute('aria-hidden', 'true')
    brace.textContent = '{'

    var lines = document.createElement('div')
    lines.className = 'system-equations'
    systemText.split(/[\r\n;]+/).forEach(function (line) {
      line = line.trim()
      if (!line) return
      var p = document.createElement('p')
      p.textContent = line
      lines.appendChild(p)
    })

    system.appendChild(brace)
    system.appendChild(lines)
    built.text.appendChild(system)
    return built.card
  }

  // Render all solution steps into a DocumentFragment so the DOM updates in one batch.
  function renderSteps(result, parsed, systemText) {
    var fragment = document.createDocumentFragment()
    var number = 1

    // 1. The system exactly as the user entered it.
    fragment.appendChild(renderOriginalSystem(systemText, number++))

    // 2. The augmented matrix the solver actually receives.
    var converted = makeStepCard(number++, 'Convert to Augmented Matrix')
    converted.text.appendChild(buildMatrixTable(parsed.M, parsed.vars, null))
    fragment.appendChild(converted.card)

    // 3. Every elementary row operation recorded by the solver.
    //    steps[0] is the starting matrix, already shown above.
    result.steps.slice(1).forEach(function (step) {
      var card = makeStepCard(number++, step.text, step.why, 'operation')
      if (Array.isArray(step.M)) {
        card.card.appendChild(buildMatrixTable(step.M, parsed.vars, step.pv))
      }
      fragment.appendChild(card.card)
    })

    // 4. The reduced row echelon form produced by the solver.
    var rref = makeStepCard(number++, 'Reduced Row Echelon Form (RREF)', null, 'result')
    rref.text.appendChild(buildMatrixTable(result.M, parsed.vars, null))
    fragment.appendChild(rref.card)

    // Gentle staggered entrance for the freshly generated cards.
    Array.prototype.forEach.call(fragment.children, function (card, i) {
      card.style.animationDelay = Math.min(i * 35, 350) + 'ms'
    })

    steps.appendChild(fragment)
  }

  // ---------- 7. Solve flow ----------
  // Parse user input, run Gauss-Jordan elimination, and render the answer or show any error.
  function solveFlow() {
    clearResults()
    updateCharCount()

    // Guard against missing global functions if scripts failed to load.
    if (typeof parse !== 'function' || typeof solve !== 'function' || typeof str !== 'function') {
      errorBox.textContent = 'The solver scripts did not load. Reload the page and try again.'
      return
    }

    try {
      var systemText = input.value
      var parsed = parse(systemText)
      var result = solve(parsed.M, parsed.vars)
      renderAnswer(result)
      renderSteps(result, parsed, systemText)
      revealSolution()
    } catch (err) {
      showError(err)
    }
  }

  // ---------- 8. Wire everything up ----------
  // Generate clickable preset buttons that load an example system and solve it immediately.
  EXAMPLES.forEach(function (example) {
    var chip = document.createElement('button')
    chip.type = 'button'
    chip.textContent = example.label
    chip.title = example.system
    chip.addEventListener('click', function () {
      input.value = example.system
      updateCharCount()
      solveFlow()
    })
    examples.appendChild(chip)
  })

  // Listen for direct keyboard typing and Solve button clicks, then initialize counter.
  input.addEventListener('input', updateCharCount)
  solveBtn.addEventListener('click', solveFlow)
  updateCharCount()
})