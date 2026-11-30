/* ============================================================
   FILE:   www/js/app.js
   OWNER:  Track C (UI and packaging), name: ______
   STATUS: DONE

   PURPOSE
   Connect the page to the math and scanning code. This is the
   ONLY file that touches the page (DOM).

   USES (README section 5, do not change these)
   parse(text)       -> { vars, M }                  (parser.js)
   solve(M, vars)    -> { steps, status, sol, free, M } (solver.js)
   scanImage(file)   -> Promise<string>               (ocr.js)
   str(fraction)     -> display string                (fraction.js)
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  // ---------- 1. Find the page elements ----------
  var input = document.getElementById('input')
  var solveBtn = document.getElementById('solveBtn')
  var scanBtn = document.getElementById('scanBtn')
  var fileInput = document.getElementById('fileInput')
  var examples = document.getElementById('examples')
  var errorBox = document.getElementById('error')
  var answer = document.getElementById('answer')
  var steps = document.getElementById('steps')

  var missing = []
  if (!input) missing.push('input')
  if (!solveBtn) missing.push('solveBtn')
  if (!scanBtn) missing.push('scanBtn')
  if (!fileInput) missing.push('fileInput')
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
  function clearResults() {
    errorBox.textContent = ''
    answer.textContent = ''
    steps.textContent = ''
  }

  function showError(err) {
    errorBox.textContent = err && err.message ? err.message : 'Something went wrong. Please try again.'
  }

  // ---------- 3. Answer ----------
  function renderAnswer(result) {
    var heading = document.createElement('h2')

    if (result.status === 'one') {
      heading.textContent = 'Unique solution'
    } else if (result.status === 'none') {
      heading.textContent = 'No solution'
    } else {
      heading.textContent = 'Infinitely many solutions'
    }
    answer.appendChild(heading)

    // The solver also supplies a short explanation for "no solution".
    if (Array.isArray(result.sol) && result.sol.length > 0) {
      var list = document.createElement('ul')
      result.sol.forEach(function (line) {
        var item = document.createElement('li')
        item.textContent = line
        list.appendChild(item)
      })
      answer.appendChild(list)
    }
  }

  // ---------- 4. One matrix as a table ----------
  function buildMatrixTable(matrix, vars, pivot) {
    var wrap = document.createElement('div')
    wrap.className = 'matrix-wrap'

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

        // style.css draws the dashed divider on the last (constant) column.
        tableRow.appendChild(cell)
      })

      tbody.appendChild(tableRow)
    })

    table.appendChild(tbody)
    wrap.appendChild(table)
    return wrap
  }

  // ---------- 5. Steps ----------
  function renderSteps(stepList, vars) {
    stepList.forEach(function (step) {
      var card = document.createElement('div')
      card.className = 'step'

      var title = document.createElement('p')
      title.className = 'step-title'
      // This markup comes from solver.js and only contains <sub> tags.
      // No user input is ever put into innerHTML.
      title.innerHTML = step.text
      card.appendChild(title)

      var why = document.createElement('p')
      why.className = 'step-why'
      why.textContent = step.why
      card.appendChild(why)

      if (Array.isArray(step.M)) {
        card.appendChild(buildMatrixTable(step.M, vars, step.pv))
      }

      steps.appendChild(card)
    })
  }

  // ---------- 6. Solve flow ----------
  function solveFlow() {
    clearResults()

    if (typeof parse !== 'function' || typeof solve !== 'function' || typeof str !== 'function') {
      errorBox.textContent = 'The solver scripts did not load. Reload the page and try again.'
      return
    }

    try {
      var parsed = parse(input.value)
      var result = solve(parsed.M, parsed.vars)
      renderAnswer(result)
      renderSteps(result.steps, parsed.vars)
    } catch (err) {
      showError(err)
    }
  }

  // ---------- 7. Scan flow ----------
  async function handleFileChosen(event) {
    var file = event.target.files && event.target.files[0]
    if (!file) return

    errorBox.textContent = ''

    if (typeof scanImage !== 'function') {
      errorBox.textContent = 'Scanning is unavailable. Check your connection and reload the page.'
      fileInput.value = ''
      return
    }

    scanBtn.disabled = true
    scanBtn.textContent = 'Reading image...'

    try {
      var text = await scanImage(file)
      // The text stays editable; scanning never solves automatically.
      input.value = text
    } catch (err) {
      showError(err)
    } finally {
      scanBtn.disabled = false
      scanBtn.textContent = 'Scan'
      // Let the same photo be chosen again.
      fileInput.value = ''
    }
  }

  // ---------- 8. Wire everything up ----------
  EXAMPLES.forEach(function (example) {
    var chip = document.createElement('button')
    chip.type = 'button'
    chip.textContent = example.label
    chip.title = example.system
    chip.addEventListener('click', function () {
      input.value = example.system
      solveFlow()
    })
    examples.appendChild(chip)
  })

  solveBtn.addEventListener('click', solveFlow)
  scanBtn.addEventListener('click', function () {
    fileInput.click()
  })
  fileInput.addEventListener('change', handleFileChosen)
})
