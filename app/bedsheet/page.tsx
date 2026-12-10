
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";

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
};

export default function BedsheetPage() {
  return (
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
  );
}
