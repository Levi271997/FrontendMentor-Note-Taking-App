import { useEffect, useState } from "react";

/**
 * Text for a search field whose value lives in the URL. Next.js updates useSearchParams a moment
 * after each key, so while someone types, the field keeps its own text. Otherwise keys get lost.
 */
export function useSearchText(value: string, onChange: (value: string) => void) {
  const [typed, setTyped] = useState<string>();

  // Back and Forward change the URL while the field may still have focus
  useEffect(() => {
    const showUrlValue = () => setTyped(undefined);
    window.addEventListener("popstate", showUrlValue);
    return () => window.removeEventListener("popstate", showUrlValue);
  }, []);

  return {
    value: typed ?? value,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setTyped(event.target.value);
      onChange(event.target.value);
    },
    onBlur: () => setTyped(undefined),
  };
}
