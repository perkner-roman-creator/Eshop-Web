# FashionHub

E-shop s oblečením postavený na Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4 a Prisma 7 s databází PostgreSQL.

## Spuštění

```bash
npm install            # po instalaci se sám vygeneruje Prisma klient
docker compose up -d postgres   # lokální PostgreSQL (nebo použijte Neon / Supabase)
npx prisma db push     # vytvoří tabulky v databázi
npx prisma generate    # vygeneruje Prisma klienta do generated/prisma
npm run dev
```

Aplikace poběží na http://localhost:3000. V `.env.local` musí být `DATABASE_URL` s adresou PostgreSQL (viz `.env.local.example`).
Všechny proměnné prostředí jsou popsané v `.env.local.example`. Obchod, košík a chatbot fungují i bez API klíčů.
Administrace je dostupná na `/admin` a potřebuje `ADMIN_PASSWORD` (alespoň 8 znaků).

## Co je hotové

- Úvodní stránka: hero přes celou šířku (samostatná fotka pro počítač a telefon), posuvný pás kategorií, produkty se záložkami
  (Novinky, Bestsellery, Ve slevě), „Nakupte celý outfit“ s tlačítkem Přidat vše do košíku (`lib/outfits.ts`) a newsletter.
- Obchod: výpis kolekce s filtry (velikost, barva, cena, ve slevě) a řazením, kategorie, detail produktu.
- Detail produktu: fotogalerie, zvětšení fotografie, oblíbené, recenze, upozornění na poslední kusy, „Mohlo by se vám líbit“
  a naposledy prohlížené zboží.
- Hledání produktů v hlavičce, oblíbené produkty (`/oblibene`), košík uložený v prohlížeči.
- Pokladna (`/checkout`): doprava (Zásilkovna, Balíkovna, PPL), výdejní místo, slevový kód, platba dobírkou nebo kartou (Stripe,
  je-li nastavený klíč). Sklad se odečítá v transakci, ceny a slevy se vždy přepočítají na serveru.
- Administrace (`/admin`): přehled, objednávky (stav, číslo zásilky, zrušení vrací sklad), produkty a sklad, slevové kódy,
  schvalování recenzí, odběratelé newsletteru.
- E-maily: potvrzení objednávky zákazníkovi, oznámení provozovateli, e-mail při odeslání, uvítací zpráva s odhlášením.
- Newsletter s odhlášením (`/odhlasit`) a stránka Ochrana osobních údajů.
- SEO: metadata a kanonické adresy, Open Graph, `sitemap.xml`, `robots.txt`, strukturovaná data produktů (JSON-LD), ikona.
- Tmavý a světlý režim (přepínač v hlavičce, výchozí je světlý), přechody mezi stránkami, vlastní stránky 404 a chyby.
- Informační stránky: doprava a vrácení, velikostní tabulka, obchodní podmínky, ochrana osobních údajů, kontakt.
- Chatbot pro zákazníky (viz níže).

## Data

- **Produkty**: základ (fotografie, barvy, velikosti, materiál) je v `lib/catalog.ts` a `public/products/`. Název, popis, ceny, štítek,
  viditelnost a sklad se při prvním spuštění zkopírují do databáze (tabulka `Product`) a upravují se v administraci.
  Počáteční sklad je 20 ks na velikost, skutečné počty je potřeba zadat. Přidání úplně nového produktu zatím vyžaduje úpravu kódu.
  Fotografie byly vygenerovány AI a zachycují první barvu, pro jinou barvu se zobrazí ilustrační náhled.
  Snímky s modely na úvodní stránce (`public/editorial/`) jsou také z AI, jsou označené a nezobrazují přesně produkty z katalogu.
- **Databáze** (`prisma/schema.prisma`): objednávky (`Order`, `OrderItem`), produkty (`Product`), slevové kódy (`DiscountCode`),
  recenze (`Review`, zveřejní se po schválení) a odběratelé (`Subscriber`).
- Katalog se čte přes `lib/catalog-data.ts` (cache se zneplatní po úpravě v administraci nebo po objednávce).
- Prohlížet data lze přes `npx prisma studio`.

## Platba kartou (Stripe)

Po nastavení `STRIPE_SECRET_KEY` se v pokladně objeví platba kartou. Zákazník se přesměruje na Stripe Checkout, po návratu se platba
ověří přímo u Stripe (`/dekujeme`) a objednávka se označí jako zaplacená. Webhook `/api/stripe/webhook` (s `STRIPE_WEBHOOK_SECRET`)
slouží jako záloha. Napojení na Stripe je napsané podle dokumentace, ale zatím nebylo vyzkoušené s reálnými klíči. Před spuštěním
ho projděte v testovacím režimu (testovací karta 4242 4242 4242 4242).

## Chatbot

Okno poradce (`components/chat/ChatWidget.tsx`) volá `POST /api/chat`.

- **S platným `OPENAI_API_KEY`** v `.env.local` odpovídá model `gpt-4o-mini` s katalogem a pravidly z `lib/chat/knowledge.ts`.
- **Bez klíče** odpovídá vestavěný poradce (`lib/chat/local-reply.ts`) na dopravu, vrácení, velikosti, péči i doporučení zboží.
- Endpointy chatu, objednávek, slev, recenzí a newsletteru mají limit dotazů na IP adresu (`lib/rate-limit.ts`, v paměti procesu).

## Před spuštěním do ostrého provozu

- **Doplnit údaje o obchodu** v `lib/site.ts` (název, adresa, IČO, e-mail, telefon). Stránky Kontakt, Obchodní podmínky,
  Ochrana osobních údajů a Doprava a vrácení obsahují zástupné texty v hranatých závorkách a viditelné upozornění.
  Texty musí před spuštěním zkontrolovat právník.
- **Ceny dopravy a dobírky** (`SHIPPING_METHODS`, `codFee` v `lib/site.ts`) jsou orientační. Nastavte je podle smluv s dopravci.
- **Výdejní místo** se zatím zadává ručně. Widget Zásilkovny vyžaduje vlastní API klíč.
- **Velikostní tabulka** má jen orientační hodnoty, je potřeba je nahradit skutečnými rozměry.
- **Sklad**: zadejte skutečné počty kusů v administraci.
- **Heslo administrace**: nastavte silné `ADMIN_PASSWORD`. Přihlášení je jednoduché (jedno společné heslo, cookie na 8 hodin).
  Pro více správců je potřeba plnohodnotné ověřování.
- **E-maily**: nastavte SMTP. Bez něj se e-maily jen zapisují do logu serveru.
- **Newsletter**: e-maily se ukládají a lze se odhlásit. Hromadné rozesílání zatím není součástí obchodu.
- **Databáze**: PostgreSQL (lokálně z `docker-compose.yml`, na hostingu např. Neon nebo Supabase). Postup nasazení je v sekci Nasazení.
- **Limit dotazů** je v paměti jednoho procesu. Při více instancích serveru je potřeba sdílené úložiště.
- Přihlašování zákazníků není hotové.

## Nasazení na Vercel

1. Vytvořte databázi PostgreSQL (např. zdarma na neon.tech) a zkopírujte její `DATABASE_URL`.
2. Z počítače vytvořte tabulky: v `.env.local` nastavte tuto adresu a spusťte `npx prisma db push`.
3. Nahrajte projekt na GitHub, na vercel.com zvolte Add New → Project a vyberte repozitář (Root Directory `eshop-web`).
4. Ve Vercelu nastavte proměnné: `DATABASE_URL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL` (adresa na Vercelu), volitelně Stripe, SMTP a OpenAI.
5. Klikněte na Deploy.

## Příkazy

```bash
npm run dev     # vývojový server
npm run lint    # ESLint
npm run build   # produkční build
npx prisma studio
```
