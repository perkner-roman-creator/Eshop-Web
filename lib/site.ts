export const SITE = {
  name: "FashionHub",
  description:
    "Moderní nadčasové oblečení z kvalitních materiálů. Trička, mikiny, svetry, bundy, kalhoty a šaty s dopravou zdarma od 1 500 Kč.",
  freeShippingThreshold: 1500,
  shippingCost: 99,
  returnDays: 30,
  // Příplatek za dobírku. Hodnotu stanoví provozovatel (zatím 0).
  codFee: 0,
} as const;

export type ShippingId = "zasilkovna" | "balikovna" | "ppl";

export interface ShippingMethod {
  id: ShippingId;
  label: string;
  note: string;
  price: number;
  pickup: boolean;
  carrier: string;
}

// Ceny dopravy jsou orientační hodnoty. Provozovatel je musí nastavit podle smlouvy s dopravcem.
export const SHIPPING_METHODS: readonly ShippingMethod[] = [
  { id: "zasilkovna", label: "Zásilkovna – výdejní místo", note: "Odeslání do 24 hodin", price: 69, pickup: true, carrier: "Zásilkovna" },
  { id: "balikovna", label: "Balíkovna – výdejní místo", note: "Odeslání do 24 hodin", price: 65, pickup: true, carrier: "Balíkovna" },
  { id: "ppl", label: "PPL – doručení na adresu", note: "Odeslání do 24 hodin", price: 99, pickup: false, carrier: "PPL" },
];

export function getShippingMethod(id: string): ShippingMethod | undefined {
  return SHIPPING_METHODS.find((method) => method.id === id);
}

export type PaymentMethod = "CARD" | "COD";

export const SHOP = {
  companyName: "[Doplňte obchodní jméno]",
  address: "[Doplňte adresu sídla]",
  companyId: "[Doplňte IČO]",
  email: "[Doplňte e-mail]",
  phone: "[Doplňte telefon]",
  openingHours: "[Doplňte provozní dobu zákaznické podpory]",
} as const;

export const NAV_LINKS = [
  { href: "/products", label: "Obchod" },
  { href: "/kategorie/tricka", label: "Trička" },
  { href: "/kategorie/mikiny", label: "Mikiny" },
  { href: "/kategorie/bundy", label: "Bundy" },
  { href: "/kategorie/saty", label: "Šaty" },
] as const;
