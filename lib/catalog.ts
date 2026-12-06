export type GarmentType = "tshirt" | "hoodie" | "knit" | "jacket" | "trousers" | "dress";
export type CategoryId = "tricka" | "mikiny" | "svetry" | "bundy" | "kalhoty" | "saty";
export type Badge = "Novinka" | "Výprodej" | "Bestseller";

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  garment: GarmentType;
  tint: string;
  description: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  garment: GarmentType;
  price: number;
  compareAtPrice?: number;
  badge?: Badge;
  tint: string;
  colors: ColorOption[];
  sizes: string[];
  soldOutSizes?: string[];
  stock?: Record<string, number>;
  description: string;
  details: string[];
  material: string;
  image: string;
}

export const CATEGORIES: Category[] = [
  { id: "tricka", name: "Trička", garment: "tshirt", tint: "#ece6dc", description: "Základ každého šatníku. Měkká bavlna a čisté střihy." },
  { id: "mikiny", name: "Mikiny", garment: "hoodie", tint: "#e3e6df", description: "Pohodlí na každý den v kvalitním zpracování." },
  { id: "svetry", name: "Svetry", garment: "knit", tint: "#efe4d2", description: "Hřejivé pleteniny z jemných přízí." },
  { id: "bundy", name: "Bundy", garment: "jacket", tint: "#dfe4ea", description: "Vrstvy, které zvládnou celou sezónu." },
  { id: "kalhoty", name: "Kalhoty", garment: "trousers", tint: "#eadfd8", description: "Střihy, které perfektně sedí a snadno se kombinují." },
  { id: "saty", name: "Šaty", garment: "dress", tint: "#e6dfe3", description: "Elegance pro běžný den i speciální příležitosti." },
];

const TOP_SIZES = ["XS", "S", "M", "L", "XL"];
const TROUSER_SIZES = ["S", "M", "L", "XL"];
const DRESS_SIZES = ["XS", "S", "M", "L"];

export const BASE_PRODUCTS: Product[] = [
  {
    id: "p-001",
    slug: "zakladni-tricko-organic",
    name: "Základní tričko Organic",
    category: "tricka",
    garment: "tshirt",
    price: 490,
    badge: "Bestseller",
    tint: "#ece6dc",
    colors: [
      { name: "Ecru", hex: "#efe8dc" },
      { name: "Černá", hex: "#1b1b1b" },
      { name: "Šalvěj", hex: "#9aa58b" },
    ],
    sizes: TOP_SIZES,
    description: "Univerzální tričko z hladké organické bavlny s příjemným pádem. Základ, ke kterému se budete vracet.",
    details: ["Klasický střih s kulatým výstřihem", "Zpevněný lem výstřihu", "Hustě tkaná bavlna, která neprosvítá", "Bez viditelných štítků, příjemné na kůži"],
    material: "100 % organická bavlna, 180 g/m². Praní na 30 °C, nesušit v sušičce.",
    image: "/products/zakladni-tricko-organic.png",
  },
  {
    id: "p-002",
    slug: "oversize-tricko-atelier",
    name: "Oversize tričko Atelier",
    category: "tricka",
    garment: "tshirt",
    price: 690,
    badge: "Novinka",
    tint: "#efe4d2",
    colors: [
      { name: "Písková", hex: "#d9c7ab" },
      { name: "Námořní", hex: "#1f2a44" },
    ],
    sizes: TOP_SIZES,
    soldOutSizes: ["XS"],
    description: "Volnější střih s propadlým ramenem a těžší bavlnou. Vypadá dobře samostatně i pod bundou.",
    details: ["Oversize střih s propadlým ramenem", "Těžká bavlna 220 g/m²", "Mírně prodloužená délka", "Odolný tvar po opakovaném praní"],
    material: "100 % bavlna, 220 g/m². Praní na 30 °C, žehlit z rubu.",
    image: "/products/oversize-tricko-atelier.png",
  },
  {
    id: "p-003",
    slug: "mikina-s-kapuci-essential",
    name: "Mikina s kapucí Essential",
    category: "mikiny",
    garment: "hoodie",
    price: 1490,
    compareAtPrice: 1790,
    badge: "Výprodej",
    tint: "#e3e6df",
    colors: [
      { name: "Antracit", hex: "#3a3a3c" },
      { name: "Šedý melír", hex: "#b9b9b6" },
      { name: "Lesní", hex: "#2f4a3a" },
    ],
    sizes: TOP_SIZES,
    soldOutSizes: ["XL"],
    description: "Silná mikina s kapucí, kapsou do tvaru klokanky a počesaným vnitřkem. Hřeje, ale nedusí.",
    details: ["Dvouvrstvá kapuce se šňůrkami", "Přední kapsa klokanka", "Počesaný vnitřek", "Pružné žebrování na manžetách a lemu"],
    material: "80 % bavlna, 20 % polyester, 380 g/m². Praní na 30 °C.",
    image: "/products/mikina-s-kapuci-essential.png",
  },
  {
    id: "p-004",
    slug: "mikina-heritage",
    name: "Mikina Heritage",
    category: "mikiny",
    garment: "hoodie",
    price: 1690,
    badge: "Novinka",
    tint: "#eadfd8",
    colors: [
      { name: "Cihlová", hex: "#a4553a" },
      { name: "Smetanová", hex: "#ebe3d3" },
    ],
    sizes: TOP_SIZES,
    description: "Mikina v klasickém retro střihu z hustě pleteného materiálu. Vydrží roky a zůstane pěkná.",
    details: ["Retro střih s mírně volným pasem", "Vyztužený límec kapuce", "Hustě pletený materiál", "Vnitřní kapsa na drobnosti"],
    material: "100 % bavlna, 420 g/m². Praní na 30 °C, nesušit v sušičce.",
    image: "/products/mikina-heritage.png",
  },
  {
    id: "p-005",
    slug: "vlneny-svetr-merino",
    name: "Vlněný svetr Merino",
    category: "svetry",
    garment: "knit",
    price: 2190,
    badge: "Bestseller",
    tint: "#efe4d2",
    colors: [
      { name: "Velbloudí", hex: "#b08d63" },
      { name: "Burgundy", hex: "#5a1f2b" },
      { name: "Uhlová", hex: "#34363a" },
    ],
    sizes: TOP_SIZES,
    description: "Jemný svetr z merino vlny, která příjemně hřeje, dýchá a nekouše. Ideální vrstva na zimní dny.",
    details: ["Jemná merino příze", "Žebrovaný výstřih, manžety a lem", "Regulérní střih", "Nepelichá a drží tvar"],
    material: "100 % merino vlna. Praní na 30 °C v programu na vlnu, sušit na ležato.",
    image: "/products/vlneny-svetr-merino.png",
  },
  {
    id: "p-006",
    slug: "pleteny-rolak-cashmere",
    name: "Pletený rolák Cashmere Blend",
    category: "svetry",
    garment: "knit",
    price: 2490,
    badge: "Novinka",
    tint: "#e6dfe3",
    colors: [
      { name: "Krémová", hex: "#e9dfce" },
      { name: "Mocca", hex: "#6b5444" },
    ],
    sizes: TOP_SIZES,
    soldOutSizes: ["XS", "S"],
    description: "Luxusní směs vlny a kašmíru s vysokým rolákem. Dokonale měkký a elegantní.",
    details: ["Vysoký rolák s pružným límcem", "Hladká pletenina bez škrábání", "Mírně zúžený střih", "Zakulacený lem"],
    material: "70 % merino vlna, 30 % kašmír. Pouze ruční praní.",
    image: "/products/pleteny-rolak-cashmere.png",
  },
  {
    id: "p-007",
    slug: "bomber-bunda-urban",
    name: "Bomber bunda Urban",
    category: "bundy",
    garment: "jacket",
    price: 2990,
    badge: "Bestseller",
    tint: "#dfe4ea",
    colors: [
      { name: "Olivová", hex: "#5b5d3b" },
      { name: "Černá", hex: "#1c1c1e" },
    ],
    sizes: TOP_SIZES,
    description: "Lehká bomber bunda s odolným povrchem a pohodlnou podšívkou. Skvělá na přechodné období.",
    details: ["Zip na celou délku", "Dvě boční kapsy", "Žebrovaný lem, límec a manžety", "Voděodolná úprava povrchu"],
    material: "Svršek 100 % polyamid, podšívka 100 % polyester. Praní na 30 °C.",
    image: "/products/bomber-bunda-urban.png",
  },
  {
    id: "p-008",
    slug: "prosivana-bunda-alpine",
    name: "Prošívaná bunda Alpine",
    category: "bundy",
    garment: "jacket",
    price: 3790,
    compareAtPrice: 4490,
    badge: "Výprodej",
    tint: "#dfe4ea",
    colors: [
      { name: "Námořní", hex: "#243556" },
      { name: "Písková", hex: "#cdbb9e" },
    ],
    sizes: TOP_SIZES,
    soldOutSizes: ["XL"],
    description: "Teplá prošívaná bunda s lehkou výplní. Zvládne zimní dny a po složení zabere minimum místa.",
    details: ["Lehká syntetická výplň", "Stojáček chránící krk", "Zapínání na zip a patenty", "Skryté vnitřní kapsy"],
    material: "Svršek 100 % nylon, výplň 100 % recyklovaný polyester. Praní na 30 °C.",
    image: "/products/prosivana-bunda-alpine.png",
  },
  {
    id: "p-009",
    slug: "chino-kalhoty-slim",
    name: "Chino kalhoty Slim",
    category: "kalhoty",
    garment: "trousers",
    price: 1390,
    tint: "#eadfd8",
    colors: [
      { name: "Béžová", hex: "#c8b79a" },
      { name: "Olivová", hex: "#6a6b47" },
      { name: "Námořní", hex: "#232f4a" },
    ],
    sizes: TROUSER_SIZES,
    description: "Klasické chino kalhoty se zužujícím se střihem a lehce strečovou bavlnou. Sednou do kanceláře i na víkend.",
    details: ["Slim střih se středně vysokým pasem", "Mírný strečový podíl pro pohodlí", "Šikmé přední kapsy", "Zapínání na zip a knoflík"],
    material: "98 % bavlna, 2 % elastan. Praní na 30 °C.",
    image: "/products/chino-kalhoty-slim.png",
  },
  {
    id: "p-010",
    slug: "siroke-kalhoty-pleat",
    name: "Široké kalhoty Pleat",
    category: "kalhoty",
    garment: "trousers",
    price: 1790,
    badge: "Novinka",
    tint: "#e3e6df",
    colors: [
      { name: "Černá", hex: "#1c1c1e" },
      { name: "Antracit", hex: "#4a4b50" },
    ],
    sizes: TROUSER_SIZES,
    description: "Široké kalhoty s předními záševky a vysokým pasem. Elegantní, a přitom pohodlné.",
    details: ["Vysoký pas se záševky", "Široká přímá nohavice", "Skryté zapínání", "Příjemně splývavý materiál"],
    material: "65 % viskóza, 33 % polyamid, 2 % elastan. Praní na 30 °C.",
    image: "/products/siroke-kalhoty-pleat.png",
  },
  {
    id: "p-011",
    slug: "saty-slip-satin",
    name: "Šaty Slip Satin",
    category: "saty",
    garment: "dress",
    price: 1990,
    badge: "Bestseller",
    tint: "#e6dfe3",
    colors: [
      { name: "Šampaň", hex: "#d8c3a5" },
      { name: "Černá", hex: "#1c1c1e" },
      { name: "Smaragd", hex: "#1f5a4a" },
    ],
    sizes: DRESS_SIZES,
    description: "Splývavé midi šaty se saténovým leskem. Skvělé samostatně nebo s pleteným svetrem navrch.",
    details: ["Délka midi", "Úzká ramínka", "Splývavá sukně se zkosením", "Jemně se lesknoucí povrch"],
    material: "100 % recyklovaný polyester, satén. Praní na 30 °C, nežehlit.",
    image: "/products/saty-slip-satin.png",
  },
  {
    id: "p-012",
    slug: "saty-midi-linen",
    name: "Šaty midi Linen",
    category: "saty",
    garment: "dress",
    price: 2290,
    badge: "Novinka",
    tint: "#efe9df",
    colors: [
      { name: "Bílá", hex: "#f3efe6" },
      { name: "Terakota", hex: "#b8613f" },
    ],
    sizes: DRESS_SIZES,
    soldOutSizes: ["XS"],
    description: "Vzdušné midi šaty z lněné směsi. Přirozeně mačkavý materiál vytváří uvolněný, nenucený vzhled.",
    details: ["Midi délka s mírným rozšířením", "Zapínání na knoflíky vpředu", "Skryté boční kapsy", "Pohodlný pas s gumou vzadu"],
    material: "55 % len, 45 % viskóza. Praní na 30 °C.",
    image: "/products/saty-midi-linen.png",
  },
];

export function findProduct(products: readonly Product[], id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function findProductBySlug(products: readonly Product[], slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

export function filterByCategory(products: readonly Product[], id: CategoryId): Product[] {
  return products.filter((product) => product.category === id);
}

export function getRelatedProducts(products: readonly Product[], product: Product, limit = 4): Product[] {
  const sameCategory = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category && p.id !== product.id);
  return [...sameCategory, ...others].slice(0, limit);
}

export function getDiscountPercent(product: Product): number {
  if (!product.compareAtPrice) return 0;
  return Math.round((1 - product.price / product.compareAtPrice) * 100);
}

export const LOW_STOCK_THRESHOLD = 3;

export function totalStock(product: Product): number | undefined {
  return product.stock ? Object.values(product.stock).reduce((sum, qty) => sum + Math.max(0, qty), 0) : undefined;
}