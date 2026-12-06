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
      placeholder="Ceny dopravy v obchodě jsou orientační a musí je nastavit provozovatel podle smlouvy s dopravcem. Postup vrácení a adresu pro zaslání zboží musí doplnit provozovatel."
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
        <p>Postup vrácení a vrácení peněz: [Doplňte postup, například formulář, způsob zaslání a lhůtu pro vrácení peněz].</p>
      </InfoSection>

      <InfoSection title="Reklamace">
        <p>[Doplňte postup reklamace zboží a kontakt, na který se zákazník může obrátit].</p>
      </InfoSection>
    </InfoPage>
  );
}
