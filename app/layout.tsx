
import type { Metadata } from "next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./Components/CartContext";
import { OrdersProvider } from "./Components/OrdersContext";
import BackToTop from "../components/ui/BackToTop";
import WhatsAppButton from "../components/ui/WhatsAppButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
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
    "cotton bedsheets",
    "double bed bedsheet",
    "king size bedsheet",
    "comforters online",
    "AC comforter set",
    "duvet covers",
    "pillow covers",
    "home furnishings",
    "home textiles",
    "Panipat bedsheets",
  ],

  category: "Home Textiles",
  creator: "MuskCrave",
  publisher: "MuskCrave",

  openGraph: {
    title: "MuskCrave | Premium Home Textiles",
    description:
      "Explore premium bedsheets, comforters and elegant home textiles at MuskCrave.",
    url: "https://muskcrave.com",
    siteName: "MuskCrave",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/MuskCrave-hero-full.webp",
        alt: "MuskCrave premium bedsheets and comforters",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "MuskCrave | Premium Home Textiles",
    description:
      "Premium bedsheets, comforters, duvet covers and pillow covers online in India.",
    images: ["/MuskCrave-hero-full.webp"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  // Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the code from Google Search Console.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,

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
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <OrdersProvider>
          <CartProvider>
            {children}
            <WhatsAppButton />
            <BackToTop />
          </CartProvider>
        </OrdersProvider>
      </body>
    </html>
  );
}
