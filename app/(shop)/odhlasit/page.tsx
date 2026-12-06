import type { Metadata } from "next";
import { Suspense } from "react";
import { UnsubscribeForm } from "@/app/(shop)/odhlasit/UnsubscribeForm";

export const metadata: Metadata = { title: "Odhlášení z newsletteru", robots: { index: false } };

export default function UnsubscribePage({ searchParams }: PageProps<"/odhlasit">) {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center sm:py-32">
      <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Odhlášení z newsletteru</h1>
      <div className="mt-8">
        <Suspense fallback={null}>
          <Content searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/odhlasit">, "searchParams">) {
  const raw = (await searchParams).token;
  const token = Array.isArray(raw) ? raw[0] : raw;

  if (!token) return <p className="text-stone">Odkaz pro odhlášení není úplný.</p>;
  return <UnsubscribeForm token={token} />;
}
