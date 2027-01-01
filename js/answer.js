/**
 * File: answer.js
 * Purpose: Show one answer: the verdict first, then the reasons and what to do.
 * Author: Colile
 */
import { CLEAR, STOP } from "./checker/check.js";
import { addCount } from "./feedback.js";
import { copy, make } from "./load.js";

const LOOK = { [STOP]: ["stop", "answer-stop"], [CLEAR]: ["clear", "answer-clear"] };

/** Purpose: short name and class of a verdict. Inputs: verdict. Output: [name, class]. */
const look = (verdict) => LOOK[verdict] ?? ["unsure", "answer-unsure"];

/** Purpose: one sign with its reason and advice. Inputs: sign. Output: li element. */
function signItem(sign) {
  const item = make("li", "", "sign");
  item.append(make("strong", sign.name));
  if (sign.because) item.append(make("span", `In the message: "${sign.because}"`, "because"));
  item.append(make("span", sign.advice));
  return item;
}

/** Purpose: the answer as text for somebody else, without words from the message. Inputs: answer. Output: string. */
export function shareText(answer) {
  const signs = answer.signs.map((sign) => `- ${sign.name}. ${sign.advice}`);
  return [`Scam checker: ${answer.verdict}. ${answer.note}`, ...signs].join("\n");
}

/** Purpose: ask what the message really was, and count it. Inputs: answer, store. Output: element. */
function feedbackRow(answer, store) {
  const row = make("div", "", "feedback");
  const status = make("p", "", "hint");
  status.setAttribute("role", "status");
  const buttons = [["It was a scam", "scam"], ["It was genuine", "genuine"]].map(([label, truth]) => {
    const button = make("button", label, "btn-secondary");
    button.type = "button";
    button.addEventListener("click", () => {
      const saved = addCount(store, look(answer.verdict)[0], truth, answer.signs.map((sign) => sign.id));
      for (const other of buttons) other.disabled = true;
      status.textContent = saved ? "Thank you. Counted on this device, without the message. See the Beta page." : "Your browser does not allow saving, so this was not counted.";
    });
    return button;
  });
  const controls = make("div", "", "controls");
  controls.append(...buttons);
  row.append(make("h3", "Do you know what it really was?"), controls, status);
  return row;
}

/** Purpose: the buttons under an answer. Inputs: answer. Output: element. */
function actionRow(answer) {
  const row = make("div", "", "controls");
  const status = make("span", "", "hint");
  status.setAttribute("role", "status");
  const share = make("button", "Copy this answer", "btn-secondary");
  share.type = "button";
  share.addEventListener("click", () => copy(shareText(answer), status));
  const caught = make("a", "I already replied or paid", "btn-secondary");
  caught.href = "caught.html";
  row.append(share, caught, status);
  return row;
}

/** Purpose: fill a card with an answer. Inputs: card (element), answer (from check), store (like localStorage). */
export function showAnswer(card, answer, store) {
  const verdict = make("p", answer.verdict, `answer ${look(answer.verdict)[1]}`);
  const heading = make("h2", "Answer", "card-title");
  heading.tabIndex = -1;
  const parts = [heading, verdict, make("p", answer.note, "answer-note")];
  if (answer.signs.length) {
    const list = make("ul", "", "sign-list");
    list.append(...answer.signs.map(signItem));
    parts.push(make("h3", answer.signs.length === 1 ? "1 warning sign" : `${answer.signs.length} warning signs`), list);
  }
  const words = answer.words.filter((word) => !word.includes("<"));
  if (words.length && !answer.signs.length) parts.push(make("p", `Words that also appear often in unwanted messages: ${words.join(", ")}.`, "hint"));
  parts.push(actionRow(answer), feedbackRow(answer, store));
  card.replaceChildren(...parts);
  card.hidden = false;
  heading.focus({ preventScroll: true });
  card.scrollIntoView({ block: "start" });
}
