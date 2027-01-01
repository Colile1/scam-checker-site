/**
 * File: text.js
 * Purpose: Read a message as a person does, hide personal details, and find its links. Same as normal.py, mask.py and words.py.
 * Author: Colile
 */

const ENDINGS = /[.,)!?;:']+$/;

/** Purpose: undo tricks with letters. Inputs: rules, text. Output: {clean, mixed}; mixed is true when a word mixes alphabets. */
export function normal(rules, text) {
  let clean = text.normalize("NFKC").replace(rules.hidden, "").replace(/\r\n?/g, "\n").replace(/[\u2018\u2019]/g, "'").replace(rules.spaces, " ");
  const mixed = rules.mixed.test(clean);
  if (mixed) clean = Array.from(clean, (letter) => rules.twins.get(letter) ?? letter).join("");
  for (const [spelled, word] of rules.spelled) clean = clean.replace(spelled, word);
  return { clean, mixed };
}

/** Purpose: put labels such as <PHONE> in the place of personal details. Inputs: rules, text. Output: string. */
export function mask(rules, text) {
  for (const [name, rule] of rules.masks) text = text.replace(rule, ` <${name}> `);
  return text.replace(/[ \t]+/g, " ").trim();
}

/** Purpose: list the links as written, without a full stop or bracket at the end. Inputs: rules, text. Output: array of strings. */
export const links = (rules, text) => Array.from(text.matchAll(rules.link), (found) => found[0].replace(ENDINGS, ""));

/** Purpose: put "(link)" in the place of each link, so that words inside an address do not count as words. Inputs: rules, text. Output: string. */
export const withoutLinks = (rules, text) => text.replace(rules.link, (found) => ` (link) ${found.match(ENDINGS)?.[0] ?? ""}`);

/** Purpose: is there a link, or words such as "click here" that held one before it was copied? Inputs: rules, text. Output: boolean. */
export const hasLink = (rules, text) => links(rules, text).length > 0 || rules.pointer.test(text);

/** Purpose: does a message want the reader to do something? Inputs: rules, text. Output: boolean. */
export const asks = (rules, text) => rules.asks.test(text) || hasLink(rules, text);

/** Purpose: single words, neighbouring pairs and labels for the word model. Inputs: rules, text. Output: Set of strings. */
export function features(rules, text) {
  const found = mask(rules, normal(rules, text).clean).match(/<[A-Z]+>|[\p{L}\p{Nl}\p{No}]+(?:'[\p{L}\p{Nl}\p{No}]+)?/gu) ?? [];
  const tokens = found.map((token) => (token.startsWith("<") ? token : token.toLowerCase()));
  return new Set([...tokens, ...tokens.slice(1).map((token, i) => `${tokens[i]} ${token}`)]);
}
