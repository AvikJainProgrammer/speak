// ─────────────────────────────────────────────
//  routine.js  —  Routine builder & runner
// ─────────────────────────────────────────────

// A routine is an ordered list of steps:
//   { mantraId, reps, label }
// reps = number of times to count that mantra/sequence (for sequences, one "rep" = full pass through all names)

let savedRoutines = JSON.parse(localStorage.getItem('mantra_routines') || '[]');
let activeRoutine = null;   // { steps:[], stepIndex, repsDone }

function saveRoutines() {
  localStorage.setItem('mantra_routines', JSON.stringify(savedRoutines));
}

// Build a routine from the UI step list
function buildRoutineFromUI() {
  const rows = document.querySelectorAll('.routine-step-row');
  const steps = [];
  rows.forEach(row => {
    const id  = row.querySelector('.rs-mantra').value;
    const rep = parseInt(row.querySelector('.rs-reps').value) || 1;
    const m   = MANTRAS.find(x => x.id === id);
    if (m) steps.push({ mantraId: id, reps: rep, label: m.roman });
  });
  return steps;
}

// Start running a routine
function startRoutine(steps) {
  if (!steps || !steps.length) return;
  activeRoutine = { steps, stepIndex: 0, repsDone: 0 };
  loadRoutineStep();
}

// Load current step of the running routine into the main counter
function loadRoutineStep() {
  if (!activeRoutine) return;
  const step = activeRoutine.steps[activeRoutine.stepIndex];
  const idx  = MANTRAS.findIndex(m => m.id === step.mantraId);
  if (idx === -1) return;

  // Switch the main selector and reset counts
  sel = idx;
  count = 0; missed = 0;
  document.getElementById('mantraSelect').value = idx;
  updateUI();
  updateRoutineProgress();
}

// Called by app.js after every successful count
function onCountForRoutine() {
  if (!activeRoutine) return;
  const step = activeRoutine.steps[activeRoutine.stepIndex];
  const m    = MANTRAS[sel];

  // Decide when ONE "rep" of this step is done
  let repComplete = false;
  if (m.isSequence) {
    // One rep = full pass through all names
    repComplete = (count > 0 && count % m.sequence.length === 0);
  } else {
    repComplete = (count > 0 && count % step.reps === 0);
  }

  if (repComplete) {
    activeRoutine.repsDone++;
    const totalRepsNeeded = m.isSequence ? step.reps : 1; // for sequences reps = number of full cycles

    if (activeRoutine.repsDone >= step.reps) {
      // Move to next step
      activeRoutine.stepIndex++;
      activeRoutine.repsDone = 0;
      if (activeRoutine.stepIndex >= activeRoutine.steps.length) {
        // Routine complete!
        activeRoutine = null;
        updateRoutineProgress();
        showToast('Routine complete! Well done.', '#1D9E75');
        return;
      }
      showToast('Step complete — moving to next mantra', '#534AB7');
      setTimeout(() => loadRoutineStep(), 1200);
    }
    updateRoutineProgress();
  }
}

function updateRoutineProgress() {
  const el   = document.getElementById('routineProgressBar');
  const lbl  = document.getElementById('routineProgressLabel');
  const wrap = document.getElementById('routineProgressWrap');
  if (!el || !lbl) return;

  if (!activeRoutine) {
    el.style.width = '0%';
    lbl.textContent = '';
    if (wrap) wrap.classList.remove('active');
    return;
  }
  if (wrap) wrap.classList.add('active');

  const total  = activeRoutine.steps.length;
  const done   = activeRoutine.stepIndex;
  const pct    = Math.round((done / total) * 100);
  el.style.width = pct + '%';

  const step = activeRoutine.steps[activeRoutine.stepIndex];
  lbl.textContent = `Step ${done+1}/${total}: ${step.label} — ${step.reps} rep(s)`;
}

function stopRoutine() {
  activeRoutine = null;
  updateRoutineProgress();
}
