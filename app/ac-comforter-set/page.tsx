
import type { Metadata } from "next";
import CategoryPage from "../Components/CategoryPage";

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
};

export default function ACComforterSetPage() {
  return (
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
  );
}
