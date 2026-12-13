import type { Metadata } from "next";
import HomePage from "./HomePage";
import { BUSINESS, JsonLd, SITE_NAME, SITE_URL } from "./lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: "MuskCrave | Buy Premium Bedsheets, Comforters & Duvet Covers Online in India",
  },
  description:
    "Shop premium cotton bedsheets, AC comforter sets, plain comforters, duvet covers and pillow covers online at MuskCrave. Elegant designs from Panipat, free shipping above ₹999.",
  alternates: {
    canonical: "/",
  },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/muskcrave-logo.png`,
  image: `${SITE_URL}/MuskCrave-hero-full.webp`,
  description:
    "Premium home textiles: bedsheets, comforters, AC comforter sets, duvet covers and pillow covers.",
  email: BUSINESS.email,
  telephone: BUSINESS.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: BUSINESS.city,
    addressRegion: BUSINESS.region,
    addressCountry: BUSINESS.country,
  },
  areaServed: "IN",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    contactType: "customer service",
    areaServed: "IN",
    availableLanguage: ["English", "Hindi"],
  },
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: "en-IN",
};

export default function Page() {
  return (
    <>
      <JsonLd data={[organization, website]} />
      <HomePage />
    </>
  );
}
