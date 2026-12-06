import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/layout/InfoPage";
import { SHOP } from "@/lib/site";

export const metadata: Metadata = { title: "Obchodní podmínky" };

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Právní informace"
      title="Obchodní podmínky"
      placeholder="Toto je jen kostra stránky. Závazné obchodní podmínky, zásady ochrany osobních údajů a poučení o odstoupení od smlouvy musí před spuštěním obchodu vypracovat provozovatel."
    >
      <InfoSection title="1. Provozovatel">
        <p>{SHOP.companyName}</p>
        <p>Sídlo: {SHOP.address}</p>
        <p>IČO: {SHOP.companyId}</p>
        <p>Kontakt: {SHOP.email}, {SHOP.phone}</p>
      </InfoSection>

      <InfoSection title="2. Objednávka a uzavření smlouvy">
        <p>[Doplňte, kdy a jak vzniká kupní smlouva, jak lze objednávku upravit nebo zrušit.]</p>
      </InfoSection>

      <InfoSection title="3. Ceny a platba">
        <p>Všechny ceny jsou uvedeny včetně DPH. [Doplňte přijímané způsoby platby a splatnost.]</p>
      </InfoSection>

      <InfoSection title="4. Doprava a dodání">
        <p>Podrobnosti najdete na stránce Doprava a vrácení.</p>
      </InfoSection>

      <InfoSection title="5. Odstoupení od smlouvy a reklamace">
        <p>[Doplňte poučení o právu odstoupit od smlouvy a reklamační řád.]</p>
      </InfoSection>

      <InfoSection title="6. Ochrana osobních údajů">
        <p>[Doplňte zásady zpracování osobních údajů zákazníků.]</p>
      </InfoSection>
    </InfoPage>
  );
}
