/**
 * File: load.js
 * Purpose: Fetch the checker's own files and show a reason on the page when something fails.
 * Author: Colile
 */
import { compileRules } from "./checker/rules.js";

/** Purpose: read one of the site's own JSON files. Inputs: name without .json. Output: its contents. */
export async function readData(name) {
  const response = await fetch(`data/${name}.json`);
  if (!response.ok) throw new Error(`The file ${name}.json could not be loaded (${response.status}). Check your connection and open the page again.`);
  return response.json();
}

/** Purpose: load the rules and the word model. Output: {rules, model}. */
export async function loadChecker() {
  const [files, model] = await Promise.all([readData("rules"), readData("model")]);
  return { rules: compileRules(files), model };
}

/** Purpose: make an element with text. Inputs: tag, text, className. Output: element. */
export function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

/** Purpose: copy text and say whether it worked. Inputs: text, status (element for the outcome). */
export async function copy(text, status) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied.";
  } catch {
    status.textContent = "Your browser did not allow copying. Select the text and copy it yourself.";
  }
}
