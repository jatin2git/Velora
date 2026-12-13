
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";
import { CategorySeo } from "../lib/seo";

// Refresh the structured product list hourly.
export const revalidate = 3600;

const SEO_DESCRIPTION =
  "Shop premium bedsheets online at MuskCrave. Explore elegant designs, soft fabrics and beautiful bedsheets to bring comfort and style to your bedroom.";

export const metadata: Metadata = {
  title: "Premium Bedsheets Online in India",
  description:
    "Shop premium bedsheets online at MuskCrave. Explore elegant designs, soft fabrics and beautiful bedsheets to bring comfort and style to your bedroom.",

  keywords: [
    "premium bedsheets",
    "bedsheets online India",
    "buy bedsheets online",
    "designer bedsheets",
    "MuskCrave bedsheets",
  ],

  alternates: {
    canonical: "/bedsheet",
  },

  openGraph: {
    title: "Bedsheets | MuskCrave",
    description: SEO_DESCRIPTION,
    url: "https://muskcrave.com/bedsheet",
    siteName: "MuskCrave",
    type: "website",
    locale: "en_IN",
  },
};

export default async function BedsheetPage() {
  return (
    <>
    <CategorySeo category="bedsheet" name="Bedsheets" path="/bedsheet" description={SEO_DESCRIPTION} />
    <CategoryPage
      category="bedsheet"
      title="BEDSHEET"
      description={
        <>
          ♦ Experience the art of beautiful sleep with MuskCrave.
          <br />
          ♦ Discover thoughtfully selected bedsheets that blend softness and elegance.
          <br />
          ♦ Bring timeless luxury and everyday comfort to your bedroom.
        </>
      }
    />
    </>
  );
}
