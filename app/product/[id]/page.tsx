"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Header from "../../Components/Header";
import { Product, SetOption } from "../../data/products";
import { useCart } from "../../Components/CartContext";
import { supabase } from "../../lib/supabase";

interface ComforterSetCard extends SetOption {
  subtitle: string;
  highlight?: string;
  perPiece?: string;
  badge?: string;
  badgeColor?: string;
  includes: string[];
}

type ProductWithDuvet = Product & {
  duvetCoverPrice?: number | null;
  duvetCoverMrp?: number | null;
};

const DEFAULT_COMFORTER_SETS: ComforterSetCard[] = [
  {
    id: "only-comforter",
    name: "Only Comforter",
    subtitle: "1 Comforter only",
    price: 1399,
    mrp: 2199,
    includes: ["Comforter"],
  },
  {
    id: "4pc-normal",
    name: "4 Pc set- Normal Bedsheet",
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
    name: "4 Pc set- Elastic Bedsheet",
    subtitle: "Comforter + Fitted Sheet + 2 Pillow Covers",
    highlight:
      "Fitted sheet grips the mattress · ₹600 more than the comforter alone",
    perPiece: "₹499/pc · 4 pieces",
    price: 1999,
    mrp: 4500,
    includes: ["Comforter", "Bedsheet", "Pillow covers"],
  },
  {
    id: "6pc-elastic",
    name: "6 Pc Elastic – The Complete Set",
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

function mapOptionToCard(opt: SetOption): ComforterSetCard {
  const idLower = String(opt.id || "").toLowerCase();
  const nameLower = String(opt.name || "").toLowerCase();

  let subtitle = opt.name;
  let badge: string | undefined;
  let badgeColor: string | undefined;
  let includes: string[] = ["Comforter"];

  if (nameLower.includes("6 pc") || idLower.includes("6pc")) {
    includes = ["Comforter", "Bedsheet", "Pillow covers"];
    subtitle =
      nameLower.includes("complete") ||
      nameLower.includes("fitted") ||
      nameLower.includes("elastic")
        ? "Comforter + Fitted Sheet + 4 Pillow Covers"
        : "Comforter + Bedsheet + 4 Pillow Covers";
    badge = "PREMIUM";
    badgeColor = "bg-amber-100 text-amber-800";
  } else if (nameLower.includes("4 pc") || idLower.includes("4pc")) {
    includes = ["Comforter", "Bedsheet", "Pillow covers"];
    if (nameLower.includes("elastic") || nameLower.includes("fitted") || idLower.includes("elastic")) {
      subtitle = "Comforter + Fitted Sheet + 2 Pillow Covers";
    } else {
      subtitle = "Comforter + Bedsheet + 2 Pillow Covers";
      badge = "POPULAR";
      badgeColor = "bg-blue-100 text-blue-700";
    }
  } else if (
    nameLower.includes("only") ||
    idLower === "only-comforter"
  ) {
    subtitle = "1 Comforter only";
  } else if (nameLower.includes("elastic") || nameLower.includes("fitted")) {
    includes = ["Comforter", "Bedsheet", "Pillow covers"];
    subtitle = "Comforter + Fitted Bedsheet + 2 Pillow Covers";
  } else if (nameLower.includes("bedsheet")) {
    includes = ["Comforter", "Bedsheet", "Pillow covers"];
    subtitle = "Comforter + Bedsheet + 2 Pillow Covers";
  }

  return {
    ...opt,
    subtitle,
    badge,
    badgeColor,
    includes,
  };
}

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<ProductWithDuvet | null>(null);
  const [selectedSet, setSelectedSet] = useState<ComforterSetCard | null>(null);
  const [selectedBedsheetOption, setSelectedBedsheetOption] =
    useState<SetOption | null>(null);
  const [addDuvetCover, setAddDuvetCover] = useState(false);

  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [descOpen, setDescOpen] = useState(true);
  const [zoomImage, setZoomImage] = useState("");

  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      const productId = Number(params?.id);

      if (!Number.isFinite(productId)) {
        setProduct(null);
        setSelectedSet(null);
        setSelectedBedsheetOption(null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .eq("is_active", true)
        .maybeSingle();

      if (error) {
        console.error("Product loading error:", error.message);
        setProduct(null);
        setSelectedSet(null);
        setSelectedBedsheetOption(null);
      } else if (data) {
        const setOptions: SetOption[] = Array.isArray(data.set_options)
          ? data.set_options
              .filter((option: any) => option && option.name && Number(option.price) > 0)
              .map((option: any, index: number) => ({
                id: String(option.id || `opt-${index}`),
                name: String(option.name),
                mrp: Number(option.mrp) || 0,
                price: Number(option.price) || 0,
              }))
          : [];

        const formattedProduct: ProductWithDuvet = {
          id: Number(data.id),
          name: data.name,
          category: data.category,
          image: data.image || data.images?.[0] || "",
          images: data.images || (data.image ? [data.image] : []),
          price: Number(data.price || 0),
          mrp: data.mrp ? Number(data.mrp) : null,
          duvetCoverPrice:
            data.duvet_cover_price !== null &&
            data.duvet_cover_price !== undefined
              ? Number(data.duvet_cover_price)
              : null,
          duvetCoverMrp:
            data.duvet_cover_mrp !== null &&
            data.duvet_cover_mrp !== undefined
              ? Number(data.duvet_cover_mrp)
              : null,
          fabric: data.fabric || "",
          size: data.size || "",
          color: data.color || "",
          description: data.description || "",
          stock: Number(data.stock || 0),
          setOptions,
        };

        setProduct(formattedProduct);
        setSelectedImageIndex(0);
        setAddDuvetCover(false);
      } else {
        setProduct(null);
      }

      setLoading(false);
    }

    loadProduct();
  }, [params?.id]);

  useEffect(() => {
    if (!product) return;

    const categorySlug = String(product.category || "").toLowerCase();
    const isAC =
      categorySlug === "ac-comforter-set" ||
      String(product.name || "").toLowerCase().includes("ac comforter");

    if (isAC) {
      if (product.setOptions && product.setOptions.length > 0) {
        const mappedFromDb: ComforterSetCard[] =
          product.setOptions.map(mapOptionToCard);
        setSelectedSet(mappedFromDb[0]);
      } else {
        setSelectedSet(null);
      }
      setSelectedBedsheetOption(null);
    } else {
      setSelectedSet(null);
      if (product.setOptions && product.setOptions.length > 0) {
        setSelectedBedsheetOption(product.setOptions[0]);
      } else {
        setSelectedBedsheetOption(null);
      }
    }
  }, [product]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] text-[#1C1B18]">
        <Header />
        <div
          className="mx-auto grid max-w-[1440px] gap-8 px-4 py-8 sm:px-8 md:grid-cols-2 md:gap-12 md:py-12"
          aria-busy="true"
          aria-label="Loading product"
        >
          <div className="skeleton aspect-square rounded-xl bg-stone-200/70 animate-pulse" />
          <div className="space-y-4 pt-2">
            <div className="h-3 w-1/4 rounded-full bg-stone-200 animate-pulse" />
            <div className="h-8 w-3/4 rounded-full bg-stone-200 animate-pulse" />
            <div className="h-6 w-1/3 rounded-full bg-stone-200 animate-pulse" />
            <div className="space-y-2 pt-4">
              <div className="h-3 w-full rounded-full bg-stone-200 animate-pulse" />
              <div className="h-3 w-11/12 rounded-full bg-stone-200 animate-pulse" />
              <div className="h-3 w-4/5 rounded-full bg-stone-200 animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] text-[#1C1B18]">
        <Header />
        <section className="flex min-h-[60vh] items-center justify-center px-6 text-center">
          <div>
            <p className="text-xs tracking-[0.35em] text-[#a17a43]">
              MUSKCRAVE
            </p>
            <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
              Product Not Found
            </h1>
            <p className="mt-4 text-sm text-[#81786d]">
              This product is unavailable at the moment.
            </p>
            <Link
              href="/"
              className="mt-8 inline-block bg-[#292820] px-8 py-4 text-sm text-white transition hover:bg-[#a17a43]"
            >
              Back to Home
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const categorySlug = String(product.category || "").toLowerCase();
  const productNameLower = String(product.name || "").toLowerCase();

  const isACComforter =
    categorySlug === "ac-comforter-set" ||
    productNameLower.includes("ac comforter");

  const hasOptionalVariants =
    !isACComforter &&
    Array.isArray(product.setOptions) &&
    product.setOptions.length > 0;

  const rawImages: string[] = [];
  if (Array.isArray(product.images)) {
    product.images.forEach((img) => {
      if (img && !rawImages.includes(img)) rawImages.push(img);
    });
  }
  if (product.image && !rawImages.includes(product.image)) {
    rawImages.unshift(product.image);
  }
  const productImages =
    rawImages.length > 0 ? rawImages : ["/MuskCrave-luxury-bedroom-hero.webp"];

  const comforterOptionsList: ComforterSetCard[] =
    product.setOptions && product.setOptions.length > 0
      ? product.setOptions.map(mapOptionToCard)
      : [];

  // Show Duvet Cover Add-on ONLY when admin panel has a price > 0 saved in Supabase
  const duvetPrice = Number(product.duvetCoverPrice || 0);
  const duvetMrp = Number(product.duvetCoverMrp || 0);
  const showDuvetAddon = isACComforter && duvetPrice > 0;

  const sellingPrice = isACComforter
    ? Number(selectedSet?.price ?? product.price ?? 0) +
      (showDuvetAddon && addDuvetCover ? duvetPrice : 0)
    : selectedBedsheetOption && Number(selectedBedsheetOption.price) > 0
      ? Number(selectedBedsheetOption.price)
      : Number(product.price ?? 0);

  const mrp = isACComforter
    ? Number(selectedSet?.mrp ?? product.mrp ?? 0) +
      (showDuvetAddon && addDuvetCover ? duvetMrp : 0)
    : selectedBedsheetOption && Number(selectedBedsheetOption.mrp) > 0
      ? Number(selectedBedsheetOption.mrp)
      : Number(product.mrp ?? 0);

  const hasDiscount = mrp > sellingPrice && mrp > 0;
  const discountPercentage = hasDiscount
    ? Math.round(((mrp - sellingPrice) / mrp) * 100)
    : 0;

  const canPurchase = product.stock > 0;

  const buildCartOption = (): SetOption | undefined => {
    if (isACComforter && selectedSet) {
      return {
        id:
          showDuvetAddon && addDuvetCover
            ? `${selectedSet.id}-with-duvet`
            : selectedSet.id,
        name:
          showDuvetAddon && addDuvetCover
            ? `${selectedSet.name} + Duvet Cover`
            : selectedSet.name,
        price: sellingPrice,
        mrp: mrp,
      };
    }

    if (hasOptionalVariants && selectedBedsheetOption) {
      return {
        id: selectedBedsheetOption.id,
        name: selectedBedsheetOption.name,
        price: sellingPrice,
        mrp: mrp,
      };
    }

    return undefined;
  };

  const handleAddToCart = () => {
    if (!canPurchase) return;
    const option = buildCartOption();

    for (let i = 0; i < quantity; i++) {
      addToCart(product, option);
    }

    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (!canPurchase) return;
    const option = buildCartOption();

    for (let i = 0; i < quantity; i++) {
      addToCart(product, option);
    }

    router.push("/checkout");
  };

  const handlePrevImage = () => {
    setSelectedImageIndex((prev) =>
      prev === 0 ? productImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) =>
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

  const renderFooter = () => (
    <footer className="border-t border-[#494438] bg-[#292820] text-[#f5f3ed]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:px-12">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="font-serif text-3xl tracking-[0.2em] transition hover:opacity-70"
            >
              MuskCrave
            </Link>

            <p className="mt-2 text-[8px] tracking-[0.4em] text-[#d0c5b2]">
              THE ART OF TEXTILES
            </p>

            <p className="mt-5 max-w-md text-sm leading-7 text-[#ded8cc]">
              Thoughtfully selected home textiles designed to bring comfort,
              softness and timeless elegance into everyday living.
            </p>
          </div>

          <div>
            <p className="text-[9px] tracking-[0.3em] text-[#d0c5b2]">
              EXPLORE
            </p>

            <div className="mt-5 space-y-3 text-sm text-[#ded8cc]">
              <Link href="/" className="block transition hover:text-white">
                Home
              </Link>
              <Link
                href="/bedsheet"
                className="block transition hover:text-white"
              >
                Bedsheets
              </Link>
              <Link
                href="/pillow-covers"
                className="block transition hover:text-white"
              >
                Pillow Covers
              </Link>
              <Link
                href="/comforter"
                className="block transition hover:text-white"
              >
                Plain Comforter
              </Link>
              <Link
                href="/ac-comforter-set"
                className="block transition hover:text-white"
              >
                AC Comforter Set
              </Link>
              <Link
                href="/duvet-cover"
                className="block transition hover:text-white"
              >
                Duvet Cover
              </Link>
            </div>
          </div>

          <div>
            <p className="text-[9px] tracking-[0.3em] text-[#d0c5b2]">
              CUSTOMER CARE
            </p>

            <div className="mt-5 space-y-3 text-sm text-[#ded8cc]">
              <Link
                href="/contact"
                className="block transition hover:text-white"
              >
                Contact Us
              </Link>
              <p>Shipping Information</p>
              <p>Returns &amp; Refunds</p>
              <p>Privacy Policy</p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#514c40] pt-6 text-center">
          <p className="text-[9px] tracking-[0.2em] text-[#d0c5b2]">
            © 2026 MuskCrave. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>
    </footer>
  );

  if (!isACComforter) {
    const descriptionBullets: string[] = product.description
      ? String(product.description)
          .split(/\n|\.(?=\s+[A-Z0-9])/)
          .map((line) => line.trim())
          .filter(Boolean)
      : [
          `${product.name}.`,
          product.size ? `Size : ${product.size}.` : "Size : 90x100 inch.",
          product.fabric
            ? `Fabric : ${product.fabric}.`
            : "Soft breathable cotton blend.",
          "100% fast colors, clear print.",
          "Machine wash with a gentle cycle in cold water or hand wash separately. Do not bleach. Dry in shade.",
        ];

    return (
      <main className="min-h-screen bg-[#FAF7F2] text-[#1C1B18]">
        <Header />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3.5">
              <div className="group relative aspect-square w-full overflow-hidden rounded-2xl bg-[#EFECE6] border border-[#E5E0D6]">
                <img
                  src={productImages[selectedImageIndex] || productImages[0]}
                  alt={`${product.name} - View ${selectedImageIndex + 1}`}
                  onClick={() =>
                    setZoomImage(
                      productImages[selectedImageIndex] || productImages[0]
                    )
                  }
                  className="w-full h-full object-cover cursor-zoom-in transition-all duration-300"
                />

                {hasDiscount && (
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center bg-[#1C1B18] text-white text-[11px] font-bold tracking-wider px-2.5 py-1 rounded-full">
                      SAVE {discountPercentage}%
                    </span>
                  </div>
                )}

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

                {productImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1C1B18] flex items-center justify-center shadow-md transition"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1C1B18] flex items-center justify-center shadow-md transition"
                    >
                      ›
                    </button>
                  </>
                )}

                <span className="absolute bottom-4 left-4 bg-[#1C1B18]/80 text-white text-xs font-medium px-2.5 py-1 rounded-md">
                  {selectedImageIndex + 1} / {productImages.length}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                      selectedImageIndex === idx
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

            <div className="lg:col-span-6 lg:pt-2 space-y-6">
              <div className="space-y-3">
                <h1 className="text-2xl sm:text-[32px] font-normal tracking-[0.03em] text-[#1C1B18] uppercase leading-[1.25]">
                  {product.name}
                </h1>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="text-base sm:text-lg font-medium text-[#D95338]">
                    Rs.{" "}
                    {sellingPrice.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>

                  {hasDiscount && (
                    <>
                      <span className="text-sm sm:text-base text-[#78746C] line-through">
                        Rs.{" "}
                        {mrp.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      <span className="bg-[#EAA63B] text-white text-[11px] font-bold tracking-wider px-2.5 py-0.5 rounded-full">
                        {discountPercentage}% OFF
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

              {hasOptionalVariants && product.setOptions && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[#1C1B18]">
                        Style
                      </p>
                      <p className="text-xs text-[#6E6A61] mt-0.5">
                        {selectedBedsheetOption?.name}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {product.setOptions.map((opt) => {
                        const active = selectedBedsheetOption?.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedBedsheetOption(opt);
                              setAdded(false);
                            }}
                            className={`px-4 py-2 rounded-full text-xs font-medium tracking-wider uppercase transition border flex items-center gap-1.5 ${
                              active
                                ? "bg-[#0F0F0F] text-white border-[#0F0F0F]"
                                : "bg-transparent text-[#1C1B18] border-[#1C1B18] hover:bg-black/5"
                            }`}
                          >
                            <span>{opt.name}</span>
                            {Number(opt.price) > 0 && (
                              <span
                                className={`text-[11px] font-normal ${
                                  active ? "text-stone-300" : "text-stone-500"
                                }`}
                              >
                                · ₹{Number(opt.price).toLocaleString("en-IN")}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <hr className="border-[#E5E0D6]" />
                </>
              )}

              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3.5">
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
                    onClick={handleAddToCart}
                    disabled={!canPurchase}
                    className={`flex-1 text-white text-xs font-bold tracking-[0.08em] uppercase py-3.5 px-6 rounded-full transition flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed ${
                      added
                        ? "bg-[#4f6d46]"
                        : "bg-[#0A0A0A] hover:bg-[#222222]"
                    }`}
                  >
                    {!canPurchase ? (
                      <span>OUT OF STOCK</span>
                    ) : added ? (
                      <span>✓ ADDED TO CART</span>
                    ) : (
                      <>
                        <span>
                          ADD TO CART • RS.{" "}
                          {(sellingPrice * quantity).toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                        {hasDiscount && (
                          <span className="text-stone-400 line-through font-normal">
                            RS.{" "}
                            {(mrp * quantity).toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!canPurchase}
                  className="w-full border border-[#1C1B18] bg-transparent hover:bg-[#1C1B18] hover:text-white text-[#1C1B18] text-xs font-bold tracking-[0.12em] uppercase py-3.5 px-6 rounded-full transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {canPurchase ? "BUY IT NOW" : "OUT OF STOCK"}
                </button>
              </div>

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

        {renderFooter()}

        {zoomImage && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
            onClick={() => setZoomImage("")}
          >
            <button
              type="button"
              onClick={() => setZoomImage("")}
              aria-label="Close image"
              className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/20"
            >
              ×
            </button>
            <img
              src={zoomImage}
              alt={`${product.name} enlarged`}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90vh] max-w-full object-contain"
            />
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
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
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white border border-stone-200/80 shadow-sm">
              <img
                src={productImages[selectedImageIndex] || productImages[0]}
                alt={product.name}
                onClick={() =>
                  setZoomImage(
                    productImages[selectedImageIndex] || productImages[0]
                  )
                }
                className="w-full h-full object-cover cursor-zoom-in transition-all duration-300"
              />

              {hasDiscount && (
                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center bg-stone-900 text-white text-[11px] font-bold tracking-wider px-2.5 py-1 rounded-full shadow">
                    SAVE {discountPercentage}%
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
                {selectedImageIndex + 1} / {productImages.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2.5">
              {productImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                    selectedImageIndex === idx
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
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Across India
                </p>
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

          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-800 mb-1">
                MUSKCRAVE HOME LUXURY
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-snug">
                {product.name}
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
                  ₹{sellingPrice.toLocaleString("en-IN")}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base text-stone-400 line-through">
                      ₹{mrp.toLocaleString("en-IN")}
                    </span>
                    <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                      SAVE {discountPercentage}%
                    </span>
                  </>
                )}
              </div>

              <p className="text-xs text-stone-500">
                Inclusive of all taxes · Free shipping all over India
              </p>

              {showDuvetAddon && addDuvetCover && (
                <p className="text-xs text-sky-800 font-medium pt-1">
                  ❄ Includes winter duvet cover at ₹{duvetPrice}
                  {duvetMrp > duvetPrice ? ` (₹${duvetMrp})` : ""}
                </p>
              )}
            </div>

            {comforterOptionsList.length > 0 && selectedSet && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  STYLE:{" "}
                  <span className="font-semibold normal-case text-stone-900">
                    {selectedSet.name}
                    {showDuvetAddon && addDuvetCover ? " + Duvet Cover" : ""}
                  </span>
                </p>

                <div className="space-y-2.5">
                  {comforterOptionsList.map((option) => {
                    const isSelected = selectedSet.id === option.id;
                    return (
                      <div
                        key={option.id}
                        onClick={() => {
                          setSelectedSet(option);
                          setAdded(false);
                        }}
                        className={`cursor-pointer rounded-xl p-3.5 border-2 transition-all flex items-center justify-between gap-3 ${
                          isSelected
                            ? "border-blue-900 bg-blue-50/30 shadow-sm"
                            : "border-stone-200 bg-white hover:border-stone-300"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-stone-900">
                              {option.name}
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
                          {option.mrp > option.price && (
                            <p className="text-xs text-stone-400 line-through">
                              ₹{option.mrp.toLocaleString("en-IN")}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {showDuvetAddon && (
              <div className="rounded-2xl border-2 border-teal-700/70 bg-teal-50/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 bg-teal-800 text-white text-[10px] font-bold tracking-wider px-3 py-1 rounded-full">
                    ❄ WINTER SPECIAL OFFER – COMPLETE YOUR BED
                  </span>
                  {duvetMrp > duvetPrice && (
                    <span className="text-xs font-bold text-emerald-700">
                      Save ₹{duvetMrp - duvetPrice}
                    </span>
                  )}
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
                    <p className="text-base font-bold text-stone-900">
                      ₹{duvetPrice.toLocaleString("en-IN")}
                    </p>
                    {duvetMrp > duvetPrice && (
                      <p className="text-xs text-stone-400 line-through">
                        ₹{duvetMrp.toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                </label>

                {selectedSet && (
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
                )}
              </div>
            )}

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
                  onClick={handleAddToCart}
                  disabled={!canPurchase}
                  className={`flex-1 text-white font-bold text-sm py-3.5 px-6 rounded-xl shadow-sm transition disabled:opacity-40 disabled:cursor-not-allowed ${
                    added ? "bg-[#68765d]" : "bg-blue-700 hover:bg-blue-800"
                  }`}
                >
                  {!canPurchase
                    ? "Out of Stock"
                    : added
                      ? "✓ Added to Cart"
                      : `Add to Cart · ₹${(
                          sellingPrice * quantity
                        ).toLocaleString("en-IN")}`}
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!canPurchase}
                className="w-full bg-white hover:bg-stone-50 text-stone-900 border-2 border-stone-900 font-bold text-sm py-3 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {canPurchase
                  ? "Buy Now — Checkout Instantly"
                  : "Currently Unavailable"}
              </button>
            </div>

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

            <div className="pt-2 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                QUICK OVERVIEW
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Fabric</p>
                  <p className="text-xs text-stone-500">
                    {product.fabric || "Super-soft micro cotton"}
                  </p>
                </div>
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Comfort</p>
                  <p className="text-xs text-stone-500">170 GSM virgin fill</p>
                </div>
                <div className="bg-white border border-stone-200/80 rounded-xl p-3">
                  <p className="text-xs font-bold text-stone-900">Size</p>
                  <p className="text-xs text-stone-500">
                    {product.size || "90×100 inch · King / Queen"}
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

      {renderFooter()}

      {zoomImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setZoomImage("")}
        >
          <button
            type="button"
            onClick={() => setZoomImage("")}
            aria-label="Close image"
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/20"
          >
            ×
          </button>
          <img
            src={zoomImage}
            alt={`${product.name} enlarged`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}
    </main>
  );
}