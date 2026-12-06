"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

const STORAGE_KEY = "fashionhub-theme";

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function useIsDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

export function ThemeToggle() {
  const dark = useIsDark();

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Bez úložiště se volba po obnovení stránky nezachová.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Přepnout na světlý režim" : "Přepnout na tmavý režim"}
      className="grid size-11 place-items-center rounded-full transition hover:bg-sand"
    >
      {dark ? <SunIcon width={21} height={21} /> : <MoonIcon width={21} height={21} />}
    </button>
  );
}
