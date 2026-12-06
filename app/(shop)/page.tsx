import Image from "next/image";
import Link from "next/link";
import { OpenChatButton } from "@/components/chat/OpenChatButton";
import { CategoryStrip, type CategoryItem } from "@/components/home/CategoryStrip";
import { Hero } from "@/components/home/Hero";
import { Newsletter } from "@/components/home/Newsletter";
import { OutfitSection } from "@/components/home/OutfitSection";
import { ProductTabs, type ProductGroup } from "@/components/home/ProductTabs";
import { ArrowRightIcon, ChatIcon, ClockIcon, LeafIcon, ReturnIcon, TruckIcon } from "@/components/ui/icons";
import { CATEGORIES, filterByCategory } from "@/lib/catalog";
import { getProducts } from "@/lib/catalog-data";
import { formatPrice } from "@/lib/format";
import { SITE } from "@/lib/site";
import { buttonClasses } from "@/lib/ui";

const BENEFITS = [
  { icon: TruckIcon, title: "Doprava zdarma", text: `Při nákupu od ${formatPrice(SITE.freeShippingThreshold)}` },
  { icon: ReturnIcon, title: `Vrácení do ${SITE.returnDays} dní`, text: "Bez zbytečných otázek" },
  { icon: ClockIcon, title: "Odeslání do 24 hodin", text: "Objednávky expedujeme rychle" },
  { icon: LeafIcon, title: "Kvalitní materiály", text: "Bavlna, vlna a len" },
];

export default async function Home() {
  const products = await getProducts();

  const categoryItems: CategoryItem[] = CATEGORIES.map((category) => {
    const inCategory = filterByCategory(products, category.id);
    return { id: category.id, name: category.name, tint: category.tint, count: inCategory.length, product: inCategory[0] };
  }).filter((item) => item.product);

  const productGroups: ProductGroup[] = [
    { id: "novinky", label: "Novinky", products: products.filter((product) => product.badge === "Novinka") },
    { id: "bestsellery", label: "Bestsellery", products: products.filter((product) => product.badge === "Bestseller") },
    { id: "slevy", label: "Ve slevě", products: products.filter((product) => product.compareAtPrice) },
  ];

  return (
    <>
      <Hero />

      <section className="border-b border-line bg-paper" aria-label="Naše výhody">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 px-5 py-8 sm:px-8 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sand text-accent">
                <Icon width={22} height={22} />
              </span>
              <p className="text-sm/snug">
                <span className="block font-semibold">{title}</span>
                <span className="text-stone">{text}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <CategoryStrip items={categoryItems} />

      <ProductTabs groups={productGroups} />

      <OutfitSection />

      <section className="mx-4 mt-28 overflow-hidden rounded-4xl bg-night text-cream sm:mx-8 lg:mx-auto lg:max-w-7xl" aria-label="O naší kolekci">
        <div className="grid lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center p-8 sm:p-14 lg:order-1 lg:p-20">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-light">Kvalita na prvním místě</p>
            <h2 className="mt-4 font-display text-4xl/tight tracking-tight sm:text-5xl/tight">
              Střih, který sedí. <span className="italic text-accent-light">Materiál, který vydrží.</span>
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-cream/70">
              Každý kousek vybíráme s důrazem na střih, zpracování a příjemný materiál. Méně kousků, které nosíte rádi a dlouho.
            </p>
            <Link href="/kategorie/bundy" className={`${buttonClasses("light", "lg")} mt-9 self-start`}>
              Objevit bundy <ArrowRightIcon width={18} height={18} />
            </Link>
          </div>
          <div className="relative order-1 aspect-4/5 lg:order-2 lg:aspect-auto lg:min-h-160">
            <Image
              src="/editorial/jacket-3.jpg"
              alt="Muž ve velbloudím vlněném kabátě a krémovém roláku na městské ulici"
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              quality={90}
              className="object-cover object-top"
            />
            <p className="absolute bottom-3 right-4 text-[11px] text-cream/70">Ilustrační fotografie vytvořená pomocí AI</p>
          </div>
        </div>
      </section>

      <Newsletter />

      <section className="mx-auto max-w-7xl px-5 pt-28 sm:px-8" aria-label="Poradce">
        <div className="flex flex-col items-start gap-8 rounded-4xl bg-sand p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between lg:p-16">
          <div className="max-w-xl">
            <span className="grid size-12 place-items-center rounded-full bg-paper text-accent">
              <ChatIcon />
            </span>
            <h2 className="mt-6 font-display text-3xl tracking-tight sm:text-4xl">Nevíte si rady s výběrem?</h2>
            <p className="mt-4 leading-relaxed text-stone">
              Náš online poradce vám pomůže s velikostí, doporučí kousky podle vašeho rozpočtu a odpoví na otázky k dopravě i vrácení zboží.
            </p>
          </div>
          <OpenChatButton className={buttonClasses("primary", "lg")}>
            Zeptat se poradce <ArrowRightIcon width={18} height={18} />
          </OpenChatButton>
        </div>
      </section>
    </>
  );
}
