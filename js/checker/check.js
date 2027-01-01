/**
 * File: check.js
 * Purpose: Check one message in the browser. Nothing is saved or sent. Same as check.py and model.py.
 * Author: Colile
 */
import { asks, features, hasLink, normal } from "./text.js";
import { findSigns } from "./signs.js";

export const STOP = "Looks like a scam or spam";
export const UNSURE = "Not sure, check before you act";
export const CLEAR = "No warning signs found";
const STOP_NOTE = "Do not reply, pay or open links.";
const UNSURE_NOTE = "Phone the sender on a number you already have, not one from the message.";
const LANGUAGE_NOTE = "Most of these words are new to the checker. It learned from English messages only.";
const CLEAR_NOTE = "This does not prove the message is safe.";
const MIN_KNOWN = 0.3;
export const LONGEST = 10000;
const SUSPICIOUS = 0.9;
const DOUBTFUL = 0.5;
const COMMON = new Set(["short", "not_you"]);

/** Purpose: weight of a feature, 0 when unknown. Inputs: model, feature. Output: number. */
const weight = (model, feature) => (Object.hasOwn(model.weights, feature) ? model.weights[feature] : 0);

/** Purpose: how much a message looks like the unwanted ones. Inputs: model, found (Set of features). Output: 0 to 1. */
export function score(model, found) {
  const sum = Array.from(found).reduce((total, f) => total + weight(model, f), model.bias);
  return 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, sum))));
}

/** Purpose: the words that pushed the score up the most. Inputs: model, found. Output: array of strings. */
function reasons(model, found) {
  const pushes = Array.from(found, (f) => [weight(model, f), f]).sort(([w1, f1], [w2, f2]) => w2 - w1 || (f1 < f2 ? 1 : -1));
  return pushes.slice(0, 4).filter(([w]) => w > 0.3).map(([, f]) => f);
}

/** Purpose: share of a message's words the model has seen, to notice other languages. Inputs: model, found. Output: 0 to 1. */
function knownShare(model, found) {
  const single = Array.from(found).filter((f) => !f.includes(" ") && !f.startsWith("<"));
  return single.length ? single.filter((f) => Object.hasOwn(model.weights, f)).length / single.length : 0;
}

/** Purpose: is there enough to say "scam"? The reasons are in check.py. Inputs: rules, signs, value (score), clean, high. Output: boolean. */
function isScam(rules, signs, value, clean, high) {
  if (signs.length > 1 || signs.some((sign) => sign.strong)) return true;
  const backed = signs.some((sign) => !COMMON.has(sign.id)) && value >= SUSPICIOUS && asks(rules, clean);
  return backed || (value >= high && hasLink(rules, clean));
}

/**
 * Purpose: check a message.
 * Inputs:  rules (from compileRules), model (contents of model.json), text
 * Output:  {verdict, signs, words, note}; throws an Error with a message for the reader when the text is empty or too long
 */
export function check(rules, model, text) {
  if (!text.trim()) throw new Error("Paste a message first.");
  if (Array.from(text).length > LONGEST) throw new Error("That is too long. Paste only the part that worries you, up to 10,000 characters.");
  const [signs, found, { clean }] = [findSigns(rules, text), features(rules, text), normal(rules, text)];
  const [value, words] = [score(model, found), reasons(model, found)];
  if (isScam(rules, signs, value, clean, model.high)) return { verdict: STOP, signs, words, note: STOP_NOTE };
  if (knownShare(model, found) < MIN_KNOWN) return { verdict: UNSURE, signs, words: [], note: LANGUAGE_NOTE };
  const doubted = (value >= model.low && asks(rules, clean)) || (value >= DOUBTFUL && hasLink(rules, clean));
  if (signs.length || doubted) return { verdict: UNSURE, signs, words, note: UNSURE_NOTE };
  return { verdict: CLEAR, signs, words: [], note: CLEAR_NOTE };
}
