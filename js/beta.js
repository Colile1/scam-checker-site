/**
 * File: beta.js
 * Purpose: Show a tester's own counts and prepare the text to hand in.
 * Author: Colile
 */
import { ANSWERS, forget, readCounts, reportText } from "./feedback.js";
import { copy, make, readData } from "./load.js";

const byId = (id) => document.getElementById(id);
const ISSUES = "https://github.com/Colile1/scam-checker-site/issues/new";

/** Purpose: show the counts and the report. Inputs: version (string). */
function show(version) {
  const all = readCounts(window.localStorage);
  const rows = Object.entries(ANSWERS).map(([key, name]) => {
    const row = make("tr");
    const head = make("th", name);
    head.scope = "row";
    row.append(head, make("td", String(all.counts[key].scam)), make("td", String(all.counts[key].genuine)));
    return row;
  });
  byId("counts").replaceChildren(...rows);
  const report = reportText(all, version);
  byId("report").textContent = report;
  byId("issue").href = `${ISSUES}?title=${encodeURIComponent("Beta report")}&body=${encodeURIComponent(report)}`;
}

try {
  const { name } = await readData("version");
  show(name);
  byId("copy").addEventListener("click", () => copy(byId("report").textContent, byId("status")));
  byId("forget").addEventListener("click", () => {
    forget(window.localStorage);
    show(name);
    byId("status").textContent = "Your counts are deleted.";
  });
} catch (error) {
  showBanner(byId("page-banner"), error.message);
}
