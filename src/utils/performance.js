export function createSimpleCache({ maxEntries = 50, ttlMs = 5 * 60 * 1000 } = {}) {
  const store = new Map();

  return {
    get(key) {
      const entry = store.get(key);
      if (!entry) {
        return undefined;
      }

      if (entry.expiresAt && entry.expiresAt < Date.now()) {
        store.delete(key);
        return undefined;
      }

      return entry.value;
    },
    set(key, value) {
      if (store.size >= maxEntries) {
        const oldestKey = store.keys().next().value;
        if (oldestKey !== undefined) {
          store.delete(oldestKey);
        }
      }

      store.set(key, {
        value,
        expiresAt: ttlMs ? Date.now() + ttlMs : null
      });

      return value;
    },
    clear() {
      store.clear();
    }
  };
}

export function scheduleIdleTask(callback, delay = 0) {
  if (typeof window === "undefined") {
    return;
  }

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(() => callback(), { timeout: 1200 });
    return;
  }

  window.setTimeout(() => callback(), delay || 150);
}
