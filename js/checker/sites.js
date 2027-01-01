/**
 * File: sites.js
 * Purpose: Judge the addresses that a message links to. Same as sites.py.
 * Author: Colile
 */

const LONG_NAME = 4;
const TYPO_NAME = 7;

/** Purpose: the part of a link between // and the first slash, with any decoration. Inputs: link, ends. Output: string. */
const address = (link, ends) => link.toLowerCase().replace(/^https?:\/\//, "").split(ends)[0];

/** Purpose: the site a link really opens. Inputs: link. Output: string such as "example.co.za". */
export const host = (link) => address(link, /[/?#\\]/).split("@").at(-1).split(":")[0].replace(/^\.+|\.+$/g, "");

/** Purpose: is a site the owner's, or under it? Inputs: site, owner. Output: boolean. */
const belongs = (site, owner) => site === owner || site.endsWith(`.${owner}`);

/** Purpose: do two words differ by exactly one letter changed, added or left out? Inputs: a, b. Output: boolean. */
export function oneLetterOff(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < Math.min(a.length, b.length) && a[start] === b[start]) start += 1;
  return a.slice(start + 1) === b.slice(start + 1) || a.slice(start) === b.slice(start + 1) || a.slice(start + 1) === b.slice(start);
}

/** Purpose: does a site name contain a known company but belong to someone else? Inputs: known (rules.sites), site. Output: boolean. */
export function isLookalike(known, site) {
  if (known.trusted_endings.some((ending) => site.endsWith(ending))) return false;
  const plain = site.replaceAll("-", "").replaceAll("0", "o").replaceAll("1", "l");
  const parts = site.split(/[.-]/);
  return Object.entries(known.companies).some(([name, official]) => {
    const typedWrong = name.length >= TYPO_NAME && parts.some((part) => oneLetterOff(part, name));
    const mentioned = parts.includes(name) || (name.length > LONG_NAME && plain.includes(name)) || typedWrong;
    return mentioned && !official.some((owner) => belongs(site, owner));
  });
}

/** Purpose: a number instead of a name, a name before an @, or foreign letters in code. Inputs: link. Output: boolean. */
function isDisguised(link) {
  const site = host(link);
  return address(link, /[/?#]/).includes("@") || /^[0-9]{1,3}(?:\.[0-9]{1,3}){3}$/.test(site) || site.startsWith("xn--") || site.includes(".xn--");
}

/** Purpose: is a company named that impostors like to use, while no link is theirs? Inputs: rules, text, sites. Output: boolean. */
export function isOtherSite(rules, text, sites) {
  const words = text.replace(rules.link, " ");
  const owners = rules.sites.oftenNamed.filter(([said]) => said.test(words)).map(([, official]) => official);
  const trusted = sites.some((site) => rules.sites.trusted_endings.some((ending) => site.endsWith(ending)));
  return sites.length > 0 && owners.length > 0 && !trusted && !sites.some((site) => owners.flat().some((owner) => belongs(site, owner)));
}

/** Purpose: names of the signs for one link. Inputs: known (rules.sites), link. Output: array of names from "site_signs". */
export function siteSigns(known, link) {
  const site = host(link);
  const short = known.shorteners.some((name) => site === name || site === `www.${name}`);
  const cheap = known.cheap_endings.includes(site.split(".").at(-1)) || known.free_hosts.some((name) => belongs(site, name));
  const checks = { lookalike: isLookalike(known, site), disguised: isDisguised(link), short, cheap };
  return Object.keys(checks).filter((name) => checks[name]);
}
