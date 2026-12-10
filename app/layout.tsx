
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./Components/CartContext";
import { OrdersProvider } from "./Components/OrdersContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://muskcrave.com"),

  title: {
    default: "MuskCrave | Premium Bedsheets & Home Furnishings",
    template: "%s | MuskCrave",
  },

  description:
    "Discover premium bedsheets, comforters, duvet covers and pillow covers at MuskCrave. Explore elegant designs and quality home textiles for your bedroom.",

  applicationName: "MuskCrave",

  keywords: [
    "MuskCrave",
    "premium bedsheets",
    "bedsheets online India",
    "comforters",
    "duvet covers",
    "pillow covers",
    "home furnishings",
    "home textiles",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "MuskCrave | Premium Home Textiles",
    description:
      "Explore premium bedsheets, comforters and elegant home textiles at MuskCrave.",
    url: "https://muskcrave.com",
    siteName: "MuskCrave",
    type: "website",
    locale: "en_IN",
  },

  robots: {
    index: true,
    follow: true,
  },

  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <OrdersProvider>
          <CartProvider>{children}</CartProvider>
        </OrdersProvider>
      </body>
    </html>
  );
}
