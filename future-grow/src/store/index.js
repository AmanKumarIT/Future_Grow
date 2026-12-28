import { useSyncExternalStore } from 'react';
import { createSeed } from './seed';

const KEY = 'fg_demo_state_v1';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.products) return saved;
  } catch { /* storage blocked or empty */ }
  return createSeed();
}

let state = load();
const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

function commit(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep in memory */ }
  listeners.forEach((fn) => fn());
}

export const useStore = () => useSyncExternalStore(subscribe, () => state);
/** Run a rule from ./actions. Throws (and changes nothing) when the rule refuses. */
export const dispatch = (action, ...args) => { commit(action(state, ...args)); return state; };
export const resetDemo = () => commit(createSeed());
