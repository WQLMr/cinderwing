// Career persistence: credits, refits owned, best grade per run, feats.
// localStorage only; a fresh browser starts a fresh dawn watch.
const KEY = 'cinderwing-career-v1';

export function loadCareer() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { credits: 0, owned: Array(8).fill(0), best: {}, feats: [], ...JSON.parse(raw) };
  } catch { /* private mode: fly without a ledger */ }
  return { credits: 260, owned: Array(8).fill(0), best: {}, feats: [] };
}

export function saveCareer(career) {
  try { localStorage.setItem(KEY, JSON.stringify(career)); } catch { /* ignore */ }
}

export function unlockedRuns(career) {
  // Run 1 always open; finishing a run opens the next.
  let n = 1;
  while (career.best[n] && n < 15) n++;
  return n;
}

export function recordResult(career, runId, grade, pay, feats) {
  career.credits += pay;
  const order = { S: 5, A: 4, B: 3, C: 2, CRASH: 1 };
  if (!career.best[runId] || order[grade] > order[career.best[runId]]) career.best[runId] = grade;
  for (const f of feats) if (!career.feats.includes(f)) career.feats.push(f);
  saveCareer(career);
}
