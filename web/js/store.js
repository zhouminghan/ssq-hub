// ── 响应式 Store（按 key 命名空间的 pub/sub） ──
const state = Object.create(null);
const subs = new Map(); // key → Set<fn>

export const store = {
  get(key) {
    return state[key];
  },

  set(key, value) {
    const prev = state[key];
    if (prev === value) return;
    state[key] = value;

    // 通知按 key 订阅的监听者
    const bucket = subs.get(key);
    if (bucket) bucket.forEach((fn) => fn(value, prev));
  },

  subscribe(key, fn) {
    if (!subs.has(key)) subs.set(key, new Set());
    subs.get(key).add(fn);
    return () => subs.get(key).delete(fn);
  },
};
