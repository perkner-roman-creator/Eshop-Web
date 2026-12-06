import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { isAdmin, isAdminConfigured } from "@/lib/admin-auth";
import { logout } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Administrace", robots: { index: false, follow: false } };

// Administrace je privátní a čte přihlášení z cookies, rychlá navigace z předrenderu tu nedává smysl.
export const instant = false;

const LINKS = [
  { href: "/admin", label: "Přehled" },
  { href: "/admin/objednavky", label: "Objednávky" },
  { href: "/admin/produkty", label: "Produkty a sklad" },
  { href: "/admin/slevy", label: "Slevové kódy" },
  { href: "/admin/recenze", label: "Recenze" },
  { href: "/admin/odberatele", label: "Odběratelé" },
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen bg-ivory">
      <Suspense fallback={<p className="p-8 text-stone">Načítám…</p>}>
        <Shell>{children}</Shell>
      </Suspense>
    </div>
  );
}

async function Shell({ children }: { children: React.ReactNode }) {
  const authenticated = await isAdmin();

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-5 py-16">
        {!isAdminConfigured() && (
          <p role="alert" className="mb-6 rounded-xl bg-accent/10 p-4 text-sm text-accent">
            Administrace je vypnutá. Nastavte proměnnou prostředí ADMIN_PASSWORD (alespoň 8 znaků) a restartujte server.
          </p>
        )}
        {children}
      </div>
    );
  }

  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 sm:px-8">
          <p className="font-display text-xl">
            Fashion<span className="italic text-accent">Hub</span> <span className="text-sm text-stone">administrace</span>
          </p>
          <nav aria-label="Administrace" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-stone transition hover:text-ink">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-5 text-sm">
            <Link href="/" className="text-stone transition hover:text-ink">Zobrazit obchod</Link>
            <form action={logout}>
              <button type="submit" className="text-stone underline-offset-4 transition hover:text-ink hover:underline">Odhlásit</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">{children}</div>
    </>
  );
}
