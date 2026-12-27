/** Runs in <head> before the page is drawn, so the wrong theme never flashes up. */
export const applyPreferencesScript = `try {
  const saved = JSON.parse(localStorage.getItem("preferences"));
  document.documentElement.dataset.theme = saved.theme;
  document.documentElement.dataset.font = saved.font;
} catch {}`;
