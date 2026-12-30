import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { type Location, navigate, toHref } from "@/lib/location";
import { useSearchText } from "@/lib/search-text";
import { Icon } from "./icons";

/** A real link, so it can be opened in a new tab, that changes view without a page load. */
export function ViewLink({ to, onClick, ...props }: ComponentProps<"a"> & { to: Location }) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  }
  return <a href={toHref(to)} onClick={handleClick} {...props} />;
}

const BUTTON_STYLES = {
  primary: "bg-accent text-white hover:bg-accent-dark",
  danger: "bg-danger text-white hover:bg-danger-dark",
  secondary: "bg-button text-button-ink hover:bg-surface hover:text-ink hover:ring-1 hover:ring-line-strong",
};

export function buttonClass(style: keyof typeof BUTTON_STYLES) {
  return `rounded-lg px-4 py-3 text-sm leading-[17px] font-medium ${BUTTON_STYLES[style]}`;
}

export function Button({
  look = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { look?: keyof typeof BUTTON_STYLES }) {
  return <button type="button" className={`${buttonClass(look)} ${className}`} {...props} />;
}

export function BackLink({ to, children }: { to: Location; children: ReactNode }) {
  return (
    <ViewLink to={to} className="inline-flex items-center gap-1 rounded text-sm leading-[1.3] text-button-ink hover:text-ink">
      <Icon name="arrow-left" className="size-[18px]" />
      {children}
    </ViewLink>
  );
}

export function SearchField({ value, onChange, id }: { value: string; onChange: (value: string) => void; id: string }) {
  const field = useSearchText(value, onChange);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-muted shadow-xs focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus hover:bg-canvas">
      <Icon name="search" />
      <label htmlFor={id} className="sr-only">Search notes</label>
      <input
        id={id}
        type="search"
        {...field}
        placeholder="Search by title, content, or tags…"
        className="min-w-0 flex-1 bg-transparent py-3 text-sm leading-[1.3] text-ink outline-none placeholder:text-muted"
      />
    </div>
  );
}
