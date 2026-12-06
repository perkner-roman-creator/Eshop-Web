import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/layout/InfoPage";
import { SHOP, SITE } from "@/lib/site";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Kontakt" };

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Kontakt"
      title="Jsme tu pro vás"
      intro="Máte dotaz k objednávce nebo zboží? Napište nám."
      placeholder="FashionHub je ukázkový portfolio projekt, ne skutečný obchod. Firemní údaje, kontakty a texty na této stránce jsou fiktivní."
    >
      <InfoSection title="Zákaznická podpora">
        <p>E-mail: {SHOP.email}</p>
        <p>Telefon: {SHOP.phone}</p>
        <p>Provozní doba: {SHOP.openingHours}</p>
        <p>Na jednoduché dotazy k zboží, dopravě a vrácení vám okamžitě odpoví také online poradce vpravo dole.</p>
      </InfoSection>

      <InfoSection title="Provozovatel">
        <p>{SHOP.companyName}</p>
        <p>Sídlo: {SHOP.address}</p>
        <p>IČO: {SHOP.companyId}</p>
      </InfoSection>

      <InfoSection title="Rychlé informace">
        <p>Doprava stojí {formatPrice(SITE.shippingCost)}, od {formatPrice(SITE.freeShippingThreshold)} je zdarma.</p>
        <p>Zboží můžete vrátit do {SITE.returnDays} dní od převzetí.</p>
      </InfoSection>
    </InfoPage>
  );
}
