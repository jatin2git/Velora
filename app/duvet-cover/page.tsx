
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";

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
};

export default function DuvetCoverPage() {
  return (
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
  );
}
