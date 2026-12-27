import seed from "./seed.json";

export type Note = {
  id: string;
  title: string;
  tags: string[];
  content: string;
  lastEdited: string;
  isArchived: boolean;
};

/** What the form holds while a note is being edited. Tags are still plain text here. */
export type Draft = { title: string; tags: string; content: string };

export const seedNotes: Note[] = seed;

export const emptyDraft: Draft = { title: "", tags: "", content: "" };

export const toDraft = (note: Note): Draft => ({
  title: note.title,
  tags: note.tags.join(", "),
  content: note.content,
});

export const isSameDraft = (a: Draft, b: Draft) =>
  a.title === b.title && a.tags === b.tags && a.content === b.content;

/** "Work, work, , Planning" becomes ["Work", "Planning"] */
export function parseTags(text: string): string[] {
  const tags = new Map<string, string>();
  for (const part of text.split(",")) {
    const tag = part.trim();
    if (tag && !tags.has(tag.toLowerCase())) tags.set(tag.toLowerCase(), tag);
  }
  return [...tags.values()];
}

export const listTags = (notes: Note[]) =>
  [...new Set(notes.flatMap((note) => note.tags))].sort((a, b) => a.localeCompare(b));

export const newestFirst = (notes: Note[]) =>
  [...notes].sort((a, b) => Date.parse(b.lastEdited) - Date.parse(a.lastEdited));

export function searchNotes(notes: Note[], query: string) {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  return notes.filter((note) =>
    [note.title, note.content, ...note.tags].some((value) => value.toLowerCase().includes(text)),
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso: string) {
  const date = new Date(iso);
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}
