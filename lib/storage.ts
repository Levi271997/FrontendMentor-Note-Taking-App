import { useSyncExternalStore } from "react";
import { type Note, seedNotes } from "./notes";

export type Preferences = {
  theme: "light" | "dark" | "system";
  font: "sans" | "serif" | "mono";
};

/**
 * A value that lives in localStorage and re-renders every component using it.
 * If storage is blocked or full, the value still works until the page is closed.
 * `parse` turns saved data into a value, or gives undefined to use the fallback.
 */
function createStore<T>(key: string, fallback: T, parse: (saved: unknown) => T | undefined) {
  const listeners = new Set<() => void>();
  let value: T | undefined;
  let isStored = true;

  function read(): T {
    try {
      return parse(JSON.parse(localStorage.getItem(key) ?? "null")) ?? fallback;
    } catch {
      return fallback;
    }
  }

  const get = () => (value ??= read());
  const notify = () => listeners.forEach((listener) => listener());

  /** Returns false if the browser could not store the value. It is then only kept in memory. */
  function set(next: T) {
    value = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
      isStored = true;
    } catch {
      isStored = false;
    }
    notify();
    return isStored;
  }

  function subscribe(listener: () => void) {
    // Another tab changed the value
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
      value = read();
      isStored = true;
      notify();
    };
    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  const use = () => useSyncExternalStore(subscribe, get, () => fallback);
  const useIsStored = () => useSyncExternalStore(subscribe, () => isStored, () => true);

  return { get, set, use, useIsStored };
}

const isNote = (value: unknown): value is Note => {
  const note = value as Note | null;
  return (
    typeof note?.id === "string" &&
    typeof note.title === "string" &&
    typeof note.content === "string" &&
    typeof note.lastEdited === "string" &&
    Array.isArray(note.tags) &&
    note.tags.every((tag) => typeof tag === "string")
  );
};

export const notesStore = createStore<Note[]>("notes", seedNotes, (saved) => {
  if (!Array.isArray(saved)) return undefined;
  // One damaged note is left out, so it never costs you the others
  const notes = saved.filter(isNote);
  const allDamaged = saved.length > 0 && notes.length === 0;
  return allDamaged ? undefined : notes;
});

export const preferencesStore = createStore<Preferences>(
  "preferences",
  { theme: "system", font: "sans" },
  (value) => {
    const saved = value as Preferences | null;
    const isValid =
      ["light", "dark", "system"].includes(saved?.theme ?? "") &&
      ["sans", "serif", "mono"].includes(saved?.font ?? "");
    return isValid && saved ? saved : undefined;
  },
);
