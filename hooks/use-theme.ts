import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";
const CHANGED = "af-theme";

/** The theme lives on <html data-theme>; the script in app/layout.tsx applies the saved one first. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    read();
    window.addEventListener(CHANGED, read);
    return () => window.removeEventListener(CHANGED, read);
  }, []);

  const change = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("af_theme", next);
    } catch {
      /* storage unavailable: lasts until the page is closed */
    }
    window.dispatchEvent(new Event(CHANGED));
  }, []);

  return { theme, setTheme: change };
}
