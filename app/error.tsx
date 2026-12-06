"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClasses } from "@/lib/ui";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center sm:py-36">
      <h1 className="font-display text-5xl tracking-tight sm:text-6xl">Něco se pokazilo</h1>
      <p className="mt-5 text-lg text-stone">Stránku se nepodařilo zobrazit. Zkuste to prosím znovu, případně se vraťte na úvodní stránku.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button type="button" onClick={() => retry()} className={buttonClasses("primary", "lg")}>
          Zkusit znovu
        </button>
        <Link href="/" className={buttonClasses("secondary", "lg")}>
          Úvodní stránka
        </Link>
      </div>
    </div>
  );
}
