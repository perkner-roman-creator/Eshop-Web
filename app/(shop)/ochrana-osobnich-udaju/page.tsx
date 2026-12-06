import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/layout/InfoPage";
import { SHOP, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ochrana osobních údajů",
  description: `Jak ${SITE.name} zpracovává osobní údaje zákazníků a návštěvníků webu.`,
  alternates: { canonical: "/ochrana-osobnich-udaju" },
};

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Právní informace"
      title="Ochrana osobních údajů"
      intro="Co o vás zpracováváme, proč a jak dlouho."
      placeholder="FashionHub je ukázkový portfolio projekt, ne skutečný obchod. Text popisuje zpracování v tomto e-shopu, ale není právním posudkem a údaje provozovatele jsou fiktivní."
    >
      <InfoSection title="Kdo údaje zpracovává">
        <p>
          Správcem osobních údajů je {SHOP.companyName}, sídlo {SHOP.address}, IČO {SHOP.companyId}. Kontakt: {SHOP.email}, {SHOP.phone}.
        </p>
      </InfoSection>

      <InfoSection title="Jaké údaje a proč">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Objednávka:</strong> jméno, příjmení, adresa, e-mail, telefon, obsah objednávky a případně výdejní místo. Údaje
            potřebujeme k uzavření a splnění kupní smlouvy a k doručení zboží.
          </li>
          <li>
            <strong>Platba kartou:</strong> platbu zpracovává Stripe. Údaje o platební kartě k nám nepřicházejí.
          </li>
          <li>
            <strong>Newsletter:</strong> e-mailovou adresu uložíme jen na základě vašeho souhlasu. Odběr můžete kdykoli zrušit
            odkazem v e-mailu.
          </li>
          <li>
            <strong>Recenze:</strong> jméno a text, které do recenze zadáte. Recenze se zveřejní až po schválení.
          </li>
          <li>
            <strong>Poradce online:</strong> text vašich dotazů. Pokud je zapnuté napojení na umělou inteligenci, dotazy se
            zpracovávají u poskytovatele této služby. Nezadávejte do chatu osobní údaje.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Cookies a úložiště v prohlížeči">
        <p>
          Pro funkci obchodu ukládáme ve vašem prohlížeči košík, oblíbené produkty, naposledy prohlížené zboží a zvolený vzhled.
          Tyto údaje zůstávají ve vašem zařízení. Nepoužíváme měření návštěvnosti ani reklamní cookies.
        </p>
      </InfoSection>

      <InfoSection title="Jak dlouho údaje uchováváme">
        <p>Objednávky, údaje o platbě a zákaznické údaje uchováváme po dobu nutnou k vyřízení objednávky a po dobu stanovenou zákonem pro účetní doklady (10 let). Údaje z newsletteru uchováváme do odvolání souhlasu.</p>
      </InfoSection>

      <InfoSection title="Vaše práva">
        <p>
          Máte právo na přístup k údajům, jejich opravu, výmaz, omezení zpracování, přenositelnost a právo vznést námitku. Souhlas
          můžete kdykoli odvolat. Můžete se také obrátit na Úřad pro ochranu osobních údajů. Žádosti zasílejte na {SHOP.email}.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
