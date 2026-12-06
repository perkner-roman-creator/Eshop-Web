# 👗 FashionHub

Moderní e-shop s oblečením v čistém, nadčasovém stylu. Kompletní nákupní cesta od výběru produktu přes košík a pokladnu po administraci objednávek a skladu.

![Úvodní stránka](screenshots/home.png)

| Obchod | Detail produktu | Košík |
| --- | --- | --- |
| ![Obchod](screenshots/shop.png) | ![Produkt](screenshots/product.png) | ![Košík](screenshots/cart.png) |

| Pokladna | Administrace | Objednávky |
| --- | --- | --- |
| ![Pokladna](screenshots/checkout.png) | ![Administrace](screenshots/admin.png) | ![Objednávky](screenshots/admin-orders.png) |

## Technologie
- **Next.js 16** – App Router, Cache Components, server actions, `sitemap.xml`, `robots.txt`, Open Graph
- **React 19 + TypeScript** – přísně typované, validace vstupů přes **Zod**
- **Tailwind CSS 4** – vlastní design systém (písma Playfair Display + Inter), světlý i tmavý režim
- **Prisma 7 + PostgreSQL** – objednávky, produkty, slevové kódy, recenze, odběratelé
- **Stripe** – platba kartou (volitelná)
- **Nodemailer** – transakční e-maily
- **OpenAI** – chatbot poradce (volitelný, bez klíče odpovídá vestavěný poradce)
- **AI fotografie** – produkty i záběry modelů jsou vygenerované umělou inteligencí

## ✨ Funkce
- Úvodní stránka s hero (na počítači krátké video ve smyčce, na telefonu fotka), pásem kategorií, produkty se záložkami (Novinky, Bestsellery, Ve slevě) a sekcí „Nakupte celý outfit“
- Výpis kolekce s filtry (velikost, barva, cena, ve slevě) a řazením, kategorie, vyhledávání v hlavičce
- Detail produktu: galerie se zvětšením, oblíbené, recenze se schvalováním, upozornění na poslední kusy, „Mohlo by se vám líbit“, naposledy prohlížené
- Košík uložený v prohlížeči a pokladna: doprava (Zásilkovna, Balíkovna, PPL), výdejní místo, slevový kód, platba dobírkou nebo kartou
- **Ceny a slevy se vždy přepočítají na serveru**, sklad se odečítá v transakci, zrušení objednávky vrací sklad
- Administrace (`/admin`): přehled, objednávky (stav, číslo zásilky), produkty a sklad, slevové kódy, recenze, odběratelé newsletteru
- E-maily: potvrzení objednávky, oznámení provozovateli, e-mail při odeslání, uvítací zpráva s odhlášením
- Chatbot poradce, omezení počtu dotazů na IP adresu
- SEO: metadata, kanonické adresy, strukturovaná data produktů (JSON-LD)
- Světlý / tmavý režim, přechody mezi stránkami, vlastní stránky 404 a chyby
- Informační stránky: doprava a vrácení, velikostní tabulka, obchodní podmínky, ochrana osobních údajů, kontakt

## 📁 Struktura
- `app/(shop)` – stránky obchodu (úvod, kolekce, produkt, košík, pokladna, informační stránky)
- `app/admin` – administrace
- `app/api` – endpointy (objednávky, slevy, recenze, newsletter, chat, Stripe webhook)
- `components/` – komponenty rozdělené podle oblastí
- `lib/` – katalog, ceny, objednávky, e-maily, chatbot, validace
- `prisma/schema.prisma` – databázové schéma
- `public/` – fotografie produktů a editorial snímky

## 🚀 Spuštění
```bash
npm install                      # po instalaci se sám vygeneruje Prisma klient
docker compose up -d postgres    # lokální PostgreSQL (nebo použijte Neon / Supabase)
cp .env.local.example .env.local # doplňte DATABASE_URL a ADMIN_PASSWORD
npx prisma db push               # vytvoří tabulky
npm run dev
```

Aplikace poběží na http://localhost:3000, administrace na `/admin` (vyžaduje `ADMIN_PASSWORD` alespoň o 8 znacích).
Všechny proměnné prostředí jsou popsané v `.env.local.example`. Obchod, košík i chatbot fungují bez API klíčů.
Produkty se při prvním spuštění zkopírují z `lib/catalog.ts` do databáze a upravují se v administraci.

## 🌐 Nasazení (Vercel + Neon)
1. Vytvořte databázi PostgreSQL (např. zdarma na neon.tech) a zkopírujte `DATABASE_URL`.
2. Lokálně nastavte tuto adresu v `.env.local` a spusťte `npx prisma db push`.
3. Na vercel.com zvolte Add New → Project a vyberte repozitář.
4. Nastavte proměnné: `DATABASE_URL`, `ADMIN_PASSWORD`, `NEXT_PUBLIC_SITE_URL` (adresa na Vercelu), volitelně Stripe, SMTP a OpenAI.

## ℹ️ Poznámky
- Jde o **ukázkový portfolio projekt**, ne skutečný obchod. Firemní údaje, kontakty, právní texty, ceny a velikostní tabulka jsou fiktivní. Objednávky na screenshotech jsou vzorové.
- **Platba kartou přes Stripe zatím nebyla vyzkoušená** s reálnými ani testovacími klíči. Napojení je napsané podle dokumentace; před použitím ho projděte v testovacím režimu (karta 4242 4242 4242 4242).
- Výdejní místo se zadává ručně (widget Zásilkovny vyžaduje vlastní API klíč). Přihlášení do administrace je jedno společné heslo, přihlašování zákazníků není součástí projektu.
- Limit dotazů je v paměti procesu, pro více instancí serveru by bylo potřeba sdílené úložiště. Automatické testy zatím nejsou.
- Fotografie produktů zachycují první barvu, pro jinou barvu se zobrazí ilustrační náhled. Snímky modelů na úvodní stránce neodpovídají přesně produktům v katalogu.

## Příkazy
```bash
npm run dev     # vývojový server
npm run lint    # ESLint
npm run build   # produkční build
npx prisma studio
```
