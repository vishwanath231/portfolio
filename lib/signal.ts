/**
 * Shared state for the signal field. Components write to it, the canvas in
 * components/SignalField.tsx reads it. Kept outside React because it changes
 * every frame while scrolling.
 */
type Listener = () => void;
const listeners = new Set<Listener>();

export const signal = {
  /** 0 = parallel grid lines, 1 = every line meets at the focus point. */
  gather: 0,
  /** Focus point in viewport pixels. */
  focus: { x: 0, y: 0 },
  /** Pending disturbance, consumed by the field. */
  impulse: 0,
};

export const wakeSignal = () => listeners.forEach((listener) => listener());

export function disturb(amount: number) {
  signal.impulse += amount;
  wakeSignal();
}

export function onSignal(listener: Listener) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
