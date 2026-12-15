"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";

interface SetOption {
  id: string;
  title: string;
  subtitle: string;
  highlight?: string;
  perPiece?: string;
  badge?: string;
  badgeColor?: string;
  price: number;
  mrp: number;
  includes: string[];
}

const SET_OPTIONS: SetOption[] = [
  {
    id: "only-comforter",
    title: "Only Comforter",
    subtitle: "1 Comforter only",
    price: 1399,
    mrp: 2199,
    includes: ["Comforter"],
  },
  {
    id: "4pc-normal",
    title: "4 Pc set- Normal Bedsheet",
    subtitle: "Comforter + Bedsheet + 2 Pillow Covers",
    highlight: "Complete your bed · ₹500 more than the comforter alone",
    perPiece: "₹474/pc · 4 pieces",
    badge: "POPULAR",
    badgeColor: "bg-blue-100 text-blue-700",
    price: 1899,
    mrp: 3500,
    includes: ["Comforter", "Bedsheet", "Pillow covers"],
  },
  {
    id: "4pc-elastic",
    title: "4 Pc set- Elastic Bedsheet",
    subtitle: "Comforter + Fitted Sheet + 2 Pillow Covers",
    highlight: "Fitted sheet grips the mattress · ₹600 more than the comforter alone",
    perPiece: "₹499/pc · 4 pieces",
    price: 1999,
    mrp: 4500,
    includes: ["Comforter", "Bedsheet", "Pillow covers"],
  },
  {
    id: "6pc-elastic",
    title: "6 Pc Elastic – The Complete Set",
    subtitle: "Comforter + Fitted Sheet + 4 Pillow Covers",
    highlight: "✓ Fitted sheet never slips · only ₹100 more than the 6 Pc",
    perPiece: "₹383/pc · 6 pieces",
    badge: "PREMIUM",
    badgeColor: "bg-amber-100 text-amber-800",
    price: 2299,
    mrp: 5500,
    includes: ["Comforter", "Bedsheet", "Pillow covers"],
  },
];

const BEDSHEET_STYLES = [
  { id: "normal", label: "NORMAL", name: "Normal" },
  { id: "fitted", label: "FITTED", name: "Fitted" },
  { id: "single", label: "SINGLE", name: "Single" },
];

export default function ProductDetails({ product }: { product?: any }) {
  const categorySlug = String(product?.category || "").toLowerCase();
  const productNameLower = String(product?.name || "").toLowerCase();

  const isACComforter =
    categorySlug === "ac-comforter-set" ||
    productNameLower.includes("ac comforter");

  const isBedsheet =
    categorySlug === "bedsheet" || productNameLower.includes("bedsheet");

  // Collect all unique images from product.images and product.image
  const rawImages: string[] = [];
  if (Array.isArray(product?.images)) {
    product.images.forEach((img: string) => {
      if (img && !rawImages.includes(img)) rawImages.push(img);
    });
  }
  if (product?.image && !rawImages.includes(product.image)) {
    rawImages.unshift(product.image);
  }
  const productImages: string[] =
    rawImages.length > 0 ? rawImages : ["/MuskCrave-luxury-bedroom-hero.webp"];

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSet, setSelectedSet] = useState<SetOption>(SET_OPTIONS[0]);
  const [addDuvetCover, setAddDuvetCover] = useState(true);
  const [selectedBedsheetStyle, setSelectedBedsheetStyle] = useState(
    BEDSHEET_STYLES[0]
  );
  const [descOpen, setDescOpen] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState<string | null>(null);

  const duvetPrice = 599;
  const duvetMrp = 999;

  const basePrice = Number(product?.price || 650);
  const baseMrp = Number(product?.mrp || Math.round(basePrice * 2));

  const finalPrice = isACComforter
    ? selectedSet.price + (addDuvetCover ? duvetPrice : 0)
    : basePrice;

  const finalMrp = isACComforter
    ? selectedSet.mrp + (addDuvetCover ? duvetMrp : 0)
    : baseMrp;

  const savePercent =
    finalMrp > finalPrice
      ? Math.round(((finalMrp - finalPrice) / finalMrp) * 100)
      : 0;

  const handlePrevImage = () => {
    setSelectedImage((prev) =>
      prev === 0 ? productImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setSelectedImage((prev) =>
      prev === productImages.length - 1 ? 0 : prev + 1
    );
  };

  const handleCheckPincode = (e: FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setDeliveryMsg(
        "✓ Express Delivery available in 3–5 business days from Panipat."
      );
    } else {
      setDeliveryMsg("Please enter a valid 6-digit Indian pincode.");
    }
  };

  // =========================================================================
  // LAYOUT 1: BEDSHEET & NORMAL CATEGORIES (Multi-Photo + Minimalist Cream UI)
  // =========================================================================
  if (!isACComforter) {
    const descriptionBullets: string[] = product?.description
      ? String(product.description)
          .split(/\n|\.(?=\s+[A-Z0-9])/)
          .map((line: string) => line.trim())
          .filter(Boolean)
      : [
          `${product?.name || "Premium Cotton Double Bedsheet"}.`,
          `Size : ${product?.size || "90x100 inch"}.`,
          "Contain one bedsheet and 2 pillow covers (17x27 inch).",
          "100% fast colors, clear print on the bedsheet.",
          "Use Machine wash with a gentle cycle in cold water or hand wash the product separately. Do not bleach or use strong detergents. Do not soak in water for a long time. Tumble Dry. Dry in shade.",
        ];

    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1C1B18]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* LEFT COLUMN: Multi-Photo Gallery (Same as Comforter Gallery) */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3.5">
              <div className="group relative aspect-square w-full overflow-hidden rounded-2xl bg-[#EFECE6] border border-[#E5E0D6]">
                <img
                  src={productImages[selectedImage] || productImages[0]}
                  alt={`${product?.name || "MuskCrave Bedsheet"} - View ${
                    selectedImage + 1
                  }`}
                  className="w-full h-full object-cover transition-all duration-300"
                />

                {/* Top-Left Discount Pill */}
                {savePercent > 0 && (
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center bg-[#1C1B18] text-white text-[11px] font-bold tracking-wider px-2.5 py-1 rounded-full shadow-xs">
                      SAVE {savePercent}%
                    </span>
                  </div>
                )}

                {/* Top-Right Wishlist Button */}
                <button
                  type="button"
                  onClick={() => setWishlisted(!wishlisted)}
                  aria-label="Add to wishlist"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-sm hover:scale-105 transition"
                >
                  <span
                    className={`text-base leading-none ${
                      wishlisted ? "text-red-500" : "text-stone-700"
                    }`}
                  >
                    {wishlisted ? "♥" : "♡"}
                  </span>
                </button>

                {/* Prev / Next Arrows for Multiple Photos */}
                {productImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1C1B18] flex items-center justify-center shadow-md opacity-90 hover:opacity-100 transition"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1C1B18] flex items-center justify-center shadow-md opacity-90 hover:opacity-100 transition"
                    >
                      ›
                    </button>
                  </>
                )}

                {/* Bottom-Left Photo Counter (e.g. 1 / 5) */}
                <span className="absolute bottom-4 left-4 bg-[#1C1B18]/80 text-white text-xs font-medium px-2.5 py-1 rounded-md">
                  {selectedImage + 1} / {productImages.length}
                </span>
              </div>

              {/* Thumbnail Strip Below Main Image */}
              <div className="grid grid-cols-5 gap-2.5">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                      selectedImage === idx
                        ? "border-[#1C1B18] ring-2 ring-[#1C1B18]/15 opacity-100"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN: Minimalist Title, Price, Style Pills, Black CTA & Description */}
            <div className="lg:col-span-6 lg:pt-2 space-y-6">
              {/* Product Heading */}
              <div className="space-y-3">
                <h1 className="text-2xl sm:text-[32px] font-normal tracking-[0.03em] text-[#1C1B18] uppercase leading-[1.25]">
                  {product?.name ||
                    "SUPER SOFT PULMERIA DESIGN DOUBLE BEDSHEET ( 90*100INCH, KING )"}
                </h1>

                {/* Price & Warm Discount Pill (No Ratings) */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="text-base sm:text-lg font-medium text-[#D95338]">
                    Rs.{" "}
                    {finalPrice.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>

                  {finalMrp > finalPrice && (
                    <>
                      <span className="text-sm sm:text-base text-[#78746C] line-through">
                        Rs.{" "}
                        {finalMrp.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      <span className="bg-[#EAA63B] text-white text-[11px] font-bold tracking-wider px-2.5 py-0.5 rounded-full">
                        {savePercent}% OFF
                      </span>
                    </>
                  )}
                </div>

                <p className="text-xs sm:text-[13px] text-[#57544D]">
                  Taxes included.{" "}
                  <Link
                    href="/shipping-policy"
                    className="underline underline-offset-2 hover:text-black"
                  >
                    Shipping
                  </Link>{" "}
                  calculated at checkout.
                </p>
              </div>

              <hr className="border-[#E5E0D6]" />

              {/* Style Pill Selector (NORMAL / FITTED / SINGLE for Bedsheets) */}
              {isBedsheet && (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#1C1B18]">
                        Style
                      </p>
                      <p className="text-xs text-[#6E6A61] mt-0.5">
                        {selectedBedsheetStyle.name}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {BEDSHEET_STYLES.map((style) => {
                        const active = selectedBedsheetStyle.id === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => setSelectedBedsheetStyle(style)}
                            className={`px-5 py-2 rounded-full text-xs font-medium tracking-wider uppercase transition border ${
                              active
                                ? "bg-[#0F0F0F] text-white border-[#0F0F0F]"
                                : "bg-transparent text-[#1C1B18] border-[#1C1B18] hover:bg-black/5"
                            }`}
                          >
                            {style.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <hr className="border-[#E5E0D6]" />
                </>
              )}

              {/* Quantity Pill + Solid Black Pill ADD TO CART Button */}
              <div className="flex items-center gap-3.5 pt-1">
                <div className="flex items-center justify-between border border-[#1C1B18] rounded-full px-4 py-3 w-32 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                    className="text-base text-[#1C1B18] hover:opacity-60 px-1"
                  >
                    −
                  </button>
                  <span className="text-xs font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label="Increase quantity"
                    className="text-base text-[#1C1B18] hover:opacity-60 px-1"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="flex-1 bg-[#0A0A0A] hover:bg-[#222222] text-white text-xs font-bold tracking-[0.08em] uppercase py-3.5 px-6 rounded-full transition flex items-center justify-center gap-2"
                >
                  <span>
                    ADD TO CART • RS.{" "}
                    {(finalPrice * quantity).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  {finalMrp > finalPrice && (
                    <span className="text-stone-400 line-through font-normal">
                      RS.{" "}
                      {(finalMrp * quantity).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  )}
                </button>
              </div>

              {/* Collapsible Description Accordion */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setDescOpen(!descOpen)}
                  className="w-full flex items-center justify-between py-2 text-left"
                >
                  <span className="text-base font-medium text-[#1C1B18]">
                    Description
                  </span>
                  <span className="text-xs text-[#57544D]">
                    {descOpen ? "⌃" : "⌄"}
                  </span>
                </button>

                {descOpen && (
                  <ul className="mt-3 space-y-2.5 pl-5 list-disc text-sm leading-relaxed text-[#2C2A25]">
                    {descriptionBullets.map((point, index) => (
                      <li key={index}>{point}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Subtle Return & Panipat Quality Note */}
              <div className="pt-2 border-t border-[#E5E0D6] flex flex-wrap items-center gap-6 text-xs text-[#57544D]">
                <span className="flex items-center gap-1.5">
                  <span>↻</span> Free 7 Days Returns
                </span>
                <span className="flex items-center gap-1.5">
                  <span>✓</span> Quality-checked in Panipat
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 2: AC COMFORTER SET (Multi-Set Selector + Winter Add-on)
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* Breadcrumb */}
        <nav className="text-xs text-stone-500 mb-5 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:underline">
            Home
          </Link>
          <span>›</span>
          <Link href="/ac-comforter-set" className="hover:underline">
            AC Comforter Sets
          </Link>
          <span>›</span>
          <span className="text-stone-800 font-medium line-clamp-1">
            {product?.name || "Daisy AC Comforter Set – King Size"}
          </span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: Sticky Multi-Photo Gallery & Assurance */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-stone-200/80 shadow-sm">
              <img
                src={productImages[selectedImage] || productImages[0]}
                alt={product?.name || "MuskCrave Luxury Comforter Set"}
                className="w-full h-full object-cover transition-all duration-300"
              />

              {savePercent > 0 && (
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center bg-stone-900 text-white text-[11px] font-bold tracking-wider px-2.5 py-1 rounded-full shadow">
                    SAVE {savePercent}%
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setWishlisted(!wishlisted)}
                aria-label="Add to wishlist"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-md hover:scale-105 transition"
              >
                <span
                  className={`text-lg leading-none ${
                    wishlisted ? "text-red-500" : "text-stone-700"
                  }`}
                >
                  {wishlisted ? "♥" : "♡"}
                </span>
              </button>

              {productImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-900 flex items-center justify-center shadow-md transition"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-900 flex items-center justify-center shadow-md transition"
                  >
                    ›
                  </button>
                </>
              )}

              <span className="absolute bottom-4 left-4 bg-stone-900/80 text-white text-xs font-medium px-2.5 py-1 rounded-md">
                {selectedImage + 1} / {productImages.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {productImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                    selectedImage === idx
                      ? "border-stone-900 ring-2 ring-stone-900/15"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`View ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="hidden lg:grid grid-cols-3 gap-3 pt-2">
              <div className="bg-white border border-stone-200/80 rounded-xl p-3.5 text-center">
                <p className="text-xs font-semibold text-stone-900">
                  7-Day Returns
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  As per return policy
                </p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-xl p-3.5 text-center">
                <p className="text-xs font-semibold text-stone-900">
                  Free Shipping
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">Across India</p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-xl p-3.5 text-center">
                <p className="text-xs font-semibold text-stone-900">
                  Lifetime Assurance
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Colour &amp; shrinkage, with care
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: AC Comforter Set Selector, Winter Add-On & Quick Overview */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-800 mb-1">
                MUSKCRAVE HOME LUXURY
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-snug">
                {product?.name ||
                  "DAISY AC COMFORTER SET – LIGHTWEIGHT, KING SIZE (90X100 INCHES)"}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 mt-3">
                <span className="inline-flex items-center gap-1 text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full">
                  ✓ Quality-checked in Panipat
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-1 rounded-full">
                  ❄ Best at 14–28°C
                </span>
              </div>
            </div>

            <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-stone-900">
                  ₹{finalPrice.toLocaleString("en-IN")}
                </span>
                <span className="text-base text-stone-400 line-through">
                  ₹{finalMrp.toLocaleString("en-IN")}
                </span>
                <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                  SAVE {savePercent}%
                </span>
              </div>

              <p className="text-xs text-stone-500">
                Inclusive of all taxes · Free shipping all over India
              </p>

              {addDuvetCover && (
                <p className="text-xs text-sky-800 font-medium pt-1">
                  ❄ Includes winter duvet cover at ₹{duvetPrice} (₹{duvetMrp})
                </p>
              )}
            </div>

            {/* STYLE / SET SELECTOR */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-700">
                STYLE:{" "}
                <span className="font-semibold normal-case text-stone-900">
                  {selectedSet.title}
                  {addDuvetCover ? " + Duvet Cover" : ""}
                </span>
              </p>

              <div className="space-y-2.5">
                {SET_OPTIONS.map((option) => {
                  const isSelected = selectedSet.id === option.id;
                  return (
                    <div
                      key={option.id}
                      onClick={() => setSelectedSet(option)}
                      className={`cursor-pointer rounded-xl p-3.5 border-2 transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "border-blue-900 bg-blue-50/30 shadow-sm"
                          : "border-stone-200 bg-white hover:border-stone-300"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-stone-900">
                            {option.title}
                          </span>
                          {option.badge && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${option.badgeColor}`}
                            >
                              {option.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-600">
                          {option.subtitle}
                        </p>
                        {option.highlight && (
                          <p className="text-xs font-medium text-emerald-700">
                            {option.highlight}
                          </p>
                        )}
                        {option.perPiece && (
                          <span className="inline-block text-[11px] bg-amber-50 text-amber-800 border border-amber-200/80 px-2 py-0.5 rounded">
                            {option.perPiece}
                          </span>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-base font-bold text-stone-900">
                          ₹{option.price.toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-stone-400 line-through">
                          ₹{option.mrp.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* WINTER SPECIAL OFFER ADD-ON BOX */}
            <div className="rounded-2xl border-2 border-teal-700/70 bg-teal-50/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-teal-800 text-white text-[10px] font-bold tracking-wider px-3 py-1 rounded-full">
                  ❄ WINTER SPECIAL OFFER – COMPLETE YOUR BED
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  Save ₹400
                </span>
              </div>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={addDuvetCover}
                    onChange={(e) => setAddDuvetCover(e.target.checked)}
                    className="w-5 h-5 rounded accent-teal-800 cursor-pointer"
                  />
                  <div>
                    <p className="text-sm font-bold text-stone-900">
                      Razai Cover / Duvet cover
                    </p>
                    <p className="text-xs text-stone-600">
                      Add the matching Razai / Duvet Cover, same print as your
                      comforter
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-base font-bold text-stone-900">₹599</p>
                  <p className="text-xs text-stone-400 line-through">₹999</p>
                </div>
              </label>

              <div className="pt-2 border-t border-teal-200/70">
                <p className="text-[10px] font-bold tracking-wider uppercase text-stone-500 mb-1.5">
                  YOUR BED INCLUDES
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Comforter",
                    "Bedsheet",
                    "Pillow covers",
                    "Duvet cover",
                  ].map((item) => {
                    const included =
                      selectedSet.includes.includes(item) ||
                      (item === "Duvet cover" && addDuvetCover);
                    return (
                      <span
                        key={item}
                        className={`text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ${
                          included
                            ? "bg-teal-800 text-white"
                            : "bg-white text-stone-500 border border-stone-200"
                        }`}
                      >
                        {included ? "✓" : "+"} {item}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* QUANTITY + ADD TO CART / BUY NOW */}
            <div className="space-y-2.5 pt-1">
              <div className="flex gap-3">
                <div className="flex items-center justify-between border border-stone-300 bg-white rounded-xl px-3 w-28">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-lg font-bold text-stone-600 hover:text-stone-900 px-1"
                  >
                    −
                  </button>
                  <span className="font-bold text-sm">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-lg font-bold text-stone-600 hover:text-stone-900 px-1"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm py-3.5 px-6 rounded-xl shadow-sm transition"
                >
                  Add to Cart · ₹
                  {(finalPrice * quantity).toLocaleString("en-IN")}
                </button>
              </div>

              <button
                type="button"
                className="w-full bg-white hover:bg-stone-50 text-stone-900 border-2 border-stone-900 font-bold text-sm py-3 rounded-xl transition"
              >
                Buy Now — Checkout Instantly
              </button>
            </div>

            {/* PINCODE DELIVERY CHECKER */}
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2.5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-stone-900">
                  CHECK DELIVERY TO YOUR PINCODE
                </p>
                <p className="text-xs text-emerald-700 font-medium mt-0.5">
                  ● Ships directly from MuskCrave unit in Panipat, Haryana
                </p>
              </div>

              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit pincode"
                  className="flex-1 border border-stone-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-blue-700"
                />
                <button
                  type="submit"
                  className="bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold px-5 py-2 rounded-xl transition"
                >
                  Check
                </button>
              </form>
              {deliveryMsg && (
                <p className="text-xs font-medium text-emerald-700">
                  {deliveryMsg}
                </p>
              )}
            </div>

            {/* QUICK OVERVIEW */}
            <div className="pt-2 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                QUICK OVERVIEW
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Fabric</p>
                  <p className="text-xs text-stone-500">
                    Super-soft micro cotton
                  </p>
                </div>
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Comfort</p>
                  <p className="text-xs text-stone-500">170 GSM virgin fill</p>
                </div>
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Size</p>
                  <p className="text-xs text-stone-500">
                    90×100 inch · King / Queen
                  </p>
                </div>
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Weight</p>
                  <p className="text-xs text-stone-500">~2 kg comforter</p>
                </div>
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Design</p>
                  <p className="text-xs text-stone-500">
                    Curated print, matched set
                  </p>
                </div>
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Care</p>
                  <p className="text-xs text-stone-500">Machine washable</p>
                </div>
              </div>
            </div>

            {/* Payment Modes Footer */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] text-stone-500">
              <span>Pay securely via:</span>
              {["UPI", "Credit Card", "Debit Card", "Net Banking"].map(
                (mode) => (
                  <span
                    key={mode}
                    className="bg-white border border-stone-200 px-2 py-0.5 rounded font-medium text-stone-700"
                  >
                    {mode}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}