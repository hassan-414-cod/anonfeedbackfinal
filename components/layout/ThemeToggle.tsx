"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

/** An icon in the navbar; with `showLabel` a row in the phone menu. */
export default function ThemeToggle({ showLabel, className }: { showLabel?: boolean; className?: string }) {
  const { theme, setTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${next} theme`;
  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className={cn(!showLabel && "p-2 rounded-lg text-fog hover:text-paper hover:bg-panel-2", className)}
    >
      <Icon className={showLabel ? "h-4 w-4" : "h-5 w-5"} aria-hidden /> {showLabel && (next === "light" ? "Light theme" : "Dark theme")}
    </button>
  );
}
