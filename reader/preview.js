"use strict";

const gate = document.querySelector("#preview-gate");
const form = gate.querySelector("form");
const password = form.querySelector("input");
const feedback = form.querySelector("[role=status]");
const storageKey = "biamonte-collected-works-unlocked";
const expectedDigest = "8fb7cf7a46995c95da6ad4cca750efb66946b771aca070d5948ea80ca33237b4";

function unlock() {
  gate.hidden = true;
  document.documentElement.removeAttribute("data-preview-locked");
}

try {
  if (sessionStorage.getItem(storageKey) === expectedDigest) {
    unlock();
  }
} catch {
  // Password entry still works when session storage is unavailable.
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!crypto.subtle) {
    feedback.textContent = "Open the preview over HTTPS to enter the password.";
    return;
  }

  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password.value));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  if (hex !== expectedDigest) {
    feedback.textContent = "Incorrect password. Try again.";
    password.select();
    return;
  }

  try {
    sessionStorage.setItem(storageKey, expectedDigest);
  } catch {
    // The current page can still unlock without persisting the result.
  }
  unlock();
});
