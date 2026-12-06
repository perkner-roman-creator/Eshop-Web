import { CATEGORIES, getCategory, type CategoryId, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { isCardPaymentEnabled } from "@/lib/payments-config";
import { SHIPPING_METHODS, SITE } from "@/lib/site";

export interface BotReply {
  text: string;
  productIds: string[];
}

const GENERIC_NAME_WORDS = new Set([
  "tricko", "mikina", "svetr", "bunda", "kalhoty", "saty", "zakladni", "pleteny",
  "vlneny", "kapuci", "prosivana", "siroke", "midi",
]);

const CATEGORY_WORDS: Record<CategoryId, string[]> = {
  tricka: ["tric*", "tshirt", "tricko"],
  mikiny: ["mikin*", "hoodie"],
  svetry: ["svetr*", "rolak*", "pleten*", "merino"],
  bundy: ["bund*", "kabat*", "bomber"],
  kalhoty: ["kalhot*", "chino", "nohavic*"],
  saty: ["saty", "satu", "satech", "satec*", "dress"],
};

export function normalize(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function tokenize(text: string): string[] {
  return normalize(text).split(/[^a-z0-9]+/).filter(Boolean);
}

// Slova končící hvězdičkou se porovnávají jako předpona, ostatní přesně.
function has(tokens: string[], words: string[]): boolean {
  return words.some((word) =>
    word.endsWith("*") ? tokens.some((t) => t.startsWith(word.slice(0, -1))) : tokens.includes(word),
  );
}

function detectCategory(tokens: string[]): CategoryId | undefined {
  return CATEGORIES.find((category) => has(tokens, CATEGORY_WORDS[category.id]))?.id;
}

function findProduct(tokens: string[], products: readonly Product[]): Product | undefined {
  let best: { product: Product; score: number } | undefined;

  for (const product of products) {
    const distinct = tokenize(product.name).filter((w) => w.length >= 4 && !GENERIC_NAME_WORDS.has(w));
    const score = distinct.filter((w) => tokens.includes(w)).length;
    if (score > 0 && (!best || score > best.score)) best = { product, score };
  }

  return best?.product;
}

export function findMentionedProductIds(text: string, products: readonly Product[], limit = 3): string[] {
  const normalized = normalize(text);
  return products
    .filter((product) => normalized.includes(normalize(product.name)))
    .slice(0, limit)
    .map((product) => product.id);
}

function parseBudget(normalized: string): number | undefined {
  const match = normalized.match(/\bdo\s+(\d+(?:[ .]\d{3})*)/);
  if (!match) return undefined;
  const value = Number(match[1].replace(/[ .]/g, ""));
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

function describeProduct(product: Product, tokens: string[]): string {
  const price = product.compareAtPrice
    ? `${formatPrice(product.price)} (původně ${formatPrice(product.compareAtPrice)})`
    : formatPrice(product.price);
  const soldOut = product.soldOutSizes?.length ? `, vyprodáno: ${product.soldOutSizes.join(", ")}` : "";

  const lines = [
    `${product.name} stojí ${price}.`,
    `Barvy: ${product.colors.map((c) => c.name).join(", ")}. Velikosti: ${product.sizes.join(", ")}${soldOut}.`,
  ];

  if (has(tokens, ["material*", "bavln*", "vln*", "pran*", "pece", "zehl*", "kasmir*", "viskoz*", "len"])) {
    lines.push(`Materiál a péče: ${product.material}`);
  } else {
    lines.push(product.description);
  }

  return lines.join(" ");
}

const SIZE_TIP =
  "Většina kousků má klasický střih. Pokud jste mezi velikostmi, doporučuji spíš větší. Oversize tričko Atelier a Široké kalhoty Pleat jsou záměrně volnější. Orientační rozměry najdete ve velikostní tabulce (odkaz je u výběru velikosti na každém produktu), vyprodané velikosti jsou přeškrtnuté. Napište, co hledáte, a poradím konkrétněji.";

export function getLocalReply(message: string, products: readonly Product[]): BotReply {
  const normalized = normalize(message);
  const tokens = tokenize(message);
  const reply = (text: string, productIds: string[] = []): BotReply => ({ text, productIds });

  const product = findProduct(tokens, products);
  if (product) {
    const text = describeProduct(product, tokens);
    const asksSize = has(tokens, ["velikost*", "sedi", "strih*", "rozmer*", "nosit"]);
    return reply(asksSize ? `${text} ${SIZE_TIP}` : text, [product.id]);
  }

  if (tokens.length <= 4 && has(tokens, ["ahoj", "cau", "dobry", "nazdar", "zdravim", "hello", "hi", "dobrou"])) {
    return reply("Dobrý den! Rád poradím s výběrem oblečení, velikostí, dopravou nebo vrácením zboží. Na co se chcete zeptat?");
  }

  if (has(tokens, ["dekuj*", "diky", "dik"])) {
    return reply("Rádo se stalo! Kdybyste potřebovali cokoli dalšího, jsem tu.");
  }

  if (has(tokens, ["objednavk*", "storn*", "sledov*", "tracking", "faktur*"])) {
    return reply(
      "K vaší objednávce bohužel nemám přístup, takže nezjistím její stav ani ji nemohu změnit nebo zrušit. S výběrem zboží, dopravou a vrácením vám ale rád poradím.",
    );
  }

  if (has(tokens, ["vrat*", "vrac*", "reklam*", "vymen*", "odstoup*"])) {
    return reply(
      `Zboží můžete vrátit do ${SITE.returnDays} dní od převzetí. Pokud se vám něco nehodí, vyberte si jinou velikost nebo kousek z naší kolekce.`,
    );
  }

  if (has(tokens, ["doprav*", "dorucen*", "dorucit", "dorazi", "postovn*", "odesl*", "zasilk*", "kuryr*", "balik*"])) {
    return reply(
      `Doprava: ${SHIPPING_METHODS.map((m) => `${m.label} ${formatPrice(m.price)}`).join(", ")}. Při nákupu od ${formatPrice(SITE.freeShippingThreshold)} je doprava zdarma. Objednávky odesíláme do 24 hodin.`,
    );
  }

  if (has(tokens, ["plat*", "zaplat*", "kart*", "stripe", "dobirk*", "prevod*"])) {
    return reply(
      isCardPaymentEnabled()
        ? "Zaplatit můžete online kartou, nebo při převzetí zásilky (dobírkou). Všechny ceny v obchodě jsou uvedeny včetně DPH."
        : "Zaplatit můžete při převzetí zásilky (dobírkou). Online platba kartou zatím není k dispozici. Všechny ceny v obchodě jsou uvedeny včetně DPH.",
    );
  }

  if (has(tokens, ["velikost*", "sedi", "rozmer*", "strih*", "nosit", "xs", "xl", "tabulk*", "oversize"])) {
    return reply(SIZE_TIP);
  }

  if (has(tokens, ["material*", "bavln*", "vln*", "pran*", "pece", "zehl*", "kasmir*", "viskoz*", "len"])) {
    return reply(
      "Většinu kousků lze prát na 30 °C. Vlnu je lepší prát v programu na vlnu a kašmírový rolák jen ručně. Přesné složení a péči najdete u každého produktu v sekci „Materiál a péče“. Zeptejte se klidně na konkrétní kousek.",
    );
  }

  if (has(tokens, ["slev*", "vyprodej*", "akc*", "levn*", "zlev*"]) && !parseBudget(normalized)) {
    const onSale = products.filter((p) => p.compareAtPrice);
    return reply("Právě ve slevě máme tyto kousky:", onSale.slice(0, 3).map((p) => p.id));
  }

  if (has(tokens, ["sklad*", "dostupn*", "vyprodan*", "skladem"])) {
    return reply(
      "Dostupnost vidíte přímo u každého produktu: vyprodané velikosti jsou přeškrtnuté a nejdou vybrat. Napište název produktu a řeknu vám, které velikosti jsou k dispozici.",
    );
  }

  if (has(tokens, ["kosik*", "kosiku"])) {
    return reply(
      `Produkt přidáte na jeho stránce po výběru velikosti tlačítkem „Přidat do košíku“. Košík najdete vpravo nahoře. Od ${formatPrice(SITE.freeShippingThreshold)} máte dopravu zdarma.`,
    );
  }

  if (has(tokens, ["operator*", "clovek", "kontakt*", "telefon*", "email*", "pracovnik*"])) {
    return reply(
      "Jsem automatický poradce, takže odpovídám okamžitě na dotazy k zboží, velikostem, dopravě a vrácení. K individuálním záležitostem, například k existující objednávce, vám bohužel pomoci neumím.",
    );
  }

  const category = detectCategory(tokens);
  const wantsRecommendation = has(tokens, [
    "doporuc*", "poradte", "hledam", "chci", "potrebuj*", "darek", "darky", "vybrat", "novink*",
    "bestsell*", "oblibene", "nejprodavan*", "nejoblibenejs*", "ukaz*", "mate", "koupit",
  ]);

  if (category || wantsRecommendation || parseBudget(normalized)) {
    const budget = parseBudget(normalized);
    let pool = category ? products.filter((p) => p.category === category) : [...products];
    if (budget) pool = pool.filter((p) => p.price <= budget);

    if (has(tokens, ["novink*"])) pool = pool.filter((p) => p.badge === "Novinka");
    if (has(tokens, ["bestsell*", "oblibene", "nejprodavan*", "nejoblibenejs*"])) {
      pool = pool.filter((p) => p.badge === "Bestseller");
    }

    if (pool.length === 0) {
      return reply("Pro tento požadavek jsem bohužel nic nenašel. Zkuste upravit cenu nebo se zeptat na jinou kategorii.");
    }

    const budgetText = budget ? ` do ${formatPrice(budget)}` : "";
    const categoryText = category ? ` z kategorie ${getCategory(category)?.name}` : "";
    return reply(`Tady je pár tipů${categoryText}${budgetText}:`, pool.slice(0, 3).map((p) => p.id));
  }

  return reply(
    "Tomu bohužel nerozumím. Pomůžu vám s výběrem oblečení, velikostmi, dopravou, platbou nebo vrácením zboží. Zkuste třeba: „Doporučte mi bundu do 3 000 Kč“.",
  );
}
