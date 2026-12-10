
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";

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
};

export default function PillowCoversPage() {
  return (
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
  );
}
