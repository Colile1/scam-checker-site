/**
 * File: feedback.js
 * Purpose: Count on this device how often answers were right. Only counts are kept, never a message.
 * Author: Colile
 */
const KEY = "scam-checker-feedback";
export const TRUTHS = ["scam", "genuine"];
export const ANSWERS = { stop: "Looks like a scam", unsure: "Not sure", clear: "No warning signs" };

/** Purpose: the counts so far. Inputs: store (like localStorage). Output: {counts, wrongSigns}; empty when nothing usable is saved. */
export function readCounts(store) {
  const empty = { counts: Object.fromEntries(Object.keys(ANSWERS).map((a) => [a, { scam: 0, genuine: 0 }])), wrongSigns: {} };
  try {
    const saved = JSON.parse(store.getItem(KEY));
    for (const answer of Object.keys(ANSWERS)) for (const truth of TRUTHS) empty.counts[answer][truth] = Number(saved.counts[answer][truth]) || 0;
    for (const [id, n] of Object.entries(saved.wrongSigns)) if (/^[a-z_]{1,20}$/.test(id)) empty.wrongSigns[id] = Number(n) || 0;
  } catch {
    // Nothing saved yet, or the browser blocks saving: start from zero.
  }
  return empty;
}

/**
 * Purpose: count one answer.
 * Inputs:  store, answer ("stop", "unsure" or "clear"), truth ("scam" or "genuine"), signIds (signs that were shown)
 * Output:  true when it was saved
 */
export function addCount(store, answer, truth, signIds) {
  const all = readCounts(store);
  all.counts[answer][truth] += 1;
  if (truth === "genuine") for (const id of signIds) all.wrongSigns[id] = (all.wrongSigns[id] ?? 0) + 1;
  try {
    store.setItem(KEY, JSON.stringify(all));
    return true;
  } catch {
    return false;
  }
}

/** Purpose: forget all counts. Inputs: store. */
export const forget = (store) => store.removeItem(KEY);

/** Purpose: the text a tester hands in. Inputs: all (from readCounts), version. Output: string without any part of a message. */
export function reportText(all, version) {
  const lines = Object.entries(ANSWERS).map(([key, name]) => `${name}: ${all.counts[key].scam} were scams, ${all.counts[key].genuine} were genuine`);
  const signs = Object.entries(all.wrongSigns).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${id} ${n}`);
  return [`Scam checker beta report, version ${version}`, ...lines, `Signs shown on genuine messages: ${signs.join(", ") || "none"}`].join("\n");
}
