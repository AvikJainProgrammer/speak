// ─────────────────────────────────────────────
//  app.js  —  Speech recognition & UI core
// ─────────────────────────────────────────────

let mantras = JSON.parse(JSON.stringify(MANTRAS));
let sel = 0, count = 0, missed = 0, listening = false;
let recognition = null, feedbackTimer = null, log = [];

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

// ── Bootstrap ──────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  if (!SR) {
    document.getElementById('noSupportMsg').style.display = 'block';
    document.getElementById('appBody').style.display = 'none';
    return;
  }
  buildSelect();
  updateUI();
  buildRoutineMantraOptions();
  renderSavedRoutines();
  document.getElementById('mantraSelect').addEventListener('change', function() {
    sel = parseInt(this.value); count = 0; missed = 0; updateUI();
  });
});

// ── Mantra select ──────────────────────────

function buildSelect() {
  const s = document.getElementById('mantraSelect');
  s.innerHTML = '';
  mantras.forEach((m, i) => {
    const o = document.createElement('option');
    o.value = i; o.textContent = m.roman;
    if (i === sel) o.selected = true;
    s.appendChild(o);
  });
}

// ── UI update ──────────────────────────────

function updateUI() {
  const m = mantras[sel];
  if (m.isSequence) {
    const step = count % m.sequence.length;
    const cur  = m.sequence[step];
    document.getElementById('displayScript').textContent = cur.script;
    document.getElementById('displayRoman').textContent  = `Say (${step+1}/${m.sequence.length}): "${cur.roman}"`;
    document.getElementById('countDisplay').textContent  = step;
    document.getElementById('malaLabel').textContent     = 'Cycle ' + (Math.floor(count / m.sequence.length) + 1);
    document.getElementById('barFill').style.width       = ((step / m.sequence.length) * 100) + '%';
    document.getElementById('statMailas').textContent    = Math.floor(count / m.sequence.length);
    document.getElementById('lblMalas').textContent      = `Cycles (${m.sequence.length})`;
  } else {
    document.getElementById('displayScript').textContent = m.script;
    document.getElementById('displayRoman').textContent  = `Say: "${m.roman}"`;
    document.getElementById('countDisplay').textContent  = count;
    const beads = count % 108;
    document.getElementById('malaLabel').textContent     = beads + ' / 108 beads';
    document.getElementById('barFill').style.width       = ((beads / 108) * 100) + '%';
    document.getElementById('statMailas').textContent    = Math.floor(count / 108);
    document.getElementById('lblMalas').textContent      = 'Malas (108)';
  }
  document.getElementById('statCount').textContent  = count;
  document.getElementById('statMissed').textContent = missed;
}

// ── Mic ────────────────────────────────────

function toggleListen() {
  if (!SR) return;
  listening ? stopListening() : startListening();
}

function startListening() {
  recognition = new SR();
  recognition.lang = 'en-IN';
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 5;

  recognition.onstart = () => {
    listening = true;
    document.getElementById('micBtn').className = 'mic-btn listening';
    document.getElementById('statusText').textContent = 'Listening... speak your mantra';
  };

  recognition.onresult = (e) => {
    let finalText = '', interimText = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) {
        for (let a = 0; a < e.results[i].length; a++)
          finalText += e.results[i][a].transcript.trim().toLowerCase() + ' ';
      } else {
        interimText = e.results[i][0].transcript.trim().toLowerCase();
      }
    }
    if (interimText) document.getElementById('heardText').textContent = `"${interimText}"`;
    if (finalText.trim()) checkMantra(finalText.trim());
  };

  recognition.onerror = (e) => {
    const msgs = {
      'not-allowed': 'Microphone access denied — allow mic in browser settings.',
      'network':     'Network error — check your internet connection.'
    };
    if (msgs[e.error]) {
      document.getElementById('statusText').textContent = msgs[e.error];
      if (e.error === 'not-allowed') stopListening();
    } else if (e.error !== 'no-speech') {
      document.getElementById('statusText').textContent = 'Error: ' + e.error;
    }
  };

  recognition.onend = () => { if (listening) recognition.start(); };
  recognition.start();
}

function stopListening() {
  listening = false;
  if (recognition) { recognition.onend = null; recognition.stop(); recognition = null; }
  document.getElementById('micBtn').className = 'mic-btn';
  document.getElementById('statusText').textContent = 'Tap the mic to start listening';
  document.getElementById('heardText').innerHTML = '&nbsp;';
}

// ── Match & count ──────────────────────────

function checkMantra(text) {
  document.getElementById('heardText').textContent = `"${text}"`;
  const m = mantras[sel];
  const keywords = m.isSequence
    ? m.sequence[count % m.sequence.length].keywords
    : m.keywords;

  const matched = keywords.some(kw => advancedMatch(text, kw));

  if (matched) {
    count++;
    document.getElementById('micBtn').className = 'mic-btn match';
    showFeedback('match', 'Correct');
    const complete = m.isSequence
      ? (count > 0 && count % m.sequence.length === 0)
      : (count > 0 && count % 108 === 0);
    if (complete) showMalaComplete();
    onCountForRoutine(); // notify routine engine
  } else {
    missed++;
    document.getElementById('micBtn').className = 'mic-btn nomatch';
    showFeedback('nomatch', 'Not matched — try again');
  }

  updateUI();
  setTimeout(() => {
    document.getElementById('micBtn').className = listening ? 'mic-btn listening' : 'mic-btn';
  }, 700);
}

// ── Feedback & toasts ──────────────────────

function showFeedback(type, msg) {
  const el = document.getElementById('feedbackBadge');
  el.className = 'feedback-badge ' + type;
  el.textContent = msg;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    el.className = 'feedback-badge idle';
    el.textContent = '\u00a0';
  }, 2000);
}

function showMalaComplete() {
  const m = mantras[sel];
  const msg = m.isSequence
    ? `Sequence complete — all ${m.sequence.length} names recited!`
    : `Mala complete — 108 ${m.roman}!`;
  showToast(msg, '#534AB7');
}

function showToast(msg, color) {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;top:20px;left:50%;transform:translateX(-50%);
    background:${color};color:#fff;padding:10px 24px;border-radius:24px;
    font-size:14px;font-weight:500;z-index:999;animation:fadeInOut 2.2s forwards;`;
  d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2300);
}

// ── Reset / custom ─────────────────────────

function resetCount() {
  if (count > 0) {
    const m = mantras[sel];
    const note = m.isSequence
      ? `${m.roman} — step ${count % m.sequence.length}, ${Math.floor(count/m.sequence.length)} cycle(s)`
      : `${m.roman} — ${count} counts, ${Math.floor(count/108)} mala(s)`;
    addLog(note);
  }
  count = 0; missed = 0;
  updateUI();
}

function addCustom() {
  const val = document.getElementById('customText').value.trim();
  if (!val) return;
  const id = 'custom_' + Date.now();
  mantras.push({ id, script: val, roman: val, keywords: [val.toLowerCase()] });
  sel = mantras.length - 1;
  count = 0; missed = 0;
  buildSelect();
  buildRoutineMantraOptions();
  document.getElementById('mantraSelect').value = sel;
  updateUI();
  document.getElementById('customText').value = '';
}

function addLog(msg) {
  const t = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  log.unshift({ msg, time: t });
  const ul = document.getElementById('logList');
  ul.innerHTML = log.slice(0,8).map(l =>
    `<li><span class="lname">${l.msg}</span><span>${l.time}</span></li>`
  ).join('');
}

// ── Routine UI helpers ─────────────────────

function buildRoutineMantraOptions() {
  document.querySelectorAll('.rs-mantra').forEach(sel => {
    const current = sel.value;
    sel.innerHTML = mantras.map(m => `<option value="${m.id}">${m.roman}</option>`).join('');
    if (current) sel.value = current;
  });
}

function addRoutineStep() {
  const container = document.getElementById('routineSteps');
  const row = document.createElement('div');
  row.className = 'routine-step-row';
  row.innerHTML = `
    <select class="rs-mantra">${mantras.map(m=>`<option value="${m.id}">${m.roman}</option>`).join('')}</select>
    <input  class="rs-reps" type="number" min="1" value="108" style="width:70px;" title="Repetitions (or cycles for sequences)" />
    <button onclick="this.parentElement.remove()" style="padding:8px 10px;">✕</button>`;
  container.appendChild(row);
}

function saveCurrentRoutine() {
  const name = document.getElementById('routineName').value.trim();
  if (!name) { alert('Please give the routine a name.'); return; }
  const steps = buildRoutineFromUI();
  if (!steps.length) { alert('Add at least one step.'); return; }
  savedRoutines.push({ name, steps, created: Date.now() });
  saveRoutines();
  renderSavedRoutines();
  document.getElementById('routineName').value = '';
  showToast('Routine "' + name + '" saved!', '#1D9E75');
}

function renderSavedRoutines() {
  const el = document.getElementById('savedRoutinesList');
  if (!savedRoutines.length) {
    el.innerHTML = '<p style="font-size:13px;color:#aaa;">No saved routines yet.</p>';
    return;
  }
  el.innerHTML = savedRoutines.map((r, i) => `
    <div class="saved-routine-row">
      <span class="sr-name">${r.name}</span>
      <span class="sr-steps">${r.steps.map(s=>`${s.label} ×${s.reps}`).join(' → ')}</span>
      <div class="sr-btns">
        <button onclick="runSavedRoutine(${i})">Run</button>
        <button onclick="deleteSavedRoutine(${i})">Delete</button>
      </div>
    </div>`).join('');
}

function runSavedRoutine(i) {
  if (listening) stopListening();
  startRoutine(savedRoutines[i].steps);
  showToast('Starting: ' + savedRoutines[i].name, '#534AB7');
  document.getElementById('counterSection').scrollIntoView({ behavior:'smooth' });
  startListening();
}

function deleteSavedRoutine(i) {
  if (!confirm('Delete routine "' + savedRoutines[i].name + '"?')) return;
  savedRoutines.splice(i, 1);
  saveRoutines();
  renderSavedRoutines();
}
