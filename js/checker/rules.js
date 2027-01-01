/**
 * File: rules.js
 * Purpose: Make the shared rules (rules/*.json) ready for use. The same patterns are used by the Python version.
 * Author: Colile
 */

/** Purpose: compile a pattern so that it means the same as in Python. Inputs: text; more, extra flags. Output: RegExp. */
export const pattern = (text, more = "") => new RegExp(text, `iu${more}`);

/**
 * Purpose: compile all rules once.
 * Inputs:  files - {normal, mask, sites, signs}, the contents of rules/*.json
 * Output:  object used by the other parts of the checker
 */
export function compileRules({ normal, mask, sites, signs }) {
  const masks = mask.rules.map(([name, text]) => [name, pattern(text.replace("{link}", () => mask.link), "g")]);
  const twins = [[...normal.twins[0]], [...normal.twins[1]]];
  return {
    hidden: pattern(normal.hidden, "g"),
    spaces: pattern(normal.spaces, "g"),
    mixed: pattern(normal.mixed),
    twins: new Map(twins[0].map((letter, i) => [letter, twins[1][i]])),
    spelled: normal.spelled.map(([text, word]) => [pattern(text, "g"), word]),
    masks,
    link: pattern(mask.link, "g"),
    phone: pattern(mask.rules.find(([name]) => name === "PHONE")[1]),
    pointer: pattern(mask.pointer),
    asks: pattern(mask.asks),
    sites: { ...sites, oftenNamed: Object.entries(sites.often_named).map(([said, name]) => [pattern(`\\b(?:${said})\\b`), sites.companies[name]]) },
    split: pattern(signs.split),
    signs: signs.signs.map((sign) => ({ ...sign, any: sign.any.map((p) => pattern(p)), not: sign.not.map((p) => pattern(p)) })),
    siteSigns: signs.site_signs,
  };
}
