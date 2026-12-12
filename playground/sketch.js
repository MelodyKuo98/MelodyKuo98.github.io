const keys = [...document.querySelectorAll(".piano-key")];
const nowPlaying = document.querySelector("[data-now-playing]");
const songToggle = document.querySelector("[data-song-toggle]");
const songGuide = document.querySelector("[data-song-guide]");
const songClose = document.querySelector("[data-song-close]");
const audioByKey = new Map();
let guideReturnFocus = null;

keys.forEach((key) => {
  const audio = new Audio(key.dataset.audio);
  audio.preload = "auto";
  audioByKey.set(key.dataset.key, audio);
});

function playKey(keyName) {
  const key = keys.find((item) => item.dataset.key === keyName);
  if (!key || key.classList.contains("is-active")) return;

  const audio = audioByKey.get(keyName);
  key.classList.add("is-active");
  nowPlaying.textContent = `${key.dataset.note} · key ${keyName.toUpperCase()}`;

  audio.currentTime = 0;
  audio.play().catch(() => {
    nowPlaying.textContent = `${key.dataset.note} · select again for sound`;
  });
}

function releaseKey(keyName) {
  const key = keys.find((item) => item.dataset.key === keyName);
  key?.classList.remove("is-active");
}

keys.forEach((key) => {
  key.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    key.setPointerCapture?.(event.pointerId);
    playKey(key.dataset.key);
  });
  key.addEventListener("click", (event) => {
    if (event.detail !== 0) return;
    playKey(key.dataset.key);
    window.setTimeout(() => releaseKey(key.dataset.key), 180);
  });
  key.addEventListener("pointerup", () => releaseKey(key.dataset.key));
  key.addEventListener("pointerleave", () => releaseKey(key.dataset.key));
  key.addEventListener("pointercancel", () => releaseKey(key.dataset.key));
});

window.addEventListener("keydown", (event) => {
  const keyName = event.key.toLowerCase();
  if (!audioByKey.has(keyName) || event.repeat) return;
  event.preventDefault();
  playKey(keyName);
});

window.addEventListener("keyup", (event) => {
  releaseKey(event.key.toLowerCase());
});

window.addEventListener("blur", () => keys.forEach((key) => key.classList.remove("is-active")));

function setSongGuide(open) {
  if (open) guideReturnFocus = document.activeElement;
  songGuide.classList.toggle("is-open", open);
  songGuide.setAttribute("aria-hidden", String(!open));
  songToggle.setAttribute("aria-expanded", String(open));
  songToggle.textContent = open ? "Close song guide" : "Open song guide";
  if (open) {
    window.setTimeout(() => songClose.focus(), 0);
  } else if (guideReturnFocus instanceof HTMLElement) {
    guideReturnFocus.focus();
  }
}

songToggle.addEventListener("click", () => setSongGuide(!songGuide.classList.contains("is-open")));
songClose.addEventListener("click", () => setSongGuide(false));
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && songGuide.classList.contains("is-open")) {
    event.preventDefault();
    setSongGuide(false);
  }
  if (event.key === "Tab" && songGuide.classList.contains("is-open")) {
    const focusable = [songClose];
    const currentIndex = focusable.indexOf(document.activeElement);
    event.preventDefault();
    focusable[(currentIndex + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
  }
});
