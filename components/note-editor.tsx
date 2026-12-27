import { type FormEvent, type ReactNode, useRef, useState } from "react";
import type { Location } from "@/lib/location";
import { type Draft, type Note, formatDate } from "@/lib/notes";
import { Icon, type IconName } from "./icons";
import { BackLink, Button } from "./ui";

type Props = {
  /** Undefined while creating a new note */
  note?: Note;
  draft: Draft;
  backTo: Location;
  onChange: (draft: Draft) => void;
  onSave: () => void;
  onCancel: () => void;
  onArchive: () => void;
  onRestore: () => void;
  onDelete: () => void;
};

function Property({ icon, label, children }: { icon: IconName; label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 py-1 text-sm leading-[1.3]">
      <span className="flex w-28.75 shrink-0 items-center gap-1.5 text-ink-soft">
        <Icon name={icon} className="size-4" />
        {label}
      </span>
      <div className="min-w-0 flex-1 text-ink-soft">{children}</div>
    </div>
  );
}

export function NoteEditor({ note, draft, backTo, onChange, onSave, onCancel, onArchive, onRestore, onDelete }: Props) {
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const [triedToSave, setTriedToSave] = useState(false);
  const titleIsMissing = triedToSave && !draft.title.trim();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTriedToSave(true);
    if (draft.title.trim()) onSave();
    else titleRef.current?.focus();
  }

  const actions: { label: string; icon: IconName; onClick: () => void }[] = [
    note?.isArchived
      ? { label: "Restore Note", icon: "restore", onClick: onRestore }
      : { label: "Archive Note", icon: "archive", onClick: onArchive },
    { label: "Delete Note", icon: "delete", onClick: onDelete },
  ];

  return (
    <div className="flex min-w-0 flex-1">
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-label={note ? "Edit note" : "New note"}
        className="flex min-w-0 flex-1 flex-col overflow-y-auto px-4 py-5 md:px-8 md:py-6 xl:border-r xl:border-line xl:px-6 xl:py-5"
      >
        <div className="mb-3 flex items-center justify-between border-b border-line pb-3 md:mb-4 md:pb-4 xl:hidden">
          <BackLink to={backTo}>Go Back</BackLink>
          <div className="flex items-center gap-4 text-sm leading-[1.3] text-button-ink">
            {note &&
              [...actions].reverse().map((action) => (
                <button key={action.label} type="button" aria-label={action.label} onClick={action.onClick} className="rounded hover:text-ink">
                  <Icon name={action.icon} className="size-[18px]" />
                </button>
              ))}
            <button type="button" onClick={onCancel} className="rounded hover:text-ink">Cancel</button>
            <button type="submit" className="rounded text-accent hover:underline">Save Note</button>
          </div>
        </div>

        <textarea
          ref={titleRef}
          rows={1}
          autoFocus={!note}
          value={draft.title}
          onChange={(event) => onChange({ ...draft, title: event.target.value.replace(/\n/g, " ") })}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          placeholder="Enter a title…"
          aria-label="Title"
          aria-required="true"
          aria-invalid={titleIsMissing}
          aria-describedby={titleIsMissing ? "title-error" : undefined}
          className="field-sizing-content shrink-0 resize-none rounded text-2xl leading-[1.2] font-bold tracking-[-0.5px] text-ink placeholder:text-ink"
        />
        {titleIsMissing && (
          <p id="title-error" className="mt-1.5 text-xs text-danger-ink">Please enter a title before saving.</p>
        )}

        <div className="mt-3 flex shrink-0 flex-col gap-1 border-b border-line pb-3 md:mt-4 md:gap-2 md:pb-4">
          <Property icon="tag" label={<label htmlFor="note-tags">Tags</label>}>
            <input
              id="note-tags"
              value={draft.tags}
              onChange={(event) => onChange({ ...draft, tags: event.target.value })}
              placeholder="Add tags separated by commas (e.g. Work, Planning)"
              className="w-full rounded bg-transparent text-ink placeholder:text-muted"
            />
          </Property>
          {note?.isArchived && (
            <Property icon="status" label="Status">
              <span className="text-ink">Archived</span>
            </Property>
          )}
          <Property icon="clock" label="Last edited">
            {note ? formatDate(note.lastEdited) : <span className="text-muted">Not yet saved</span>}
          </Property>
        </div>

        <textarea
          value={draft.content}
          onChange={(event) => onChange({ ...draft, content: event.target.value })}
          placeholder="Start typing your note here…"
          aria-label="Note"
          className="my-3 min-h-40 flex-1 resize-none rounded text-sm leading-[1.5] text-body placeholder:text-muted md:my-4"
        />

        <div className="hidden gap-4 border-t border-line pt-4 xl:flex">
          <Button type="submit">Save Note</Button>
          <Button look="secondary" onClick={onCancel}>Cancel</Button>
        </div>
      </form>

      <div className="hidden w-72.5 shrink-0 flex-col gap-3 py-5 pr-8 pl-4 xl:flex">
        {note &&
          actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className="flex items-center gap-2 rounded-lg border border-line-strong px-4 py-2.75 text-sm leading-5 font-medium text-ink hover:border-canvas hover:bg-canvas"
            >
              <Icon name={action.icon} />
              {action.label}
            </button>
          ))}
      </div>
    </div>
  );
}
