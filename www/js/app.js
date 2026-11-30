// Connects the page to the parser, solver and scanner. The only file that touches the page.
//   parse(text) -> { vars, M }      solve(M, vars) -> { steps, status, sol, free, M }
//   scanImage(file) -> Promise<text>   str(fraction) -> display text

document.addEventListener('DOMContentLoaded', function () {
  var input = document.getElementById('input');
  var solveBtn = document.getElementById('solveBtn');
  var scanBtn = document.getElementById('scanBtn');
  var fileInput = document.getElementById('fileInput');
  var examples = document.getElementById('examples');
  var errorBox = document.getElementById('error');
  var answer = document.getElementById('answer');
  var steps = document.getElementById('steps');

  var EXAMPLES = [
    { label: '3 variables', system: '2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3' },
    { label: '2 variables', system: 'x + y = 3\nx - y = 1' },
    { label: 'No solution', system: 'x + y = 2\nx + y = 5' },
    { label: 'Infinitely many', system: 'x + 2y - z = 4\n2x + 4y - 2z = 8' },
  ];

  var TITLES = { one: 'Unique solution', none: 'No solution', many: 'Infinitely many solutions' };

  function showError(err) {
    errorBox.textContent = err.message || 'Something went wrong. Please try again.';
  }

  // Heading plus one line per answer (e.g. "x = 2").
  function renderAnswer(result) {
    var heading = document.createElement('h2');
    heading.textContent = TITLES[result.status];
    answer.appendChild(heading);

    var list = document.createElement('ul');
    result.sol.forEach(function (line) {
      var item = document.createElement('li');
      item.textContent = line;
      list.appendChild(item);
    });
    answer.appendChild(list);
  }

  // One matrix as a table. pivot is [row, col] (highlighted) or null.
  function buildMatrixTable(matrix, pivot) {
    var wrap = document.createElement('div');
    wrap.className = 'matrix-wrap';
    var table = document.createElement('table');
    table.className = 'matrix';
    var tbody = document.createElement('tbody');

    matrix.forEach(function (row, r) {
      var tr = document.createElement('tr');
      row.forEach(function (fraction, c) {
        var td = document.createElement('td');
        td.textContent = str(fraction);
        if (pivot && pivot[0] === r && pivot[1] === c) td.className = 'pivot';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  // One card per step: what was done, why, and the matrix afterwards.
  function renderSteps(stepList) {
    stepList.forEach(function (step) {
      var card = document.createElement('div');
      card.className = 'step';

      var title = document.createElement('p');
      title.className = 'step-title';
      title.innerHTML = step.text;   // safe: written by solver.js (only <sub> tags), never user input
      card.appendChild(title);

      var why = document.createElement('p');
      why.className = 'step-why';
      why.textContent = step.why;
      card.appendChild(why);

      card.appendChild(buildMatrixTable(step.M, step.pv));
      steps.appendChild(card);
    });
  }

  function solveFlow() {
    errorBox.textContent = '';
    answer.textContent = '';
    steps.textContent = '';

    try {
      var parsed = parse(input.value);
      var result = solve(parsed.M, parsed.vars);
      renderAnswer(result);
      renderSteps(result.steps);
    } catch (err) {
      showError(err);
    }
  }

  // Scan a photo into the textbox. It never solves, so the user can fix OCR mistakes first.
  async function handleFileChosen(event) {
    var file = event.target.files[0];
    if (!file) return;

    errorBox.textContent = '';
    scanBtn.disabled = true;
    scanBtn.textContent = 'Reading image...';

    try {
      input.value = await scanImage(file);
    } catch (err) {
      showError(err);
    } finally {
      scanBtn.disabled = false;
      scanBtn.textContent = 'Scan';
      fileInput.value = '';   // lets the same photo be chosen again
    }
  }

  EXAMPLES.forEach(function (example) {
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = example.label;
    chip.title = example.system;
    chip.addEventListener('click', function () {
      input.value = example.system;
      solveFlow();
    });
    examples.appendChild(chip);
  });

  solveBtn.addEventListener('click', solveFlow);
  scanBtn.addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', handleFileChosen);
});