"use strict";

const yearEl = document.getElementById("y");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
