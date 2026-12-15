// Shared one-second clock for relative timestamps and cooldown displays.
// One interval for all subscribers instead of one per rendered row, and the tick
// skips work while the tab is hidden (immediate catch-up on return).
const subscribers = new Set();
let timer = null;

function tick() {
  for (const fn of subscribers) fn();
}

function start() {
  if (timer) return;
  timer = setInterval(() => {
    if (typeof document === "undefined" || !document.hidden) tick();
  }, 1000);
}

function stop() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && subscribers.size) tick();
  });
}

export function subscribeClock(callback) {
  subscribers.add(callback);
  start();
  return () => {
    subscribers.delete(callback);
    if (subscribers.size === 0) stop();
  };
}
