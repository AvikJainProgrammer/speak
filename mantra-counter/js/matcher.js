// ─────────────────────────────────────────────
//  matcher.js  —  Phonetic & fuzzy match engine
// ─────────────────────────────────────────────

function levenshtein(a, b) {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      matrix[i][j] = b[i-1] === a[j-1]
        ? matrix[i-1][j-1]
        : Math.min(matrix[i-1][j-1]+1, matrix[i][j-1]+1, matrix[i-1][j]+1);
    }
  }
  return matrix[b.length][a.length];
}

function getSimilarity(a, b) {
  const max = Math.max(a.length, b.length);
  return max === 0 ? 1 : (max - levenshtein(a, b)) / max;
}

function simplifyPhonetics(str) {
  return str.toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/sh/g,"s").replace(/ch/g,"c").replace(/ph/g,"f")
    .replace(/th/g,"t").replace(/dh/g,"d").replace(/kh/g,"k")
    .replace(/gh/g,"g").replace(/bh/g,"b")
    .replace(/ee/g,"i").replace(/oo/g,"u")
    .replace(/y/g,"i").replace(/v/g,"w")
    .replace(/(.)\1+/g,"$1")
    .trim();
}

function advancedMatch(heard, targetKeyword) {
  if (heard.includes(targetKeyword)) return true;

  const hPhon = simplifyPhonetics(heard);
  const tPhon = simplifyPhonetics(targetKeyword);

  // 1. Whole-phrase fuzzy match
  if (getSimilarity(hPhon, tPhon) >= 0.70) return true;

  // 2. Solid (no-space) sliding window
  const hSolid = hPhon.replace(/\s+/g,"");
  const tSolid = tPhon.replace(/\s+/g,"");
  if (tSolid.length >= 8) {
    if (hSolid.includes(tSolid)) return true;
    let best = 0;
    for (let i = 0; i <= hSolid.length - tSolid.length; i++) {
      const sim = getSimilarity(hSolid.substr(i, tSolid.length), tSolid);
      if (sim > best) best = sim;
    }
    if (best >= 0.65) return true;
  }

  // 3. Per-token chunk matching (≥75% of tokens must match)
  const tTokens = tPhon.split(/\s+/);
  const hTokens = hPhon.split(/\s+/);
  if (tTokens.length > 1) {
    let matched = 0;
    for (const tt of tTokens) {
      if (tt.length < 3) { matched++; continue; }
      if (hTokens.some(ht => getSimilarity(ht, tt) >= 0.70 || ht.includes(tt))) matched++;
    }
    if (matched / tTokens.length >= 0.75) return true;
  }

  return false;
}
