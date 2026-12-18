import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Tajawal } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { site } from "@/lib/site";
import { getCurrentYear } from "@/lib/current-year";

/* ---------- Premium typography (self-hosted, zero layout shift) ---------- */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-tajawal",
  display: "swap",
});

/* ---------- SEO metadata ---------- */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Ashraf Bag House — Premium Bags & Accessories | Carry the Journey",
    template: "%s | Ashraf Bag House",
  },
  description: site.description.en,
  keywords: [
    "premium bags",
    "leather bags Riyadh",
    "women's handbags",
    "men's bags",
    "backpacks",
    "travel duffel",
    "wallets",
    "luxury bags Saudi Arabia",
    "Ashraf Bag House",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Ashraf Bag House — Premium Bags & Accessories | Carry the Journey",
    description: site.description.en,
    url: site.url,
    locale: "en_US",
    alternateLocale: "ar_SA",
    images: [{ url: "/images/hero-1.jpg", width: 1600, height: 900, alt: "Ashraf Bag House premium leather bags" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashraf Bag House — Premium Bags & Accessories",
    description: site.description.en,
    images: ["/images/hero-1.jpg"],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0d0b" },
  ],
};

/* ---------- Pre-paint theme/locale bootstrap (no flash) ---------- */
const bootstrapScript = `(function(){try{var t=localStorage.getItem("abh-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}var l=localStorage.getItem("abh-locale");var loc=l==="ar"?"ar":"en";document.documentElement.lang=loc;document.documentElement.dir=loc==="ar"?"rtl":"ltr";}catch(e){}})();`;

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: site.name,
  alternateName: site.nameAr,
  description: site.description.en,
  url: site.url,
  email: site.email,
  telephone: site.phone,
  image: `${site.url}/images/hero-1.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "King Fahd Road, Al Olaya",
    addressLocality: "Riyadh",
    postalCode: "11543",
    addressCountry: "SA",
  },
  priceRange: "SAR 179 - SAR 1,499",
  sameAs: [site.social.instagram, site.social.tiktok, site.social.x, site.social.facebook],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const year = await getCurrentYear();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} ${tajawal.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer year={year} />
        </Providers>
      </body>
    </html>
  );
}
