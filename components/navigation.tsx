import type { Location, View } from "@/lib/location";
import { Icon, type IconName, Logo } from "./icons";
import { ViewLink } from "./ui";

function SidebarLink({ to, icon, isActive, children }: { to: Location; icon: IconName; isActive: boolean; children: string }) {
  return (
    <ViewLink
      to={to}
      aria-current={isActive ? "page" : undefined}
      className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm leading-5 font-medium hover:text-ink ${
        isActive ? "bg-canvas text-ink" : "text-ink-soft"
      }`}
    >
      <Icon name={icon} className={`size-5 ${isActive ? "text-accent" : ""}`} />
      <span className="flex-1 truncate">{children}</span>
      {isActive && <Icon name="chevron-right" className="size-5" />}
    </ViewLink>
  );
}

export function TagLinks({ tags, current }: { tags: string[]; current?: string }) {
  if (tags.length === 0) {
    return <p className="px-2 text-sm text-muted">Tags you add to notes appear here.</p>;
  }
  return (
    <ul className="flex flex-col gap-1">
      {tags.map((tag) => (
        <li key={tag} className="max-xl:border-b max-xl:border-line max-xl:pb-1 max-xl:last:border-0">
          <SidebarLink to={{ view: "tags", tag }} icon="tag" isActive={tag === current}>
            {tag}
          </SidebarLink>
        </li>
      ))}
    </ul>
  );
}

/** Desktop only */
export function Sidebar({ location, tags }: { location: Location; tags: string[] }) {
  return (
    <nav aria-label="Main" className="hidden w-68 shrink-0 overflow-y-auto border-r border-line px-4 py-3 xl:block">
      <div className="mb-4 py-3 text-ink">
        <Logo />
      </div>
      <div className="flex flex-col gap-1 border-b border-line pb-2">
        <SidebarLink to={{ view: "all" }} icon="home" isActive={location.view === "all"}>
          All Notes
        </SidebarLink>
        <SidebarLink to={{ view: "archived" }} icon="archive" isActive={location.view === "archived"}>
          Archived Notes
        </SidebarLink>
      </div>
      <h2 className="px-2 py-2 text-sm leading-5 font-medium text-muted">Tags</h2>
      <TagLinks tags={tags} current={location.view === "tags" ? location.tag : undefined} />
    </nav>
  );
}

const MENU: { view: View; icon: IconName; label: string }[] = [
  { view: "all", icon: "home", label: "Home" },
  { view: "search", icon: "search", label: "Search" },
  { view: "archived", icon: "archive", label: "Archived" },
  { view: "tags", icon: "tag", label: "Tags" },
  { view: "settings", icon: "settings", label: "Settings" },
];

/** Phones and tablets */
export function MenuBar({ view }: { view: View }) {
  return (
    <nav
      aria-label="Main"
      className="flex shrink-0 border-t border-line bg-surface px-4 py-3 shadow-[0_-4px_6px_var(--menu-shadow)] md:gap-4 md:px-8 xl:hidden"
    >
      {MENU.map((item) => (
        <div key={item.view} className="flex flex-1 justify-center md:border-l md:border-line md:first:border-0">
          <ViewLink
            to={{ view: item.view }}
            aria-current={item.view === view ? "page" : undefined}
            className={`flex w-full flex-col items-center gap-1 rounded py-1 text-xs leading-[1.2] md:w-20 ${
              item.view === view ? "bg-accent-soft text-accent" : "text-button-ink hover:text-ink"
            }`}
          >
            <Icon name={item.icon} className="size-6" />
            <span className="max-md:sr-only">{item.label}</span>
          </ViewLink>
        </div>
      ))}
    </nav>
  );
}
