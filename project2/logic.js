// logic.js
import { MANTRA_LIB } from './mantras.js';
import { MY_ROUTINE } from './routine.js';

let routineIdx = 0;
let repCount = 0;
let seqIdx = 0;
let isListening = false;
let recognition = null;

// Phonetic squashing to ignore browser spelling errors
function getPhonetic(str) {
    return str.toLowerCase()
        .replace(/[aeiouy]/g, "") // Remove vowels
        .replace(/sh/g, "s").replace(/ch/g, "c")
        .replace(/v/g, "w").replace(/dh/g, "d")
        .replace(/bh/g, "b").replace(/kh/g, "k")
        .replace(/(.)\1+/g, "$1") // Double letters
        .split(/\s+/) // Split into words
        .filter(x => x.length > 0);
}

function isStrictMatch(heard, target) {
    const heardTokens = getPhonetic(heard).join("");
    const targetTokens = getPhonetic(target).join("");

    // 1. Calculate Coverage Ratio
    // If heard is "Durga" but target is "Durgadaityalokadavanal", 
    // the ratio is tiny, so we reject.
    const coverage = heardTokens.length / targetTokens.length;
    
    // 2. Fuzzy Distance
    const dist = levenshtein(heardTokens, targetTokens);
    const maxAllowedDist = Math.floor(targetTokens.length * 0.3); // 30% error allowed

    // STRICT RULES: Must have at least 80% coverage AND be within distance
    return (coverage >= 0.8 && dist <= maxAllowedDist);
}

function levenshtein(a, b) {
    const matrix = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            matrix[i][j] = a[i-1] === b[j-1] ? matrix[i-1][j-1] : Math.min(matrix[i-1][j-1], matrix[i][j-1], matrix[i-1][j]) + 1;
        }
    }
    return matrix[a.length][b.length];
}

export function startApp(callbacks) {
    const update = () => {
        const step = MY_ROUTINE[routineIdx];
        const mantra = MANTRA_LIB[step.id];
        let data = {
            script: mantra.script,
            roman: mantra.roman,
            repInfo: `${repCount + 1} / ${step.repeats}`,
            progress: (routineIdx / MY_ROUTINE.length) * 100
        };

        if (mantra.isSequence) {
            const s = mantra.sequence[seqIdx];
            data.script = s.script;
            data.roman = `(${seqIdx + 1}/32) ${s.roman}`;
            data.repInfo = `Cycle ${repCount + 1}`;
        }
        callbacks.onUIUpdate(data);
    };

    window.toggleListen = () => {
        if (isListening) {
            recognition.stop();
            isListening = false;
            callbacks.onStatus(false);
            return;
        }

        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SR();
        recognition.lang = 'en-IN';
        recognition.continuous = true;

        recognition.onresult = (e) => {
            const heard = e.results[e.results.length - 1][0].transcript;
            const step = MY_ROUTINE[routineIdx];
            const mantra = MANTRA_LIB[step.id];
            const target = mantra.isSequence ? mantra.sequence[seqIdx] : mantra;

            if (isStrictMatch(heard, target.roman)) {
                if (mantra.isSequence) {
                    seqIdx++;
                    if (seqIdx >= 32) { seqIdx = 0; repCount++; }
                } else {
                    repCount++;
                }

                if (repCount >= step.repeats) {
                    repCount = 0;
                    routineIdx++;
                }

                callbacks.onFeedback('match', heard);
                if (routineIdx >= MY_ROUTINE.length) {
                    callbacks.onComplete();
                    recognition.stop();
                }
            } else {
                callbacks.onFeedback('nomatch', heard);
            }
            update();
        };

        recognition.onstart = () => { isListening = true; callbacks.onStatus(true); };
        recognition.onend = () => { if (isListening) recognition.start(); };
        recognition.start();
    };
    update();
}