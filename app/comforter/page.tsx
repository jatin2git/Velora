
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";
import { CategorySeo } from "../lib/seo";

// Refresh the structured product list hourly.
export const revalidate = 3600;

const SEO_DESCRIPTION =
  "Shop comfortable plain comforters at MuskCrave. Explore soft, cozy and elegant comforters designed to bring everyday comfort and style to your bedroom.";

export const metadata: Metadata = {
  title: "Plain Comforters Online in India",
  description:
    "Shop comfortable plain comforters at MuskCrave. Explore soft, cozy and elegant comforters designed to bring everyday comfort and style to your bedroom.",

  keywords: [
    "plain comforter",
    "comforters online India",
    "buy comforter online",
    "soft comforters",
    "MuskCrave comforters",
  ],

  alternates: {
    canonical: "/comforter",
  },

  openGraph: {
    title: "Plain Comforters | MuskCrave",
    description: SEO_DESCRIPTION,
    url: "https://muskcrave.com/comforter",
    siteName: "MuskCrave",
    type: "website",
    locale: "en_IN",
  },
};

export default async function ComforterPage() {
  return (
    <>
    <CategorySeo category="comforter" name="Plain Comforters" path="/comforter" description={SEO_DESCRIPTION} />
    <CategoryPage
      category="comforter"
      title="PLAIN COMFORTER"
      description={
        <>
          ♦ Enjoy cozy comfort with MuskCrave's thoughtfully selected comforters.
          <br />
          ♦ Discover a soft, comfortable feel with warmth for your everyday relaxation.
          <br />
          ♦ Bring effortless comfort and timeless elegance to your bedroom.
        </>
      }
    />
    </>
  );
}
