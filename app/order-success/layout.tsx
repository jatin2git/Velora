import type { Metadata } from "next";

// Private / transactional page: keep it out of search results.
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function OrderSuccessLayout({ children }: { children: React.ReactNode }) {
  return children;
}
