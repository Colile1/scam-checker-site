/**
 * File: offline.js
 * Purpose: Keep the site on the device so that it works without internet, and offer a new version when there is one.
 * Author: Colile
 */

/** Purpose: tell the reader about a new version. Inputs: worker (waiting service worker). */
function offer(worker) {
  const bar = document.createElement("div");
  bar.className = "banner banner-info update";
  bar.setAttribute("role", "status");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn-link";
  button.textContent = "Use it now";
  button.addEventListener("click", () => worker.postMessage("use now"));
  bar.append("A new version is ready. ", button);
  document.getElementById("main").prepend(bar);
}

if ("serviceWorker" in navigator) {
  const hadOne = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => hadOne && window.location.reload());
  navigator.serviceWorker.register("sw.js").then((registration) => {
    if (registration.waiting && hadOne) offer(registration.waiting);
    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      worker.addEventListener("statechange", () => worker.state === "installed" && hadOne && offer(worker));
    });
  }).catch(() => { /* The site works without it, only not without internet. */ });
}
