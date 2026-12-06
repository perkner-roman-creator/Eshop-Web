import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/layout/InfoPage";
import { formatPrice } from "@/lib/format";
import { SHIPPING_METHODS, SHOP, SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Doprava a vrácení zboží", alternates: { canonical: "/doprava-a-vraceni" } };

export default function ShippingPage() {
  return (
    <InfoPage
      eyebrow="Informace"
      title="Doprava a vrácení"
      intro="Jak a kdy vám zboží doručíme a jak ho můžete vrátit."
      placeholder="FashionHub je ukázkový portfolio projekt, ne skutečný obchod. Ceny dopravy jsou orientační a texty fiktivní."
    >
      <InfoSection title="Doprava">
        <p>Objednávky odesíláme do 24 hodin. Můžete si vybrat z těchto způsobů dopravy:</p>
        <ul className="list-disc space-y-1 pl-5">
          {SHIPPING_METHODS.map((method) => (
            <li key={method.id}>
              {method.label}: {formatPrice(method.price)}
            </li>
          ))}
        </ul>
        <p>Při nákupu od {formatPrice(SITE.freeShippingThreshold)} je doprava zdarma.</p>
        <p>Zaplatit můžete dobírkou při převzetí a, je-li v pokladně k dispozici, i online kartou.</p>
      </InfoSection>

      <InfoSection title="Vrácení zboží">
        <p>Zboží můžete vrátit do {SITE.returnDays} dní od převzetí.</p>
        <p>Adresa pro zaslání vráceného zboží: {SHOP.address}</p>
        <p>Postup vrácení: vyplňte krátký formulář v balíku nebo napište na {SHOP.email}, zboží zabalte a zašlete na výše uvedenou adresu. Peníze vracíme do 14 dnů od obdržení zboží stejným způsobem, jakým jste platili.</p>
      </InfoSection>

      <InfoSection title="Reklamace">
        <p>Vadu zboží nám oznamte e-mailem na {SHOP.email} s číslem objednávky a popisem a fotografií vady. Reklamaci vyřídíme do 30 dnů.</p>
      </InfoSection>
    </InfoPage>
  );
}
