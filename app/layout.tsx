import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import { CatalogProvider } from "@/components/providers/CatalogProvider";
import { getProducts } from "@/lib/catalog-data";
import { SITE } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE.name} – moderní oblečení`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "cs_CZ",
    title: `${SITE.name} – moderní oblečení`,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
};

const THEME_SCRIPT = `try{if(localStorage.getItem("fashionhub-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const products = await getProducts();

  return (
    <html
      lang="cs"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
      </head>
      <body className="flex min-h-full flex-col bg-ivory font-sans text-ink">
        <CatalogProvider products={products}>{children}</CatalogProvider>
      </body>
    </html>
  );
}
