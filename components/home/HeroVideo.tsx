"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// Video se vykreslí (a tedy stáhne) jen na počítači a bez omezení animací, na mobilu zůstane fotka.
export function HeroVideo({ poster }: { poster: string }) {
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );

  if (!enabled) return null;

  return (
    <video
      className="absolute inset-0 size-full object-cover object-[62%_center] xl:object-center"
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      aria-hidden="true"
    >
      <source src="/editorial/hero.webm" type="video/webm" />
      <source src="/editorial/hero.mp4" type="video/mp4" />
    </video>
  );
}
