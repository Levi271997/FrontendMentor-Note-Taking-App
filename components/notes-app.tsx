"use client";

import { useEffect, useRef, useState } from "react";
import { type Location, navigate, useLocation } from "@/lib/location";
import {
  type Draft,
  type Note,
  emptyDraft,
  isSameDraft,
  listTags,
  newestFirst,
  parseTags,
  searchNotes,
  toDraft,
} from "@/lib/notes";
import { notesStore, preferencesStore } from "@/lib/storage";
import { Icon, Logo } from "./icons";
import { MenuBar, Sidebar, TagLinks } from "./navigation";
import { NoteEditor } from "./note-editor";
import { NoteList } from "./note-list";
import { ConfirmDialog, type DialogKind, Toast, type ToastMessage } from "./overlays";
import { Settings } from "./settings";
import { BackLink, SearchField, ViewLink, buttonClass } from "./ui";

const NEW = "new";
const TOAST_TIME = 6000;
const NOT_STORED = "Your browser could not save this. The change will be lost when you close the page.";

/** The notes, title and messages for the current view */
function describeView({ view, tag, query }: Location, notes: Note[]) {
  if (view === "archived") {
    return {
      title: "Archived Notes",
      notes: notes.filter((note) => note.isArchived),
      intro: "All your archived notes are stored here. You can restore or delete them anytime.",
      empty: "No notes have been archived yet. Move notes here for safekeeping, or create a new note.",
    };
  }
  if (view === "tags" && tag) {
    return {
      prefix: "Notes Tagged:",
      title: tag,
      notes: notes.filter((note) => note.tags.includes(tag)),
      intro: `All notes with the “${tag}” tag are shown here.`,
      empty: "No notes found with this tag. Try another tag or create a new note.",
    };
  }
  if (view === "search") {
    return {
      prefix: query ? "Showing results for:" : undefined,
      title: query ?? "Search",
      notes: searchNotes(notes, query ?? ""),
      intro: query && `All notes matching “${query}” are displayed below.`,
      empty: query
        ? "No notes match your search. Try a different keyword or create a new note."
        : "Type a word to search your titles, tags and notes, including archived ones.",
    };
  }
  return {
    title: view === "settings" ? "Settings" : "All Notes",
    notes: notes.filter((note) => !note.isArchived),
    empty: "You don’t have any notes yet. Start a new note to capture your thoughts and ideas.",
  };
}

export function NotesApp() {
  const location = useLocation();
  const allNotes = newestFirst(notesStore.use());
  const preferences = preferencesStore.use();

  // Unsaved text for each note, so opening another note never throws work away
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [dialog, setDialog] = useState<DialogKind>();
  const [toast, setToast] = useState<ToastMessage>();
  const mainRef = useRef<HTMLElement>(null);
  const isFirstView = useRef(true);

  const page = describeView(location, allNotes);
  const listLocation: Location = { ...location, note: undefined };
  const isSettings = location.view === "settings";
  const isCreating = location.note === NEW && !isSettings;
  const openNote = allNotes.find((note) => note.id === location.note);

  // Desktop always shows a note next to the list. Phones only show one that was opened.
  const note = isCreating ? undefined : (openNote ?? page.notes[0]);
  const editorIsOpen = isCreating || openNote !== undefined;
  const draftKey = isCreating ? NEW : (note?.id ?? "");
  const savedDraft = note ? toDraft(note) : emptyDraft;
  const showsTagList = location.view === "tags" && !location.tag;

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.dataset.font = preferences.font;
  }, [preferences]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), TOAST_TIME);
    return () => clearTimeout(timer);
  }, [toast]);

  const notesAreStored = notesStore.useIsStored();
  const wouldLoseWork = Object.keys(drafts).length > 0 || !notesAreStored;
  useEffect(() => {
    if (!wouldLoseWork) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [wouldLoseWork]);

  // If the focused element has gone, put keyboard users at the start of the new content
  useEffect(() => {
    if (isFirstView.current) {
      isFirstView.current = false;
      return;
    }
    const focused = document.activeElement;
    const isGone = !focused || focused === document.body || focused.getClientRects().length === 0;
    if (isGone) mainRef.current?.focus({ preventScroll: true });
  }, [location.view, location.tag, location.note, location.panel, draftKey]);

  /** Says what was done, or that the browser could not store it */
  function report(isStored: boolean, text: string, link?: ToastMessage["link"]) {
    setToast(isStored ? { text, link } : { text: NOT_STORED, isError: true });
  }

  function dropDraft(key: string) {
    setDrafts((current) => {
      const rest = { ...current };
      delete rest[key];
      return rest;
    });
  }

  function changeDraft(draft: Draft) {
    if (isSameDraft(draft, savedDraft)) dropDraft(draftKey);
    else setDrafts((current) => ({ ...current, [draftKey]: draft }));
  }

  function updateNote(id: string, changes: Partial<Note>) {
    return notesStore.set(notesStore.get().map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  function save() {
    const draft = drafts[draftKey] ?? savedDraft;
    const values = {
      title: draft.title.trim(),
      tags: parseTags(draft.tags),
      content: draft.content,
      lastEdited: new Date().toISOString(),
    };
    let isStored: boolean;
    if (note) {
      isStored = updateNote(note.id, values);
    } else {
      const created: Note = { id: crypto.randomUUID(), isArchived: false, ...values };
      isStored = notesStore.set([created, ...notesStore.get()]);
      navigate({ view: "all", note: created.id }, { replace: true });
    }
    dropDraft(draftKey);
    report(isStored, "Note saved successfully!");
  }

  function cancel() {
    dropDraft(draftKey);
    if (isCreating) navigate(listLocation);
  }

  function confirmDialog() {
    setDialog(undefined);
    if (!note) return;
    if (dialog === "delete") {
      const isStored = notesStore.set(notesStore.get().filter((item) => item.id !== note.id));
      dropDraft(note.id);
      report(isStored, "Note permanently deleted.");
    } else {
      const isStored = updateNote(note.id, { isArchived: true });
      report(isStored, "Note archived.", { label: "Archived Notes", to: { view: "archived" } });
    }
    navigate(listLocation, { replace: true });
  }

  function restore() {
    if (!note) return;
    const isStored = updateNote(note.id, { isArchived: false });
    report(isStored, "Note restored to active notes.", { label: "All Notes", to: { view: "all" } });
    navigate(listLocation, { replace: true });
  }

  function search(query: string) {
    // One history entry per search, not one per letter. The address bar is ahead of `location`.
    const isSearching = new URLSearchParams(window.location.search).get("view") === "search";
    navigate({ view: "search", query }, { replace: isSearching });
  }

  const heading = (
    <>
      {page.prefix && <span className="text-button-ink">{page.prefix} </span>}
      {page.title}
    </>
  );
  const headingClass = "text-2xl leading-[1.2] font-bold tracking-[-0.5px] text-ink";
  const createLocation: Location = { view: "all", note: NEW };

  return (
    <div className="flex h-dvh flex-col bg-canvas xl:flex-row xl:bg-surface">
      <header className="flex shrink-0 px-4 py-3.25 text-ink md:px-8 md:py-5.75 xl:hidden">
        <Logo />
      </header>
      <Sidebar location={location} tags={listTags(allNotes)} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="hidden h-20.25 shrink-0 items-center gap-4 border-b border-line px-8 xl:flex">
          <h1 className={`${headingClass} min-w-0 flex-1 truncate`}>{heading}</h1>
          <div className="w-75">
            <SearchField id="search-desktop" value={location.view === "search" ? (location.query ?? "") : ""} onChange={search} />
          </div>
          <ViewLink
            to={{ view: "settings" }}
            aria-label="Settings"
            aria-current={isSettings ? "page" : undefined}
            className={`rounded-lg p-2.25 hover:bg-canvas ${isSettings ? "bg-canvas text-ink" : "text-button-ink"}`}
          >
            <Icon name="settings" className="size-6" />
          </ViewLink>
        </div>

        <main
          ref={mainRef}
          tabIndex={-1}
          className="flex min-h-0 flex-1 overflow-hidden rounded-t-lg bg-surface outline-none md:rounded-t-2xl xl:rounded-none"
        >
          {isSettings ? (
            <Settings panel={location.panel} onSaved={(isStored) => report(isStored, "Settings updated successfully!")} />
          ) : (
            <>
              <section
                aria-label="Notes"
                className={`relative min-w-0 flex-1 flex-col xl:flex xl:w-72.5 xl:flex-none xl:border-r xl:border-line ${editorIsOpen ? "hidden" : "flex"}`}
              >
                <div className="flex-1 overflow-y-auto px-4 pt-5 pb-20 md:px-8 md:pt-6 md:pb-28 xl:py-5 xl:pr-4">
                  <ViewLink to={createLocation} className={`${buttonClass("primary")} mb-4 hidden text-center xl:block`}>
                    + Create New Note
                  </ViewLink>
                  <div className="mb-4 xl:hidden">
                    {location.view === "tags" && location.tag && (
                      <div className="mb-4 flex">
                        <BackLink to={{ view: "tags" }}>Go Back</BackLink>
                      </div>
                    )}
                    <h1 className={`${headingClass} wrap-anywhere`}>
                      {location.view === "search" ? "Search" : showsTagList ? "Tags" : heading}
                    </h1>
                    {location.view === "search" && (
                      <div className="mt-4">
                        <SearchField id="search-mobile" value={location.query ?? ""} onChange={search} />
                      </div>
                    )}
                  </div>
                  {showsTagList && (
                    <div className="xl:hidden">
                      <TagLinks tags={listTags(allNotes)} />
                    </div>
                  )}
                  <div className={showsTagList ? "hidden xl:block" : ""}>
                    <NoteList
                      notes={page.notes}
                      location={listLocation}
                      selectedId={note?.id}
                      newTitle={isCreating ? (drafts[NEW]?.title ?? "") : undefined}
                      intro={page.notes.length > 0 ? page.intro : undefined}
                      emptyMessage={page.empty}
                    />
                  </div>
                </div>
                <ViewLink
                  to={createLocation}
                  aria-label="Create new note"
                  className="absolute right-4 bottom-4 grid size-12 place-items-center rounded-full bg-accent text-white shadow-[0_7px_11px_var(--fab-shadow)] hover:bg-accent-dark md:right-8 md:bottom-8 md:size-16 xl:hidden"
                >
                  <Icon name="plus" className="size-8" />
                </ViewLink>
              </section>

              <div className={`min-w-0 flex-1 xl:flex ${editorIsOpen ? "flex" : "hidden"}`}>
                {(note || isCreating) && (
                  <NoteEditor
                    key={draftKey}
                    note={note}
                    draft={drafts[draftKey] ?? savedDraft}
                    backTo={listLocation}
                    onChange={changeDraft}
                    onSave={save}
                    onCancel={cancel}
                    onArchive={() => setDialog("archive")}
                    onDelete={() => setDialog("delete")}
                    onRestore={restore}
                  />
                )}
              </div>
            </>
          )}
        </main>
        <MenuBar view={location.view} />
      </div>

      {dialog && <ConfirmDialog kind={dialog} onConfirm={confirmDialog} onClose={() => setDialog(undefined)} />}
      <Toast toast={toast} onClose={() => setToast(undefined)} />
    </div>
  );
}
