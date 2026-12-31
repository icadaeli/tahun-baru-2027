(function (root) {
  function remaining(target, now = Date.now()) {
    const ms = Math.max(0, target - now);
    const s = Math.ceil(ms / 1000);
    return {
      done: ms === 0,
      parts: [Math.floor(s / 86400), Math.floor(s / 3600) % 24,
        Math.floor(s / 60) % 60, s % 60]
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = remaining;
  else root.remaining = remaining;
})(globalThis);
