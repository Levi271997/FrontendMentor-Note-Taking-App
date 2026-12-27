import { useSyncExternalStore } from "react";
import { type Note, seedNotes } from "./notes";

export type Preferences = {
  theme: "light" | "dark" | "system";
  font: "sans" | "serif" | "mono";
};

/**
 * A value that lives in localStorage and re-renders every component using it.
 * If storage is blocked or full, the value still works until the page is closed.
 */
function createStore<T>(key: string, fallback: T, isValid: (value: unknown) => boolean) {
  const listeners = new Set<() => void>();
  let value: T | undefined;

  function read(): T {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      return isValid(saved) ? (saved as T) : fallback;
    } catch {
      return fallback;
    }
  }

  const get = () => (value ??= read());
  const notify = () => listeners.forEach((listener) => listener());

  function set(next: T) {
    value = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep going with the value in memory
    }
    notify();
  }

  function subscribe(listener: () => void) {
    // Another tab changed the value
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key && event.key !== null) return;
      value = read();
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

  return { get, set, use };
}

const isNote = (value: unknown) => {
  const note = value as Note | null;
  return (
    typeof note?.id === "string" &&
    typeof note.title === "string" &&
    typeof note.content === "string" &&
    typeof note.lastEdited === "string" &&
    Array.isArray(note.tags)
  );
};

export const notesStore = createStore<Note[]>(
  "notes",
  seedNotes,
  (value) => Array.isArray(value) && value.every(isNote),
);

export const preferencesStore = createStore<Preferences>(
  "preferences",
  { theme: "system", font: "sans" },
  (value) => {
    const saved = value as Preferences | null;
    return (
      ["light", "dark", "system"].includes(saved?.theme ?? "") &&
      ["sans", "serif", "mono"].includes(saved?.font ?? "")
    );
  },
);
