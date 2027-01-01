/**
 * File: about.js
 * Purpose: Show the test results, read from the file that the test wrote.
 * Author: Colile
 */
import { make, readData } from "./load.js";

/** Purpose: a count with its share. Inputs: n, total. Output: string. */
const share = (n, total) => `${n} (${Math.round((n / total) * 100)}%)`;

/** Purpose: one table row. Inputs: row of results.json. Output: tr element. */
function line(row) {
  const element = make("tr");
  const name = make("th", `${row.name} (${row.total})`);
  name.scope = "row";
  element.append(name, make("td", share(row.stop, row.total)), make("td", share(row.unsure, row.total)), make("td", share(row.clear, row.total)));
  return element;
}

try {
  const [rows, version] = await Promise.all([readData("results"), readData("version")]);
  const local = rows[0];
  document.getElementById("summary").textContent = `Of ${local.total} real South African scams it had never seen, it called ${local.stop} a scam, was not sure about ${local.unsure} and missed ${local.clear}.`;
  document.getElementById("results").replaceChildren(...rows.map(line));
  document.getElementById("version").textContent = `Version ${version.name}`;
} catch (error) {
  showBanner(document.getElementById("page-banner"), error.message);
}
