import Link from "next/link";
import { buttonClasses } from "@/lib/ui";

export function NotFoundContent() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center sm:py-36">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Chyba 404</p>
      <h1 className="mt-4 font-display text-5xl tracking-tight sm:text-6xl">Stránku jsme nenašli</h1>
      <p className="mt-5 text-lg text-stone">Odkaz je nejspíš zastaralý, nebo produkt už není v nabídce.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/" className={buttonClasses("primary", "lg")}>
          Na úvodní stránku
        </Link>
        <Link href="/products" className={buttonClasses("secondary", "lg")}>
          Celá kolekce
        </Link>
      </div>
    </div>
  );
}
