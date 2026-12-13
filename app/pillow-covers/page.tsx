
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";
import { CategorySeo } from "../lib/seo";

// Refresh the structured product list hourly.
export const revalidate = 3600;

const SEO_DESCRIPTION =
  "Shop premium pillow covers at MuskCrave. Explore elegant designs and soft, comfortable pillow covers to complement your bedroom and bedding.";

export const metadata: Metadata = {
  title: "Premium Pillow Covers Online in India",
  description:
    "Shop premium pillow covers at MuskCrave. Explore elegant designs and soft, comfortable pillow covers to complement your bedroom and bedding.",

  keywords: [
    "pillow covers",
    "pillow covers online India",
    "designer pillow covers",
    "decorative pillow covers",
    "MuskCrave pillow covers",
  ],

  alternates: {
    canonical: "/pillow-covers",
  },

  openGraph: {
    title: "Pillow Covers | MuskCrave",
    description: SEO_DESCRIPTION,
    url: "https://muskcrave.com/pillow-covers",
    siteName: "MuskCrave",
    type: "website",
    locale: "en_IN",
  },
};

export default async function PillowCoversPage() {
  return (
    <>
    <CategorySeo category="pillow-covers" name="Pillow Covers" path="/pillow-covers" description={SEO_DESCRIPTION} />
    <CategoryPage
      category="pillow-covers"
      title="PILLOW COVER"
      description={
        <>
          ♦ Add a touch of elegance to your bedroom with MuskCrave Pillow Covers.
          <br />
          ♦ Discover beautiful designs and a soft, comfortable feel for your everyday relaxation.
          <br />
          ♦ Complete your bedding with details that bring comfort and timeless style.
        </>
      }
    />
    </>
  );
}
