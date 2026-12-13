
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";
import { CategorySeo } from "../lib/seo";

// Refresh the structured product list hourly.
export const revalidate = 3600;

const SEO_DESCRIPTION =
  "Shop AC comforter sets at MuskCrave. Discover lightweight, soft and elegant comforter sets designed for comfortable and stylish everyday living.";

export const metadata: Metadata = {
  title: "AC Comforter Sets Online in India",
  description:
    "Shop AC comforter sets at MuskCrave. Discover lightweight, soft and elegant comforter sets designed for comfortable and stylish everyday living.",

  keywords: [
    "AC comforter set",
    "AC comforter online India",
    "lightweight comforter",
    "comforter set online",
    "MuskCrave AC comforter",
  ],

  alternates: {
    canonical: "/ac-comforter-set",
  },

  openGraph: {
    title: "AC Comforter Sets | MuskCrave",
    description: SEO_DESCRIPTION,
    url: "https://muskcrave.com/ac-comforter-set",
    siteName: "MuskCrave",
    type: "website",
    locale: "en_IN",
  },
};

export default async function ACComforterSetPage() {
  return (
    <>
    <CategorySeo category="ac-comforter-set" name="AC Comforter Sets" path="/ac-comforter-set" description={SEO_DESCRIPTION} />
    <CategoryPage
      category="ac-comforter-set"
      title="AC COMFORTER SET"
      description={
        <>
          ♦ Elevate your everyday comfort with MuskCrave AC Comforter Sets.
          <br />
          ♦ Enjoy a soft, lightweight feel with elegant designs made for relaxed living.
          <br />
          ♦ A beautiful blend of comfort, style and understated luxury for your bedroom.
        </>
      }
    />
    </>
  );
}
