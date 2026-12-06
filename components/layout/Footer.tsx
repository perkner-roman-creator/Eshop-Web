import Link from "next/link";
import { OpenChatButton } from "@/components/chat/OpenChatButton";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/icons";
import { CATEGORIES } from "@/lib/catalog";
import { SITE } from "@/lib/site";

// Odkazy jsou zatím ukázkové, před spuštěním doplňte adresy skutečných profilů.
const SOCIAL_LINKS = [
  { label: "Instagram", href: "#", Icon: InstagramIcon },
  { label: "Facebook", href: "#", Icon: FacebookIcon },
  { label: "TikTok", href: "#", Icon: TikTokIcon },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-night text-cream">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <p className="font-display text-3xl">
            Fashion<span className="italic text-accent">Hub</span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/65">
            Nadčasové oblečení z kvalitních materiálů. Čisté střihy, barvy, které se snadno kombinují, a kousky, které vydrží víc než jednu sezónu.
          </p>
          <ul className="mt-6 flex gap-3">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  className="grid size-10 place-items-center rounded-full border border-cream/25 text-cream/80 transition hover:border-cream hover:bg-cream hover:text-night"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/50">Nakupujte</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link href="/products" className="text-cream/80 transition hover:text-white">
                Celá kolekce
              </Link>
            </li>
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link href={`/kategorie/${category.id}`}                 className="text-cream/80 transition hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/50">Informace</h2>
          <ul className="mt-5 space-y-3 text-sm text-cream/80">
            <li>
              <Link href="/doprava-a-vraceni" className="transition hover:text-white">
                Doprava a vrácení
              </Link>
            </li>
            <li>
              <Link href="/velikostni-tabulka" className="transition hover:text-white">
                Velikostní tabulka
              </Link>
            </li>
            <li>
              <Link href="/obchodni-podminky" className="transition hover:text-white">
                Obchodní podmínky
              </Link>
            </li>
            <li>
              <Link href="/ochrana-osobnich-udaju" className="transition hover:text-white">
                Ochrana osobních údajů
              </Link>
            </li>
            <li>
              <Link href="/kontakt" className="transition hover:text-white">
                Kontakt
              </Link>
            </li>
            <li>
              <Link href="/oblibene" className="transition hover:text-white">
                Oblíbené produkty
              </Link>
            </li>
            <li>
              <OpenChatButton className="transition hover:text-white">Poradce online</OpenChatButton>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-cream/60 sm:px-8">
          © 2026 {SITE.name}. Všechna práva vyhrazena.
        </p>
      </div>
    </footer>
  );
}
