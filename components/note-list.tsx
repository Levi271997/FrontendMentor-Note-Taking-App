import type { ReactNode } from "react";
import type { Location } from "@/lib/location";
import { type Note, formatDate } from "@/lib/notes";
import { ViewLink } from "./ui";

type Props = {
  notes: Note[];
  location: Location;
  selectedId?: string;
  /** Title of the note being created, if there is one */
  newTitle?: string;
  intro?: string;
  emptyMessage: ReactNode;
};

const ITEM = "block rounded-md p-2 hover:bg-canvas";

export function NoteList({ notes, location, selectedId, newTitle, intro, emptyMessage }: Props) {
  const isCreating = newTitle !== undefined;

  return (
    <div>
      {intro && <p className="mb-4 text-sm leading-[1.3] text-ink-soft">{intro}</p>}
      {notes.length === 0 && !isCreating && (
        <p className="rounded-lg border border-line bg-canvas p-2 text-sm leading-[1.3] text-ink">{emptyMessage}</p>
      )}
      <ul>
        {isCreating && (
          <li className="mb-1">
            <p className="rounded-md bg-canvas p-2 leading-[1.2] font-semibold wrap-anywhere text-ink">
              {newTitle.trim() || "Untitled Note"}
            </p>
          </li>
        )}
        {notes.map((note) => {
          const isSelected = note.id === selectedId;
          return (
            <li
              key={note.id}
              className={`mb-1 border-b pb-1 last:border-0 ${isSelected ? "border-line xl:border-transparent" : "border-line"}`}
            >
              <ViewLink
                to={{ ...location, note: note.id }}
                aria-current={isSelected ? "true" : undefined}
                className={`${ITEM} ${isSelected ? "xl:bg-canvas" : ""}`}
              >
                <h2 className="leading-[1.2] font-semibold wrap-anywhere text-ink">{note.title}</h2>
                {note.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1" aria-label="Tags">
                    {note.tags.map((tag) => (
                      <li key={tag} className="rounded bg-tag px-1.5 py-0.5 text-xs leading-[1.2] wrap-anywhere text-ink">
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-xs leading-[1.2] text-ink-soft">{formatDate(note.lastEdited)}</p>
              </ViewLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
