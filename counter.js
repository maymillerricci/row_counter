const counterBoxes = document.querySelectorAll(".counter-box[data-counter-key]");
const counters = {};

const keyActions = {
  " ": ["rowsCounter", "increase"],
  ArrowUp: ["rowsCounter", "increase"],
  ArrowDown: ["rowsCounter", "decrease"],
  ArrowRight: ["stitchesCounter", "increase"],
  ArrowLeft: ["stitchesCounter", "decrease"]
};

const bump = (display) => {
  display.classList.remove("counter-bump");
  void display.offsetWidth;
  display.classList.add("counter-bump");
  clearTimeout(display.bumpTimeout);
  display.bumpTimeout = setTimeout(() => display.classList.remove("counter-bump"), 300);
};

const changeCount = (storageKey, action) => {
  const display = counters[storageKey].display;
  const currentCount = Number(display.textContent);
  let nextCount = currentCount;

  switch (action) {
    case "decrease":
      if (currentCount > 0) {
        nextCount = currentCount - 1;
      }
      break;
    case "increase":
      nextCount = currentCount + 1;
      break;
    case "reset":
      nextCount = 0;
      break;
    default:
      return;
  }

  display.textContent = String(nextCount);
  localStorage.setItem(storageKey, display.textContent);
  bump(display);
};

const visibilityObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    entry.target.fullyVisible = entry.intersectionRatio >= 0.99;
  }
}, {threshold: [0.99, 1]});

for (const counterBox of counterBoxes) {
  const storageKey = counterBox.dataset.counterKey;
  const display = counterBox.querySelector(".counter-display [role='status']");
  const savedCount = localStorage.getItem(storageKey);

  if (savedCount !== null) {
    display.textContent = savedCount;
  }

  counters[storageKey] = {display};
  visibilityObserver.observe(display);

  counterBox.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button || !counterBox.contains(button)) {
      return;
    }

    changeCount(storageKey, button.dataset.action);
  });
}

const counterWrapper = document.querySelector(".counter-wrapper");

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;

  const keyAction = keyActions[event.key];
  if (!keyAction) return;

  const [storageKey, action] = keyAction;
  const counter = counters[storageKey];
  if (!counter || !counter.display.fullyVisible) return;

  const target = event.target;
  const focusOnPage = target === document.body || target === document.documentElement;
  if (!focusOnPage && !counterWrapper.contains(target)) return;
  if (target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
  if (event.key === " " && target.closest("button")) return;

  event.preventDefault();
  if (event.repeat) return;

  changeCount(storageKey, action);
});

let lastPointerType = null;

document.addEventListener("pointerdown", (event) => {
  lastPointerType = event.pointerType;
});

document.addEventListener("click", (event) => {
  const control = event.target.closest("button, a, summary");
  if (control && event.detail > 0 && lastPointerType === "mouse") control.blur();
});
