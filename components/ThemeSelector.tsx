"use client";

import { useEffect, useState } from "react";
import { Palette } from "lucide-react";

export const DAISY_THEMES = [
  "synthwave",
  "dark",
  "light",
  "cupcake",
  "bumblebee",
  "emerald",
  "corporate",
  "retro",
  "cyberpunk",
  "valentine",
  "halloween",
  "garden",
  "forest",
  "aqua",
  "lofi",
  "pastel",
  "fantasy",
  "wireframe",
  "black",
  "luxury",
  "dracula",
  "cmyk",
  "autumn",
  "business",
  "acid",
  "lemonade",
  "night",
  "coffee",
  "winter",
  "dim",
  "nord",
  "sunset",
] as const;

const STORAGE_KEY = "concert-costs-theme";
const DEFAULT_THEME = "synthwave";

export function ThemeSelector({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) || DEFAULT_THEME;
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  function onChange(next: string) {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  return (
    <label className={`flex items-center gap-2 ${className}`}>
      <Palette className="h-4 w-4 opacity-70" aria-hidden />
      <span className="sr-only">Theme</span>
      <select
        className="select select-bordered select-sm w-full max-w-[10rem]"
        value={theme}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Choose theme"
      >
        {DAISY_THEMES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
