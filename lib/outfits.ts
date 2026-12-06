export interface Outfit {
  id: string;
  name: string;
  description: string;
  productIds: string[];
}

export const OUTFITS: Outfit[] = [
  {
    id: "mestsky-vecer",
    name: "Městský večer",
    description: "Teplý svetr, široké kalhoty a prošívaná bunda na zimní procházky.",
    productIds: ["p-005", "p-010", "p-008"],
  },
  {
    id: "vikend",
    name: "Pohodový víkend",
    description: "Mikina, chino kalhoty a lehká bunda na každý den mimo kancelář.",
    productIds: ["p-003", "p-009", "p-007"],
  },
];
