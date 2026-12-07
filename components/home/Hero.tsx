import { getImageProps } from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { ArrowRightIcon } from "@/components/ui/icons";
import { buttonClasses } from "@/lib/ui";

const HERO_ALT = "Usměvavá blonďatá modelka v dlouhém velbloudím vlněném kabátu, černém svetru a džínách při procházce noční pražskou ulicí";
const DESKTOP_MEDIA = "(min-width: 1024px)";
const DESKTOP_SIZES = "max(100vw, 1540px)";
const MOBILE_SIZES = "max(100vw, 480px)";

export function Hero() {
  const { props: desktop } = getImageProps({
    src: "/editorial/hero-night-v4-desktop.jpg",
    alt: HERO_ALT,
    width: 3072,
    height: 2048,
    quality: 90,
    sizes: DESKTOP_SIZES,
  });
  const { props: mobile } = getImageProps({
    src: "/editorial/hero-night-v4-mobile.jpg",
    alt: HERO_ALT,
    width: 2048,
    height: 3072,
    quality: 75,
    sizes: MOBILE_SIZES,
  });

  // Hero fotka je nejdůležitější obsah stránky, prohlížeč ji proto začne stahovat hned, každé zařízení jen svou verzi.
  preload(mobile.src, { as: "image", imageSrcSet: mobile.srcSet, imageSizes: MOBILE_SIZES, media: `not all and ${DESKTOP_MEDIA}`, fetchPriority: "high" });
  preload(desktop.src, { as: "image", imageSrcSet: desktop.srcSet, imageSizes: DESKTOP_SIZES, media: DESKTOP_MEDIA, fetchPriority: "high" });

  return (
    <section className="relative isolate overflow-hidden bg-night text-cream">
      <div className="absolute inset-0 -z-10">
        <picture className="block size-full lg:flex lg:justify-end">
          <source media={DESKTOP_MEDIA} srcSet={desktop.srcSet} sizes={DESKTOP_SIZES} />
          <img
            {...mobile}
            alt={HERO_ALT}
            loading="eager"
            fetchPriority="high"
            className="size-full object-cover object-top lg:h-full lg:w-auto lg:max-w-none lg:shrink-0 lg:object-right lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]"
          />
        </picture>
        <div className="absolute inset-0 bg-linear-to-t from-night from-25% via-night/60 via-50% to-transparent sm:from-night/90 sm:via-night/40 lg:bg-linear-to-r lg:from-night/85 lg:via-night/30 lg:to-transparent" />
      </div>

      <div className="mx-auto flex min-h-200 max-w-7xl items-end px-5 pb-10 pt-28 sm:min-h-192 sm:px-8 sm:pb-12 lg:min-h-[max(44rem,45.8vw)] lg:items-center lg:pb-20 lg:pt-20">
        <div className="max-w-xl">
          <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.24em] text-accent-light">Kolekce zima 2026</p>
          <h1
            className="animate-fade-up mt-4 font-display text-4xl leading-[1.04] tracking-tight sm:mt-5 sm:text-6xl xl:text-7xl"
            style={{ animationDelay: "90ms" }}
          >
            Nadčasové oblečení <span className="italic text-accent-light">pro každý den.</span>
          </h1>
          <p className="animate-fade-up mt-4 max-w-md text-base/relaxed text-cream/80 sm:mt-6 sm:text-lg/relaxed" style={{ animationDelay: "180ms" }}>
            Čisté střihy, kvalitní materiály a barvy, které se snadno kombinují. Vyberte si kousky, které vám vydrží víc než jednu sezónu.
          </p>
          <div className="animate-fade-up mt-6 flex flex-wrap gap-3 sm:mt-9 sm:gap-4" style={{ animationDelay: "270ms" }}>
            <Link href="/products" className={buttonClasses("light", "lg")}>
              Prohlédnout kolekci <ArrowRightIcon width={18} height={18} />
            </Link>
            <Link
              href="/kategorie/bundy"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/40 px-8 py-4 text-base font-medium text-cream transition-all duration-300 hover:border-cream hover:bg-cream hover:text-night"
            >
              Bundy
            </Link>
          </div>
        </div>
      </div>

      <p className="absolute bottom-3 right-5 text-[11px] text-cream/55 sm:right-8">Ilustrační fotografie a video vytvořené pomocí AI</p>
    </section>
  );
}
