/**
 * File: signs.js
 * Purpose: List every warning sign the checker knows, from the same rules it uses.
 * Author: Colile
 */
import { make, readData } from "./load.js";

/** Purpose: one sign as a list item. Inputs: sign. Output: li element. */
function item(sign) {
  const element = make("li", "", "sign");
  element.append(make("strong", sign.name), make("span", `Example: "${sign.example}"`, "because"), make("span", sign.advice));
  return element;
}

try {
  const { signs } = await readData("rules");
  const all = [...signs.signs, ...Object.values(signs.site_signs)];
  document.getElementById("strong").replaceChildren(...all.filter((sign) => sign.strong).map(item));
  document.getElementById("others").replaceChildren(...all.filter((sign) => !sign.strong).map(item));
} catch (error) {
  showBanner(document.getElementById("page-banner"), error.message);
}
