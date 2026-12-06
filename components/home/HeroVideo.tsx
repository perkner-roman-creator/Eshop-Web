"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

interface NetworkInformation {
  saveData?: boolean;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function canPlay() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return !window.matchMedia(REDUCED_MOTION).matches && !connection?.saveData;
}

// Video je ve výstupu ze serveru, aby se začalo stahovat hned. Bez omezení animací a bez úspory dat se přehraje na všech zařízeních,
// jinak se po hydrataci odebere a zůstane fotka. Na výšku se video ořízne tak, aby zůstala vidět modelka.
export function HeroVideo() {
  const enabled = useSyncExternalStore(subscribe, canPlay, () => true);

  if (!enabled) return null;

  return (
    <video
      className="absolute inset-0 size-full object-cover object-[77%_center] motion-reduce:hidden lg:object-[62%_center] xl:object-center"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      poster="/editorial/hero-poster.jpg"
      aria-hidden="true"
    >
      <source src="/editorial/hero.webm" type="video/webm" />
      <source src="/editorial/hero.mp4" type="video/mp4" />
    </video>
  );
}
