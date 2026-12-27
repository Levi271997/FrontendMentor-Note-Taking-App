import { useSearchParams } from "next/navigation";

const VIEWS = ["all", "archived", "tags", "search", "settings"] as const;
const PANELS = ["color", "font"] as const;

export type View = (typeof VIEWS)[number];
export type Panel = (typeof PANELS)[number];

/** Where the user is in the app. It is all in the URL, so Back, refresh and bookmarks work. */
export type Location = {
  view: View;
  tag?: string;
  query?: string;
  /** A note's id, or "new" */
  note?: string;
  panel?: Panel;
};

export function useLocation(): Location {
  const params = useSearchParams();
  const get = (name: string) => params.get(name) || undefined;
  return {
    view: VIEWS.find((view) => view === get("view")) ?? "all",
    tag: get("tag"),
    query: get("query"),
    note: get("note"),
    panel: PANELS.find((panel) => panel === get("panel")),
  };
}

export function toHref(location: Location) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(location)) {
    if (value) params.set(name, value);
  }
  return `?${params}`;
}

/** Next.js keeps useSearchParams in step with the browser's own history methods. */
export function navigate(location: Location, { replace = false } = {}) {
  if (replace) window.history.replaceState(null, "", toHref(location));
  else window.history.pushState(null, "", toHref(location));
}
