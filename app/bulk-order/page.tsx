
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bulk Orders & Wholesale Home Textiles",
  description:
    "Looking for bulk orders of bedsheets, comforters and home textiles? Contact MuskCrave for bulk order enquiries and product details.",

  keywords: [
    "bulk bedsheet orders",
    "wholesale bedsheets",
    "bulk home textiles",
    "wholesale comforters",
    "MuskCrave bulk orders",
  ],

  alternates: {
    canonical: "/bulk-order",
  },
};

export default function BulkOrderPage() {
  return (
    <main className="min-h-screen bg-[#F5F0E7] px-6 py-20 text-center">
      <h1 className="text-3xl font-serif text-[#42382E]">
        Bulk Orders
      </h1>
      <p className="mt-4 text-sm text-[#746657]">
        For bulk orders and enquiries, please contact MuskCrave.
      </p>
      <a
        href="https://wa.me/919306674303"
        className="mt-7 inline-block bg-[#42382E] px-6 py-3 text-sm text-white"
      >
        Contact Us
      </a>
    </main>
  );
}
