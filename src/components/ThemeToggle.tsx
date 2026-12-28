"use client";

import { Moon, Sun } from "lucide-react";

const THEME_KEY = "plinth.site.theme";

export function ThemeToggle({ label }: { label: string }) {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* Private browsing can disable storage. */
    }
    window.dispatchEvent(new CustomEvent("plinth:theme", { detail: next }));
  }

  return (
    <button
      type="button"
      className="nav-icon theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <Moon size={16} className="theme-moon" aria-hidden="true" />
      <Sun size={16} className="theme-sun" aria-hidden="true" />
    </button>
  );
}
