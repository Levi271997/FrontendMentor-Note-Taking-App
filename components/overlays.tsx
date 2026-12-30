import { useLayoutEffect, useRef } from "react";
import type { Location } from "@/lib/location";
import { Icon } from "./icons";
import { Button, ViewLink } from "./ui";

const DIALOGS = {
  archive: {
    title: "Archive Note",
    icon: "archive",
    look: "primary",
    text: "Are you sure you want to archive this note? You can find it in the Archived Notes section and restore it anytime.",
  },
  delete: {
    title: "Delete Note",
    icon: "delete",
    look: "danger",
    text: "Are you sure you want to permanently delete this note? This action cannot be undone.",
  },
} as const;

export type DialogKind = keyof typeof DIALOGS;

export function ConfirmDialog({ kind, onConfirm, onClose }: { kind: DialogKind; onConfirm: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { title, icon, look, text } = DIALOGS[kind];

  // showModal() keeps the keyboard inside the dialog and closes it on Escape. A layout effect
  // closes it while it is still on the page, so focus goes back to the button that opened it.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-text"
      className="m-auto w-[calc(100%-2rem)] max-w-110 rounded-xl border border-dialog-line bg-dialog text-ink backdrop:bg-[#0e121b]/50"
    >
      <div className="flex gap-4 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-dialog-icon">
          <Icon name={icon} className="size-6" />
        </span>
        <div>
          <h2 id="dialog-title" className="leading-[1.2] font-semibold tracking-[-0.3px]">{title}</h2>
          <p id="dialog-text" className="mt-1.5 text-sm leading-[1.3] text-ink-soft">{text}</p>
        </div>
      </div>
      <div className="flex justify-end gap-4 border-t border-dialog-line px-5 py-4">
        <button type="button" onClick={onClose} className="rounded-lg bg-dialog-button px-4 py-3 text-sm leading-[17px] font-medium text-dialog-button-ink hover:brightness-95">
          Cancel
        </button>
        <Button look={look} onClick={onConfirm}>{title}</Button>
      </div>
    </dialog>
  );
}

export type ToastMessage = { text: string; isError?: boolean; link?: { label: string; to: Location } };

export function Toast({ toast, onClose }: { toast?: ToastMessage; onClose: () => void }) {
  return (
    <div role="status" className="pointer-events-none fixed right-4 bottom-20 left-4 z-10 flex justify-end md:right-8 md:bottom-24 xl:bottom-8">
      {toast && (
        <div
          className="pointer-events-auto flex w-full max-w-97.5 items-center gap-2 rounded-lg border border-dialog-line bg-dialog p-2 text-xs leading-[1.2] text-ink shadow-[0_16px_32px_-12px_rgb(14_18_27/0.3)]"
        >
          <Icon
            name={toast.isError ? "cross" : "checkmark"}
            className={`size-4 shrink-0 ${toast.isError ? "text-danger-ink" : "text-success"}`}
          />
          <span className="flex-1">{toast.text}</span>
          {toast.link && (
            <ViewLink to={toast.link.to} className="rounded font-medium underline">{toast.link.label}</ViewLink>
          )}
          <button type="button" aria-label="Close message" onClick={onClose} className="rounded text-muted hover:text-ink">
            <Icon name="cross" className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
