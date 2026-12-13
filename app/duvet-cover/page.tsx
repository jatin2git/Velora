
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";
import { CategorySeo } from "../lib/seo";

// Refresh the structured product list hourly.
export const revalidate = 3600;

const SEO_DESCRIPTION =
  "Shop premium duvet covers at MuskCrave. Explore elegant designs and comfortable fabrics to refresh your bedroom with style and everyday comfort.";

export const metadata: Metadata = {
  title: "Premium Duvet Covers Online in India",
  description:
    "Shop premium duvet covers at MuskCrave. Explore elegant designs and comfortable fabrics to refresh your bedroom with style and everyday comfort.",

  keywords: [
    "duvet covers",
    "duvet covers online India",
    "buy duvet cover online",
    "designer duvet covers",
    "MuskCrave duvet covers",
  ],

  alternates: {
    canonical: "/duvet-cover",
  },

  openGraph: {
    title: "Duvet Covers | MuskCrave",
    description: SEO_DESCRIPTION,
    url: "https://muskcrave.com/duvet-cover",
    siteName: "MuskCrave",
    type: "website",
    locale: "en_IN",
  },
};

export default async function DuvetCoverPage() {
  return (
    <>
    <CategorySeo category="duvet-cover" name="Duvet Covers" path="/duvet-cover" description={SEO_DESCRIPTION} />
    <CategoryPage
      category="duvet-cover"
      title="DUVET COVER"
      description={
        <>
          ♦ Refresh your bedroom with the elegant duvet cover collection by MuskCrave.
          <br />
          ♦ Discover beautiful designs and comfortable fabrics that complement your bedding.
          <br />
          ♦ Bring together everyday comfort, refined style and timeless elegance.
        </>
      }
    />
    </>
  );
}
