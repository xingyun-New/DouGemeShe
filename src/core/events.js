const listeners = new Map();

export function on(eventName, handler) {
  if (!listeners.has(eventName)) {
    listeners.set(eventName, new Set());
  }
  listeners.get(eventName).add(handler);
  return () => off(eventName, handler);
}

export function off(eventName, handler) {
  listeners.get(eventName)?.delete(handler);
}

export function emit(eventName, payload = {}) {
  const handlers = listeners.get(eventName);
  if (!handlers) {
    return;
  }
  handlers.forEach((handler) => {
    try {
      handler(payload);
    } catch {
      // 防止单个监听器异常影响主流程
    }
  });
}
