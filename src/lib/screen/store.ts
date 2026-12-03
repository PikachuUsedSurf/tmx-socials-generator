// The show is saved in this browser. Every open window (the editor and the display window) reads the
// same copy, and a change in one reaches the others through the browser's storage event.
import { useSyncExternalStore } from "react";
import { EMPTY_SHOW, type Show } from "./show";

const KEY = "tmx.screenShow";

let current: Show | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function read(): Show {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...EMPTY_SHOW, ...(JSON.parse(raw) as Partial<Show>) } : EMPTY_SHOW;
  } catch {
    return EMPTY_SHOW;
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== null && e.key !== KEY) return;
    current = read();
    notify();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getShow = (): Show => (current ??= read());

export function updateShow(change: (show: Show) => Show) {
  current = change(getShow());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  notify();
}

/** The saved show, or null until the browser has been read */
export const useShow = () => useSyncExternalStore<Show | null>(subscribe, getShow, () => null);

/** True when the last change could not be saved, so it would be lost on reload */
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => saveFailed, () => false);
