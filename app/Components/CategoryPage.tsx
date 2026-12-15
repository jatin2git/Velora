"use client";

import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import Link from "next/link";
import Header from "./Header";
import ProductCardSkeleton from "../../components/ui/ProductCardSkeleton";
import ProductCard from "./productcard";
import { Product } from "../data/products";
import { supabase } from "../lib/supabase";

type CategoryPageProps = {
  category: string;
  title: string;
  description: ReactNode;
};

const categories = [
  { name: "Bedsheets", href: "/bedsheet" },
  { name: "Pillow Covers", href: "/pillow-covers" },
  { name: "Plain Comforter", href: "/comforter" },
  { name: "AC Comforter Set", href: "/ac-comforter-set" },
];

const PAGE_SIZE = 20;

export default function CategoryPage({
  category,
  title,
  description,
}: CategoryPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [databaseMaxPrice, setDatabaseMaxPrice] = useState(2599);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Accordion states for sidebar
  const [openAvail, setOpenAvail] = useState(true);
  const [openPrice, setOpenPrice] = useState(true);
  const [openType, setOpenType] = useState(true);

  const [duvetCoverSelected, setDuvetCoverSelected] = useState(false);
  const [inStockSelected, setInStockSelected] = useState(false);
  const [outStockSelected, setOutStockSelected] = useState(false);

  const [plainSelected, setPlainSelected] = useState(false);
  const [cottonSelected, setCottonSelected] = useState(false);
  const [microfiberSelected, setMicrofiberSelected] = useState(false);
  const [comfortersSelected, setComfortersSelected] = useState(false);

  // Price filter inputs & applied values
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [appliedMinPrice, setAppliedMinPrice] = useState<number | null>(null);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number | null>(null);

  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const isDuvetCover = category === "duvet-cover";
  const isBedsheet = category === "bedsheet";
  const isPlainComforter = category === "comforter";
  const isACComforterSet = category === "ac-comforter-set";
  const isPillowCover = category === "pillow-covers";

  const categoryMaxCap = isPillowCover
    ? 299
    : isDuvetCover
    ? 999
    : databaseMaxPrice;

  useEffect(() => {
    let active = true;

    async function loadMaximumPrice() {
      if (category === "pillow-covers") {
        setDatabaseMaxPrice(299);
        return;
      }
      if (category === "duvet-cover") {
        setDatabaseMaxPrice(999);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("price")
        .eq("is_active", true)
        .eq("category", category)
        .order("price", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;

      if (!error && data) {
        const maximum = Math.ceil(Number(data.price) || 2599);
        setDatabaseMaxPrice(Math.max(1, maximum));
      }
    }

    loadMaximumPrice();

    return () => {
      active = false;
    };
  }, [category]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(search.trim());
      setCurrentPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    category,
    sort,
    inStockSelected,
    outStockSelected,
    plainSelected,
    cottonSelected,
    duvetCoverSelected,
    microfiberSelected,
    comfortersSelected,
    appliedMinPrice,
    appliedMaxPrice,
  ]);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts(showLoader = false) {
      if (showLoader && isMounted) {
        setLoading(true);
      }

      let query = supabase
        .from("products")
        .select("*", { count: "exact" })
        .eq("is_active", true)
        .eq("category", category);

      if (searchQuery) {
        const safeSearch = searchQuery.replace(/[%_,()]/g, " ").trim();
        if (safeSearch) {
          query = query.or(
            `name.ilike.%${safeSearch}%,fabric.ilike.%${safeSearch}%,color.ilike.%${safeSearch}%,size.ilike.%${safeSearch}%`
          );
        }
      }

      // Availability Filter
      if (inStockSelected && !outStockSelected) {
        query = query.gt("stock", 0);
      } else if (outStockSelected && !inStockSelected) {
        query = query.lte("stock", 0);
      }

      // Product Type Filters
      if (isBedsheet && (plainSelected || cottonSelected)) {
        const fabricFilters: string[] = [];
        if (plainSelected) fabricFilters.push("fabric.ilike.%plain%");
        if (cottonSelected) fabricFilters.push("fabric.ilike.%cotton%");
        query = query.or(fabricFilters.join(","));
      }

      if (isDuvetCover && duvetCoverSelected) {
        query = query.ilike("category", "%duvet%");
      }

      if (isPlainComforter && microfiberSelected) {
        query = query.or(
          "fabric.ilike.%microfiber%,name.ilike.%microfiber%,description.ilike.%microfiber%"
        );
      }

      if (isACComforterSet && (microfiberSelected || comfortersSelected)) {
        const typeFilters: string[] = [];
        if (microfiberSelected) {
          typeFilters.push(
            "fabric.ilike.%microfiber%",
            "name.ilike.%microfiber%",
            "description.ilike.%microfiber%"
          );
        }
        if (comfortersSelected) {
          typeFilters.push(
            "fabric.ilike.%comforter%",
            "name.ilike.%comforter%",
            "description.ilike.%comforter%"
          );
        }
        query = query.or(typeFilters.join(","));
      }

      // Applied Price Filter (with 1-299 for Pillow Covers & 1-999 for Duvet Cover)
      if (appliedMinPrice !== null && Number.isFinite(appliedMinPrice)) {
        query = query.gte("price", Math.max(1, appliedMinPrice));
      }
      if (appliedMaxPrice !== null && Number.isFinite(appliedMaxPrice)) {
        const effectiveMax =
          isPillowCover || isDuvetCover
            ? Math.min(appliedMaxPrice, categoryMaxCap)
            : appliedMaxPrice;
        query = query.lte("price", effectiveMax);
      }

      // Sorting (Without Best Selling)
      if (sort === "low") {
        query = query.order("price", { ascending: true });
      } else if (sort === "high") {
        query = query.order("price", { ascending: false });
      } else if (sort === "name") {
        query = query.order("name", { ascending: true });
      } else {
        query = query.order("created_at", { ascending: false });
      }

      const from = (currentPage - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, error, count } = await query.range(from, to);

      if (!isMounted) return;

      if (error) {
        console.error("Products loading error:", error);
        setProducts([]);
        setTotalProducts(0);
        setLoading(false);
        return;
      }

      setTotalProducts(count ?? 0);

      const formattedProducts: Product[] = (data || []).map((item) => ({
        id: Number(item.id),
        name: item.name || "",
        category: item.category,
        image: item.image || item.images?.[0] || "",
        images: item.images || (item.image ? [item.image] : []),
        price: Number(item.price || 0),
        mrp: item.mrp ? Number(item.mrp) : null,
        fabric: item.fabric || "",
        size: item.size || "",
        color: item.color || "",
        description: item.description || "",
        stock: Number(item.stock || 0),
      }));

      setProducts(formattedProducts);
      setLoading(false);
    }

    loadProducts(true);

    const channel = supabase
      .channel(`products-live-${category}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "products",
        },
        () => {
          loadProducts(false);
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [
    category,
    currentPage,
    sort,
    searchQuery,
    inStockSelected,
    outStockSelected,
    plainSelected,
    cottonSelected,
    duvetCoverSelected,
    microfiberSelected,
    comfortersSelected,
    appliedMinPrice,
    appliedMaxPrice,
    categoryMaxCap,
    isBedsheet,
    isDuvetCover,
    isPlainComforter,
    isACComforterSet,
    isPillowCover,
  ]);

  const totalPages = Math.ceil(totalProducts / PAGE_SIZE);

  const handleApplyPriceFilter = (e: FormEvent) => {
    e.preventDefault();
    const minVal = minPriceInput.trim() !== "" ? Number(minPriceInput) : null;
    let maxVal = maxPriceInput.trim() !== "" ? Number(maxPriceInput) : null;

    if (maxVal !== null && (isPillowCover || isDuvetCover)) {
      maxVal = Math.min(maxVal, categoryMaxCap);
      setMaxPriceInput(String(maxVal));
    }

    setAppliedMinPrice(minVal);
    setAppliedMaxPrice(maxVal);
    setMobileFiltersOpen(false);
  };

  const handleResetFilters = () => {
    setInStockSelected(false);
    setOutStockSelected(false);

    setPlainSelected(false);
    setCottonSelected(false);
    setDuvetCoverSelected(false);
    setMicrofiberSelected(false);
    setComfortersSelected(false);

    setMinPriceInput("");
    setMaxPriceInput("");
    setAppliedMinPrice(null);
    setAppliedMaxPrice(null);

    setSearch("");
    setSearchQuery("");
    setSort("newest");
    setCurrentPage(1);
  };

  const renderFilterSidebar = () => (
    <div className="space-y-6">
      {/* Header: FILTER BY + Clear All */}
      <div className="flex items-center justify-between border-b border-[#e5e0d8] pb-3">
        <span className="text-xs font-extrabold tracking-[0.08em] uppercase text-[#1E1C2A]">
          FILTER BY
        </span>
        <button
          type="button"
          onClick={handleResetFilters}
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* AVAILABILITY */}
      <div className="border-b border-[#e5e0d8] pb-5">
        <button
          type="button"
          onClick={() => setOpenAvail(!openAvail)}
          className="mb-3 flex w-full items-center justify-between text-xs font-bold tracking-[0.08em] uppercase text-[#292820]"
        >
          <span>AVAILABILITY</span>
          <span className="text-[10px] text-[#898174]">
            {openAvail ? "▲" : "▼"}
          </span>
        </button>

        {openAvail && (
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
              <input
                type="checkbox"
                checked={inStockSelected}
                onChange={(e) => setInStockSelected(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
              />
              <span>In stock</span>
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
              <input
                type="checkbox"
                checked={outStockSelected}
                onChange={(e) => setOutStockSelected(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
              />
              <span>Out of stock</span>
            </label>
          </div>
        )}
      </div>

      {/* PRICE */}
      <div className="border-b border-[#e5e0d8] pb-5">
        <button
          type="button"
          onClick={() => setOpenPrice(!openPrice)}
          className="mb-3 flex w-full items-center justify-between text-xs font-bold tracking-[0.08em] uppercase text-[#292820]"
        >
          <span>PRICE</span>
          <span className="text-[10px] text-[#898174]">
            {openPrice ? "▲" : "▼"}
          </span>
        </button>

        {openPrice && (
          <form onSubmit={handleApplyPriceFilter} className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max={isPillowCover || isDuvetCover ? categoryMaxCap : undefined}
                placeholder="₹ 1"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                className="w-full rounded-lg border border-[#ded8cc] bg-white px-2.5 py-2 text-xs text-[#292820] outline-none focus:border-[#1E1C2A]"
              />
              <span className="text-xs text-[#898174]">to</span>
              <input
                type="number"
                min="1"
                max={isPillowCover || isDuvetCover ? categoryMaxCap : undefined}
                placeholder={`₹ ${categoryMaxCap}`}
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                className="w-full rounded-lg border border-[#ded8cc] bg-white px-2.5 py-2 text-xs text-[#292820] outline-none focus:border-[#1E1C2A]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#1E1C2A] py-2.5 text-xs font-bold text-white transition hover:bg-[#12101a]"
            >
              Apply Price Filter
            </button>
          </form>
        )}
      </div>

      {/* PRODUCT TYPE */}
      <div className="border-b border-[#e5e0d8] pb-5">
        <button
          type="button"
          onClick={() => setOpenType(!openType)}
          className="mb-3 flex w-full items-center justify-between text-xs font-bold tracking-[0.08em] uppercase text-[#292820]"
        >
          <span>PRODUCT TYPE</span>
          <span className="text-[10px] text-[#898174]">
            {openType ? "▲" : "▼"}
          </span>
        </button>

        {openType && (
          <div className="space-y-3">
            {isBedsheet ? (
              <>
                <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                  <input
                    type="checkbox"
                    checked={plainSelected}
                    onChange={(e) => setPlainSelected(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
                  />
                  <span>Plain</span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                  <input
                    type="checkbox"
                    checked={cottonSelected}
                    onChange={(e) => setCottonSelected(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
                  />
                  <span>Cotton</span>
                </label>
              </>
            ) : isDuvetCover ? (
              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                <input
                  type="checkbox"
                  checked={duvetCoverSelected}
                  onChange={(e) => setDuvetCoverSelected(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
                />
                <span>Duvet Cover</span>
              </label>
            ) : isPlainComforter ? (
              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                <input
                  type="checkbox"
                  checked={microfiberSelected}
                  onChange={(e) => setMicrofiberSelected(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
                />
                <span>Microfiber</span>
              </label>
            ) : isACComforterSet ? (
              <>
                <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                  <input
                    type="checkbox"
                    checked={microfiberSelected}
                    onChange={(e) => setMicrofiberSelected(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
                  />
                  <span>Microfiber</span>
                </label>

                <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
                  <input
                    type="checkbox"
                    checked={comfortersSelected}
                    onChange={(e) => setComfortersSelected(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 accent-[#1E1C2A]"
                  />
                  <span>Quilts &amp; Comforters</span>
                </label>
              </>
            ) : isPillowCover ? (
              <p className="text-xs text-[#898174]">
                Standard &amp; King Pillow Covers
              </p>
            ) : null}
          </div>
        )}
      </div>

      {/* NEED HELP CARD */}
      <div className="rounded-2xl border border-[#e5e0d8] bg-[#efede7] p-4 text-center space-y-1.5">
        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-purple-100 text-purple-700">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <p className="text-xs font-extrabold tracking-wider uppercase text-[#1E1C2A]">
          NEED HELP?
        </p>
        <p className="text-xs text-[#6e675c]">Our team is here for you.</p>
        <a
          href="https://wa.me/919306674303"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block pt-1 text-xs font-bold text-[#1E1C2A] underline hover:text-[#a17a43]"
        >
          Chat with us
        </a>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#f6f5f1] text-[#292820]">
      <Header />

      {/* Main Collection Layout */}
      <section className="mx-auto max-w-[1520px] px-4 py-7 sm:px-8 lg:px-10">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* LEFT SIDEBAR (Always visible on desktop) */}
          <aside className="hidden lg:block w-60 shrink-0">
            {renderFilterSidebar()}
          </aside>

          {/* RIGHT PRODUCT AREA */}
          <div className="flex-1 min-w-0">
            {/* Heading, Breadcrumb, Search & Sort */}
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E1C2A] uppercase">
                  {title}
                </h1>
                <p className="mt-1 text-xs text-[#736c61]">
                  <Link href="/" className="hover:underline">
                    Home
                  </Link>{" "}
                  / {title}
                </p>
                <p className="mt-0.5 text-xs text-[#514b42]">
                  Showing {totalProducts} products
                </p>
                {description && (
                  <div className="mt-2 max-w-2xl text-xs leading-relaxed text-[#6b6459]">
                    {description}
                  </div>
                )}
              </div>

              {/* Search & Sort Controls (Without Best Selling) */}
              <div className="flex flex-wrap items-center gap-2.5 self-start">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-[#ded8cc] bg-white px-3.5 py-2 text-xs font-bold text-[#1E1C2A]"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 7h16M7 12h10M10 17h4" />
                  </svg>
                  Filters
                </button>

                <input
                  id="product-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search design, fabric..."
                  className="w-40 sm:w-48 rounded-xl border border-[#ded8cc] bg-white px-3 py-2 text-xs outline-none focus:border-[#1E1C2A]"
                />

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#736c61]">Sort by:</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="cursor-pointer rounded-xl border border-[#ded8cc] bg-white px-3 py-2 text-xs font-semibold text-[#1E1C2A] outline-none focus:border-[#1E1C2A]"
                  >
                    <option value="newest">Newest First</option>
                    <option value="low">Price: Low to High</option>
                    <option value="high">Price: High to Low</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Products Grid (4 Columns on Desktop) */}
            {loading ? (
              <ProductCardSkeleton
                count={8}
                className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4"
              />
            ) : products.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-[#e5e0d8] bg-white px-5 text-center">
                <p className="font-serif text-2xl text-[#292820]">
                  No Products Found
                </p>
                <p className="mt-2 text-xs text-[#81786d]">
                  Try clearing your filters or search.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 rounded-xl bg-[#1E1C2A] px-5 py-2 text-xs font-bold text-white"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} compact />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalProducts > 0 && totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage((page) => Math.max(1, page - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={currentPage === 1}
                  className="rounded-xl border border-[#292820] px-4 py-2 text-xs font-semibold transition hover:bg-[#292820] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Previous
                </button>

                <span className="text-xs text-[#514b42]">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage((page) => Math.min(totalPages, page + 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={currentPage >= totalPages}
                  className="rounded-xl border border-[#292820] px-4 py-2 text-xs font-semibold transition hover:bg-[#292820] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/40 lg:hidden">
          <div className="h-full w-80 max-w-full overflow-y-auto bg-[#f6f5f1] p-5">
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full border border-[#ded8cc] bg-white px-2.5 py-1 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            {renderFilterSidebar()}
          </div>
        </div>
      )}

      {/* MuskCrave Footer */}
      <footer className="border-t border-[#42382E] bg-[#292820] text-[#f5f3ed]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:px-12">
          <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
            <div className="md:col-span-2">
              <Link
                href="/"
                className="inline-block text-3xl font-semibold tracking-[0.12em] transition hover:opacity-70"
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
                {categories.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block transition hover:text-white"
                  >
                    {item.name}
                  </Link>
                ))}

                <Link
                  href="/duvet-cover"
                  className="block transition hover:text-white"
                >
                  Duvet Cover
                </Link>

                <Link href="/" className="block transition hover:text-white">
                  Home
                </Link>
              </div>
            </div>

            <div>
              <p className="text-[9px] tracking-[0.3em] text-[#d0c5b2]">
                CONTACT US
              </p>

              <div className="mt-5 space-y-4 text-sm text-[#ded8cc]">
                <a
                  href="https://wa.me/919306674303"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block transition hover:text-[#c6a36b]"
                >
                  WhatsApp: +91 93066 74303
                </a>

                <a
                  href="mailto:MuskCrave082026@gmail.com"
                  className="block break-all transition hover:text-[#c6a36b]"
                >
                  MuskCrave082026@gmail.com
                </a>

                <p>Panipat, Haryana, India</p>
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
    </main>
  );
}