// logic.js
import { MANTRA_LIB } from './mantras.js';
import { MY_ROUTINE } from './routine.js';

let routineIdx = 0;
let repCount = 0;
let seqIdx = 0;
let missed = 0;
let isListening = false;
let recognition = null;

/**
 * Transforms Sanskrit strings into a "Sound Skeleton"
 * Removes vowels and normalizes tricky consonants
 */
function getPhoneticSkeleton(str) {
  if (!str) return "";
  return str.toLowerCase()
    .replace(/[^\w\s]/g, "") // Remove symbols
    .replace(/[aeiouy]/g, "") // Remove vowels (Sanskrit vowels are often misheard)
    .replace(/sh/g, "s")
    .replace(/ch/g, "c")
    .replace(/ph/g, "f")
    .replace(/v/g, "w")
    .replace(/dh/g, "d")
    .replace(/bh/g, "b")
    .replace(/kh/g, "k")
    .replace(/gh/g, "g")
    .replace(/th/g, "t")
    .replace(/(.)\1+/g, "$1") // Squash double consonants (nn -> n)
    .replace(/\s+/g, "") // Remove all spaces for a "solid" sound check
    .trim();
}

/**
 * Levenshtein Distance for fuzzy matching
 */
function getLevenshteinDistance(a, b) {
  const tmp = [];
  for (let i = 0; i <= a.length; i++) tmp[i] = [i];
  for (let j = 0; j <= b.length; j++) tmp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      tmp[i][j] = a[i - 1] === b[j - 1] ? tmp[i - 1][j - 1] : Math.min(tmp[i - 1][j - 1], tmp[i][j - 1], tmp[i - 1][j]) + 1;
    }
  }
  return tmp[a.length][b.length];
}

function checkMatch(heard, targetKeywords) {
  const heardSkeleton = getPhoneticSkeleton(heard);
  
  return targetKeywords.some(kw => {
    const targetSkeleton = getPhoneticSkeleton(kw);
    
    // 1. Direct match or Substring match (Good for long compounds)
    if (heardSkeleton.includes(targetSkeleton) || targetSkeleton.includes(heardSkeleton)) return true;

    // 2. Fuzzy match (allows for ~25% error margin)
    const distance = getLevenshteinDistance(heardSkeleton, targetSkeleton);
    const threshold = Math.floor(targetSkeleton.length * 0.25);
    return distance <= Math.max(threshold, 2); 
  });
}

export function startApp(callbacks) {
  const update = () => {
    const step = MY_ROUTINE[routineIdx];
    const mantra = MANTRA_LIB[step.id];
    let data = {
      script: mantra.script,
      roman: mantra.roman,
      count: repCount,
      totalReps: step.repeats,
      overallProgress: (routineIdx / MY_ROUTINE.length) * 100,
      missed: missed
    };

    if (mantra.isSequence) {
      const s = mantra.sequence[seqIdx];
      data.script = s.script;
      data.roman = `(${seqIdx + 1}/32) ${s.roman}`;
      data.count = seqIdx; 
      data.totalReps = 32;
    }
    callbacks.onUIUpdate(data);
  };

  window.toggleListen = () => {
    if (isListening) {
      recognition.stop();
      isListening = false;
      callbacks.onStatusChange(false);
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false; // Only process final results for accuracy
    
    recognition.onstart = () => {
      isListening = true;
      callbacks.onStatusChange(true);
    };

    recognition.onresult = (e) => {
      const text = e.results[e.results.length - 1][0].transcript;
      const step = MY_ROUTINE[routineIdx];
      const mantra = MANTRA_LIB[step.id];
      const target = mantra.isSequence ? mantra.sequence[seqIdx] : mantra;

      if (checkMatch(text, target.keywords)) {
        if (mantra.isSequence) {
          seqIdx++;
          if (seqIdx >= mantra.sequence.length) { 
            seqIdx = 0; 
            repCount++; 
          }
        } else {
          repCount++;
        }

        if (repCount >= step.repeats) {
          repCount = 0;
          routineIdx++;
        }

        callbacks.onFeedback('match', text);
        
        if (routineIdx >= MY_ROUTINE.length) {
          callbacks.onComplete();
          isListening = false;
          recognition.stop();
        }
      } else {
        missed++;
        callbacks.onFeedback('nomatch', text);
      }
      update();
    };

    recognition.onerror = () => {
      isListening = false;
      callbacks.onStatusChange(false);
    };

    recognition.onend = () => { if(isListening) recognition.start(); };
    recognition.start();
  };

  update();
}