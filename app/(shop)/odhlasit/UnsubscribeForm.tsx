"use client";

import { useState, useTransition } from "react";
import { unsubscribe } from "@/app/(shop)/odhlasit/actions";
import { buttonClasses } from "@/lib/ui";

export function UnsubscribeForm({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const [pending, startTransition] = useTransition();

  if (state === "done") {
    return <p className="rounded-2xl bg-sand p-5">Odběr novinek jsme zrušili. Už vám nebudeme posílat žádné zprávy.</p>;
  }

  return (
    <div>
      <p className="text-stone">Opravdu chcete zrušit odběr novinek?</p>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await unsubscribe(token);
            setState(result.ok ? "done" : "error");
          })
        }
        className={`${buttonClasses("primary", "lg")} mt-6`}
      >
        {pending ? "Ruším…" : "Zrušit odběr"}
      </button>
      {state === "error" && <p role="alert" className="mt-4 text-sm text-accent">Odkaz není platný nebo odběr už neexistuje.</p>}
    </div>
  );
}
