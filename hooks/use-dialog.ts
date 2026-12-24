import { useEffect, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';

/** Open dialogs, the top one last. Only that one answers the keyboard. */
const open: symbol[] = [];

/** What every popup needs: Escape closes it, Tab stays inside, the page behind doesn't scroll. */
export function useDialog<E extends HTMLElement>(onClose: () => void) {
  const panel = useRef<E>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const id = Symbol();
    open.push(id);
    const before = document.activeElement as HTMLElement | null;
    if (!panel.current?.contains(document.activeElement)) {
      (panel.current?.querySelector<HTMLElement>("[data-autofocus]") || panel.current)?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (open[open.length - 1] !== id) return;
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab") return;
      const list = Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) || []);
      if (!list.length) return;
      const at = document.activeElement;
      const [from, to] = e.shiftKey ? [list[0], list[list.length - 1]] : [list[list.length - 1], list[0]];
      if (at === from || at === panel.current || !panel.current?.contains(at)) {
        e.preventDefault();
        (at === panel.current && !e.shiftKey ? list[0] : to).focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      open.splice(open.indexOf(id), 1);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  return panel;
}
