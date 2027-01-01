/**
 * File: home.js
 * Purpose: The first page: take a message, check it on this device, show the answer.
 * Author: Colile
 */
import { showAnswer } from "./answer.js";
import { check } from "./checker/check.js";
import { loadChecker } from "./load.js";

const byId = (id) => document.getElementById(id);
const [box, banner, card] = [byId("message"), byId("page-banner"), byId("answer")];
const ready = loadChecker();
ready.catch((error) => showBanner(banner, error.message));

/** Purpose: empty the answer, because it no longer belongs to the text in the box. */
function clearAnswer() {
  card.hidden = true;
  card.replaceChildren();
  clearChildren(banner);
}

/** Purpose: check what is in the box. */
async function run() {
  clearAnswer();
  try {
    const { rules, model } = await ready;
    showAnswer(card, check(rules, model, box.value), localStorageOrNothing());
  } catch (error) {
    showBanner(banner, error.message);
    box.focus();
  }
}

/** Purpose: the browser's storage, or a stand-in when it is blocked. Output: object like localStorage. */
function localStorageOrNothing() {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => { throw new Error("blocked"); } };
  }
}

/** Purpose: put the copied message in the box. */
async function paste() {
  clearAnswer();
  try {
    box.value = await navigator.clipboard.readText();
  } catch {
    showBanner(banner, "Your browser did not allow this. Press and hold in the box, then choose Paste.", "info");
  }
  box.focus();
}

byId("check-form").addEventListener("submit", (event) => {
  event.preventDefault();
  run();
});
byId("paste").addEventListener("click", paste);
byId("clear").addEventListener("click", () => {
  box.value = "";
  clearAnswer();
  box.focus();
});
box.addEventListener("input", () => !card.hidden && clearAnswer());
for (const button of document.querySelectorAll("[data-example]")) {
  button.addEventListener("click", () => {
    box.value = button.dataset.example;
    run();
  });
}
