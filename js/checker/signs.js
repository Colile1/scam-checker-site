/**
 * File: signs.js
 * Purpose: Find the warning signs of rules/signs.json in a message. Same as signs.py.
 * Author: Colile
 */
import { hasLink, links, normal, withoutLinks } from "./text.js";
import { host, isOtherSite, siteSigns } from "./sites.js";

const SHOWN = 90;

/** Purpose: shorten words from the message for showing. Inputs: words. Output: string. */
const shorten = (words) => Array.from(words).slice(0, SHOWN).join("");

/** Purpose: the words that show a sign. Inputs: sign, units (parts of the message). Output: string or null. */
function foundIn(sign, units) {
  for (const unit of units) {
    const hit = sign.any.map((p) => unit.match(p)).find(Boolean);
    if (hit && !sign.not.some((p) => p.test(unit))) return shorten(hit[0].split(/\s+/).filter(Boolean).join(" "));
  }
  return null;
}

/** Purpose: signs from the links and letters. Inputs: rules, clean (text), mixed, found links. Output: object of name to the link. */
function linkReasons(rules, clean, mixed, found) {
  const reasons = {};
  for (const link of [...found].reverse()) for (const name of siteSigns(rules.sites, link)) reasons[name] = link;
  if (!("lookalike" in reasons) && isOtherSite(rules, clean, found.map(host))) reasons.other_site = found[0];
  if (mixed) reasons.swapped = "";
  return reasons;
}

/**
 * Purpose: list the warning signs in a message.
 * Inputs:  rules (from compileRules), text
 * Output:  array of {id, name, advice, strong, because}, strong ones first
 */
export function findSigns(rules, text) {
  const { clean, mixed } = normal(rules, text);
  const words = withoutLinks(rules, clean);
  const parts = words.split(rules.split).filter(Boolean);
  const linked = hasLink(rules, clean);
  const present = { link: linked, link_or_number: linked || rules.phone.test(clean) };
  const found = [];
  for (const sign of rules.signs) {
    if (sign.needs && !present[sign.needs]) continue;
    const because = foundIn(sign, sign.unit === "part" ? parts : [words]);
    if (because !== null) found.push({ id: sign.id, name: sign.name, advice: sign.advice, strong: sign.strong, because });
  }
  const reasons = linkReasons(rules, clean, mixed, links(rules, clean));
  for (const [id, sign] of Object.entries(rules.siteSigns)) {
    if (id in reasons) found.push({ id, name: sign.name, advice: sign.advice, strong: sign.strong, because: shorten(reasons[id]) });
  }
  return found.sort((a, b) => Number(b.strong) - Number(a.strong));
}
