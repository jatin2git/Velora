
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";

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
};

export default function ComforterPage() {
  return (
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
  );
}
