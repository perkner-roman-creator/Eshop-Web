import { z } from "zod";
import { getShippingMethod } from "@/lib/site";

export const customerSchema = z.object({
  email: z.string().trim().pipe(z.email("Zadejte platný e-mail.")),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d ]{9,16}$/, "Zadejte platné telefonní číslo."),
  firstName: z.string().trim().min(2, "Zadejte jméno.").max(60, "Jméno je příliš dlouhé."),
  lastName: z.string().trim().min(2, "Zadejte příjmení.").max(60, "Příjmení je příliš dlouhé."),
  street: z.string().trim().min(3, "Zadejte ulici a číslo popisné.").max(120, "Adresa je příliš dlouhá."),
  city: z.string().trim().min(2, "Zadejte město.").max(80, "Název města je příliš dlouhý."),
  postalCode: z.string().trim().regex(/^\d{3} ?\d{2}$/, "Zadejte PSČ ve tvaru 123 45."),
  note: z.string().trim().max(500, "Poznámka může mít nejvýše 500 znaků.").optional(),
});

export const orderItemSchema = z.object({
  productId: z.string(),
  color: z.string(),
  size: z.string(),
  quantity: z.number().int().min(1).max(10),
});

export const SHIPPING_IDS = ["zasilkovna", "balikovna", "ppl"] as const;

export const orderSchema = customerSchema
  .extend({
    items: z.array(orderItemSchema).min(1, "Košík je prázdný.").max(30),
    shippingId: z.enum(SHIPPING_IDS, "Vyberte způsob dopravy."),
    pickupPoint: z.string().trim().max(120, "Název výdejního místa je příliš dlouhý.").optional(),
    paymentMethod: z.enum(["CARD", "COD"], "Vyberte způsob platby."),
    discountCode: z.string().trim().max(40).optional(),
  })
  .superRefine((value, ctx) => {
    const method = getShippingMethod(value.shippingId);
    if (method?.pickup && !value.pickupPoint) {
      ctx.addIssue({ code: "custom", path: ["pickupPoint"], message: "Zadejte výdejní místo." });
    }
  });

export type CustomerFields = z.infer<typeof customerSchema>;
export type OrderInput = z.infer<typeof orderSchema>;

export const subscribeSchema = z.object({
  email: z.string().trim().pipe(z.email("Zadejte platný e-mail.")),
  consent: z.literal(true, "Pro odběr novinek je potřeba souhlas."),
});

export const reviewSchema = z.object({
  slug: z.string().min(1),
  author: z.string().trim().min(2, "Zadejte své jméno.").max(40, "Jméno je příliš dlouhé."),
  rating: z.number().int().min(1, "Vyberte hodnocení.").max(5),
  title: z.string().trim().max(80, "Nadpis je příliš dlouhý.").optional(),
  body: z.string().trim().min(10, "Napište alespoň 10 znaků.").max(1000, "Recenze může mít nejvýše 1000 znaků."),
});
