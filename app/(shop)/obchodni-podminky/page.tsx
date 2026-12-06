import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/layout/InfoPage";
import { SHOP } from "@/lib/site";

export const metadata: Metadata = { title: "Obchodní podmínky" };

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Právní informace"
      title="Obchodní podmínky"
      placeholder="FashionHub je ukázkový portfolio projekt, ne skutečný obchod. Tyto podmínky jsou vzorové a nejsou právním dokumentem."
    >
      <InfoSection title="1. Provozovatel">
        <p>{SHOP.companyName}</p>
        <p>Sídlo: {SHOP.address}</p>
        <p>IČO: {SHOP.companyId}</p>
        <p>Kontakt: {SHOP.email}, {SHOP.phone}</p>
      </InfoSection>

      <InfoSection title="2. Objednávka a uzavření smlouvy">
        <p>Kupní smlouva vzniká odesláním objednávky a jejím potvrzením e-mailem. Do odeslání zboží lze objednávku zrušit e-mailem na {SHOP.email}.</p>
      </InfoSection>

      <InfoSection title="3. Ceny a platba">
        <p>Všechny ceny jsou uvedeny včetně DPH. Zaplatit lze dobírkou při převzetí, případně online kartou, je-li dostupná v pokladně. Platba kartou se provádí hned při objednávce.</p>
      </InfoSection>

      <InfoSection title="4. Doprava a dodání">
        <p>Podrobnosti najdete na stránce Doprava a vrácení.</p>
      </InfoSection>

      <InfoSection title="5. Odstoupení od smlouvy a reklamace">
        <p>Od smlouvy můžete odstoupit do 30 dnů od převzetí zboží bez udání důvodu. Zboží zašlete zpět nepoškozené. Reklamace vyřizujeme podle postupu na stránce Doprava a vrácení.</p>
      </InfoSection>

      <InfoSection title="6. Ochrana osobních údajů">
        <p>Osobní údaje zpracováváme jen v rozsahu nutném k vyřízení objednávky. Podrobnosti najdete na stránce Ochrana osobních údajů.</p>
      </InfoSection>
    </InfoPage>
  );
}
