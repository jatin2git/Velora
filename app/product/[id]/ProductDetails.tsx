"use client";

import React, { useState } from "react";
import {
  Heart,
  CheckCircle2,
  ThermometerSnowflake,
  ShoppingBag,
  Zap,
  Truck,
  RotateCcw,
  ShieldCheck,
  Layers,
  Feather,
  Maximize2,
  Scale,
  Palette,
  Sparkles,
  Check,
  Snowflake,
  Camera,
} from "lucide-react";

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

const PRODUCT_IMAGES = [
  "/MuskCrave-luxury-bedroom-hero.webp",
  "/MuskCrave-hero-full.webp",
  "/MuskCrave-luxury-bedroom-hero.webp",
  "/MuskCrave-hero-full.webp",
  "/MuskCrave-luxury-bedroom-hero.webp",
];

export default function ProductDetails({ product }: { product?: any }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSet, setSelectedSet] = useState<SetOption>(SET_OPTIONS[0]);
  const [addDuvetCover, setAddDuvetCover] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState<string | null>(null);

  const duvetPrice = 599;
  const duvetMrp = 999;

  const finalPrice = selectedSet.price + (addDuvetCover ? duvetPrice : 0);
  const finalMrp = selectedSet.mrp + (addDuvetCover ? duvetMrp : 0);
  const savePercent = Math.round(((finalMrp - finalPrice) / finalMrp) * 100);

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setDeliveryMsg("✓ Express Delivery available in 3–5 business days from Panipat.");
    } else {
      setDeliveryMsg("Please enter a valid 6-digit Indian pincode.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* Breadcrumb */}
        <nav className="text-xs text-stone-500 mb-5 flex items-center gap-2">
          <span>Home</span>
          <span>›</span>
          <span>Bedding</span>
          <span>›</span>
          <span className="text-stone-800 font-medium">
            {product?.name || "Daisy AC Comforter Set – King Size"}
          </span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: Sticky Multi-Photo Gallery & Assurance */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="relative aspect-[4/4] w-full rounded-2xl overflow-hidden bg-white border border-stone-200/80 shadow-sm">
              <img
                src={product?.images?.[selectedImage] || PRODUCT_IMAGES[selectedImage]}
                alt={product?.name || "MuskCrave Luxury Comforter Set"}
                className="w-full h-full object-cover transition-all duration-300"
              />

              {/* Top-Left Discount Badge */}
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center bg-stone-900 text-white text-[11px] font-bold tracking-wider px-2.5 py-1 rounded-full shadow">
                  SAVE {savePercent}%
                </span>
              </div>

              {/* Top-Right Wishlist Button */}
              <button
                onClick={() => setWishlisted(!wishlisted)}
                aria-label="Add to wishlist"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-md hover:scale-105 transition"
              >
                <Heart
                  className={`w-5 h-5 ${
                    wishlisted ? "fill-red-500 text-red-500" : "text-stone-700"
                  }`}
                />
              </button>

              {/* Bottom Image Counter */}
              <span className="absolute bottom-4 left-4 bg-stone-900/80 text-white text-xs font-medium px-2.5 py-1 rounded-md">
                {selectedImage + 1} / {PRODUCT_IMAGES.length}
              </span>

              {/* Real Customer Photos Pill */}
              <a
                href="#customer-reviews"
                className="absolute bottom-4 right-4 bg-white/95 backdrop-blur border border-stone-200 rounded-full px-3.5 py-1.5 flex items-center gap-2 shadow-md hover:bg-stone-50 transition"
              >
                <Camera className="w-4 h-4 text-amber-700" />
                <div className="text-left leading-tight">
                  <p className="text-[11px] font-semibold text-stone-900">
                    See photos from real customers
                  </p>
                  <p className="text-[10px] text-stone-500">
                    Real homes, not studio shots ↓
                  </p>
                </div>
              </a>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-5 gap-2.5">
              {PRODUCT_IMAGES.map((img, idx) => (
                <button
                  key={idx}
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

            {/* 3 Trust Pillars (Desktop below gallery) */}
            <div className="hidden lg:grid grid-cols-3 gap-3 pt-2">
              <div className="bg-white border border-stone-200/80 rounded-xl p-3.5 text-center">
                <RotateCcw className="w-5 h-5 mx-auto text-blue-600 mb-1.5" />
                <p className="text-xs font-semibold text-stone-900">7-Day Returns</p>
                <p className="text-[11px] text-stone-500">As per return policy</p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-xl p-3.5 text-center">
                <Truck className="w-5 h-5 mx-auto text-amber-600 mb-1.5" />
                <p className="text-xs font-semibold text-stone-900">Free Shipping</p>
                <p className="text-[11px] text-stone-500">Across India</p>
              </div>
              <div className="bg-white border border-stone-200/80 rounded-xl p-3.5 text-center">
                <ShieldCheck className="w-5 h-5 mx-auto text-emerald-600 mb-1.5" />
                <p className="text-xs font-semibold text-stone-900">
                  Lifetime Assurance
                </p>
                <p className="text-[11px] text-stone-500">
                  Colour & shrinkage, with care
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Product Details, Set Selector, Add-ons & Specs */}
          <div className="lg:col-span-6 space-y-5">
            {/* Title & Trust Pills */}
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-800 mb-1">
                MUSKCRAVE HOME LUXURY
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-snug">
                {product?.name ||
                  "DAISY AC COMFORTER SET – LIGHTWEIGHT, KING SIZE (90X100 INCHES)"}
              </h1>

              {/* Feature Pills */}
              <div className="flex flex-wrap items-center gap-2.5 mt-3">
                <span className="inline-flex items-center gap-1 text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Quality-checked in Panipat
                </span>

                <span className="inline-flex items-center gap-1 text-xs font-medium bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-1 rounded-full">
                  <ThermometerSnowflake className="w-3.5 h-3.5 text-sky-600" />
                  Best at 14–28°C
                </span>
              </div>
            </div>

            {/* Pricing Box */}
            <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-5 shadow-sm space-y-2.5">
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
                <p className="text-xs text-sky-800 font-medium flex items-center gap-1.5 pt-1">
                  <Snowflake className="w-3.5 h-3.5 text-sky-600" />
                  Includes winter duvet cover at ₹{duvetPrice} (₹{duvetMrp})
                </p>
              )}
            </div>

            {/* STYLE / SET SELECTOR */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  STYLE:{" "}
                  <span className="font-semibold normal-case text-stone-900">
                    {selectedSet.title}
                    {addDuvetCover ? " + Duvet Cover" : ""}
                  </span>
                </p>
              </div>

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
                        <p className="text-xs text-stone-600">{option.subtitle}</p>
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
                  <Snowflake className="w-3 h-3" />
                  WINTER SPECIAL OFFER – COMPLETE YOUR BED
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

              {/* YOUR BED Visual Pills */}
              <div className="pt-2 border-t border-teal-200/70">
                <p className="text-[10px] font-bold tracking-wider uppercase text-stone-500 mb-1.5">
                  YOUR BED INCLUDES
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {["Comforter", "Bedsheet", "Pillow covers", "Duvet cover"].map(
                    (item) => {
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
                          {included ? <Check className="w-3 h-3" /> : "+"}
                          {item}
                        </span>
                      );
                    }
                  )}
                </div>
              </div>
            </div>

            {/* QUANTITY + ADD TO CART / BUY NOW */}
            <div className="space-y-2.5 pt-1">
              <div className="flex gap-3">
                <div className="flex items-center justify-between border border-stone-300 bg-white rounded-xl px-3 w-28">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-lg font-bold text-stone-600 hover:text-stone-900 px-1"
                  >
                    −
                  </button>
                  <span className="font-bold text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-lg font-bold text-stone-600 hover:text-stone-900 px-1"
                  >
                    +
                  </button>
                </div>

                <button className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm py-3.5 px-6 rounded-xl shadow-sm flex items-center justify-center gap-2 transition">
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart · ₹
                  {(finalPrice * quantity).toLocaleString("en-IN")}
                </button>
              </div>

              <button className="w-full bg-white hover:bg-stone-50 text-stone-900 border-2 border-stone-900 font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition">
                <Zap className="w-4 h-4 text-amber-600" />
                Buy Now — Checkout Instantly
              </button>
            </div>

            {/* PINCODE DELIVERY CHECKER */}
            <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <Truck className="w-5 h-5 text-blue-700 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-stone-900">
                    CHECK DELIVERY TO YOUR PINCODE
                  </p>
                  <p className="text-xs text-emerald-700 font-medium">
                    ● Ships directly from MuskCrave unit in Panipat, Haryana
                  </p>
                </div>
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

            {/* QUICK OVERVIEW (6 Icon Spec Cards) */}
            <div className="pt-2 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                QUICK OVERVIEW
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bg-white border border-stone-200/80 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700 shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">Fabric</p>
                    <p className="text-xs text-stone-500">
                      Super-soft micro cotton
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-stone-200/80 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-sky-50 flex items-center justify-center text-sky-700 shrink-0">
                    <Feather className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">Comfort</p>
                    <p className="text-xs text-stone-500">170 GSM virgin fill</p>
                  </div>
                </div>

                <div className="bg-white border border-stone-200/80 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700 shrink-0">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">Size</p>
                    <p className="text-xs text-stone-500">
                      90×100 inch · King / Queen
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-stone-200/80 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-700 shrink-0">
                    <Scale className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">Weight</p>
                    <p className="text-xs text-stone-500">~2 kg comforter</p>
                  </div>
                </div>

                <div className="bg-white border border-stone-200/80 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center text-rose-700 shrink-0">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">Design</p>
                    <p className="text-xs text-stone-500">
                      Curated print, matched set
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-stone-200/80 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center text-teal-700 shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">Care</p>
                    <p className="text-xs text-stone-500">Machine washable</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Modes Footer (Without EMI) */}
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