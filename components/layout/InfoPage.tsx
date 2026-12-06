import type { ReactNode } from "react";

interface InfoPageProps {
  eyebrow: string;
  title: string;
  intro?: string;
  placeholder?: string;
  children: ReactNode;
}

export function InfoPage({ eyebrow, title, intro, placeholder, children }: InfoPageProps) {
  return (
    <>
      <section className="border-b border-line bg-sand/50">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{eyebrow}</p>
          <h1 className="mt-3 font-display text-5xl tracking-tight sm:text-6xl">{title}</h1>
          {intro && <p className="mt-4 max-w-xl text-lg text-stone">{intro}</p>}
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 lg:py-16">
        {placeholder && (
          <p role="note" className="mb-10 rounded-2xl border border-accent/40 bg-accent/10 p-5 text-sm leading-relaxed text-accent">
            <strong>Zástupný obsah.</strong> {placeholder}
          </p>
        )}
        <div className="space-y-10">{children}</div>
      </div>
    </>
  );
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-2xl tracking-tight sm:text-3xl">{title}</h2>
      <div className="mt-4 space-y-3 leading-relaxed text-stone">{children}</div>
    </section>
  );
}
