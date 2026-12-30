import { type FormEvent, useState } from "react";
import type { Panel } from "@/lib/location";
import { type Preferences, preferencesStore } from "@/lib/storage";
import { Icon, type IconName } from "./icons";
import { BackLink, Button, ViewLink } from "./ui";

type Option = { value: string; icon: IconName; label: string; text: string };

const PANELS: Record<
  Panel,
  { title: string; text: string; icon: IconName; preference: keyof Preferences; options: Option[] }
> = {
  color: {
    title: "Color Theme",
    text: "Choose your color theme:",
    icon: "sun",
    preference: "theme",
    options: [
      { value: "light", icon: "sun", label: "Light Mode", text: "Pick a clean and classic light theme" },
      { value: "dark", icon: "moon", label: "Dark Mode", text: "Select a sleek and modern dark theme" },
      { value: "system", icon: "system-theme", label: "System", text: "Adapts to your device’s theme" },
    ],
  },
  font: {
    title: "Font Theme",
    text: "Choose your font theme:",
    icon: "font",
    preference: "font",
    options: [
      { value: "sans", icon: "font-sans-serif", label: "Sans-serif", text: "Clean and modern, easy to read." },
      { value: "serif", icon: "font-serif", label: "Serif", text: "Classic and elegant for a timeless feel." },
      { value: "mono", icon: "font-monospace", label: "Monospace", text: "Code-like, great for a technical vibe." },
    ],
  },
};

function SettingsForm({ panel, onSaved }: { panel: Panel; onSaved: (isStored: boolean) => void }) {
  const { title, text, preference, options } = PANELS[panel];
  const preferences = preferencesStore.use();
  const [choice, setChoice] = useState<string>(preferences[preference]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSaved(preferencesStore.set({ ...preferences, [preference]: choice }));
  }

  return (
    <form onSubmit={handleSubmit} className="xl:max-w-132">
      <fieldset>
        <legend className="text-2xl leading-[1.2] font-bold tracking-[-0.5px] text-ink xl:text-base xl:font-semibold xl:tracking-[-0.3px]">
          {title}
        </legend>
        <p className="mt-2 mb-5 text-sm leading-[1.3] text-ink-soft xl:mt-1 xl:mb-6">{text}</p>
        <div className="flex flex-col gap-4">
          {options.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-4 rounded-xl border border-line p-4 hover:bg-canvas has-checked:bg-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line-icon bg-surface text-ink">
                <Icon name={option.icon} className="size-6" />
              </span>
              <span className="flex-1">
                <span className="block text-sm leading-[1.2] font-medium text-ink">{option.label}</span>
                <span className="mt-1.5 block text-xs leading-[1.2] text-ink-soft">{option.text}</span>
              </span>
              <input
                type="radio"
                name={preference}
                value={option.value}
                checked={choice === option.value}
                onChange={() => setChoice(option.value)}
                className="size-4 shrink-0 appearance-none rounded-full border-2 border-radio outline-none checked:border-4 checked:border-accent checked:bg-surface"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 flex justify-end xl:mt-6">
        <Button type="submit">Apply Changes</Button>
      </div>
    </form>
  );
}

export function Settings({ panel, onSaved }: { panel?: Panel; onSaved: (isStored: boolean) => void }) {
  // Phones show the menu first. Desktop has room for both, so it opens the first panel.
  const shown = panel ?? "color";

  return (
    <>
      <div
        className={`w-full overflow-y-auto px-4 py-5 md:px-8 md:py-6 xl:block xl:w-72.5 xl:shrink-0 xl:border-r xl:border-line xl:py-5 xl:pr-4 ${panel ? "hidden" : ""}`}
      >
        <h1 className="mb-4 text-2xl leading-[1.2] font-bold tracking-[-0.5px] text-ink xl:hidden">Settings</h1>
        <nav aria-label="Settings" className="flex flex-col gap-2">
          {(Object.keys(PANELS) as Panel[]).map((key) => (
            <ViewLink
              key={key}
              to={{ view: "settings", panel: key }}
              aria-current={panel === key ? "page" : undefined}
              className={`group flex items-center gap-2 rounded-md p-2 text-sm leading-5 font-medium text-ink-soft hover:text-ink ${
                shown === key ? "xl:bg-canvas xl:text-ink" : ""
              }`}
            >
              <Icon name={PANELS[key].icon} className={`size-5 ${shown === key ? "xl:text-accent" : ""}`} />
              <span className="flex-1">{PANELS[key].title}</span>
              <Icon name="chevron-right" className={`size-5 ${shown === key ? "" : "xl:hidden"}`} />
            </ViewLink>
          ))}
        </nav>
      </div>
      <div className={`min-w-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 xl:block xl:py-8 ${panel ? "" : "hidden"}`}>
        <div className="mb-3 xl:hidden">
          <BackLink to={{ view: "settings" }}>Settings</BackLink>
        </div>
        <SettingsForm key={shown} panel={shown} onSaved={onSaved} />
      </div>
    </>
  );
}
