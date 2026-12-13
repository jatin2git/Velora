
"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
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
  const [databaseMaxPrice, setDatabaseMaxPrice] = useState(1000);

  const [showFilters, setShowFilters] = useState(false);

  const [duvetCoverSelected, setDuvetCoverSelected] = useState(false);
  const [duvetMaxPrice, setDuvetMaxPrice] = useState("999");

  const [inStockSelected, setInStockSelected] = useState(false);
  const [outStockSelected, setOutStockSelected] = useState(false);

  const [plainSelected, setPlainSelected] = useState(false);
  const [cottonSelected, setCottonSelected] = useState(false);

  const [microfiberSelected, setMicrofiberSelected] = useState(false);
  const [comfortersSelected, setComfortersSelected] = useState(false);

  const [categoryMaxPrice, setCategoryMaxPrice] = useState("1199");

  const [acMinPriceInput, setAcMinPriceInput] = useState("1");
  const [acMaxPriceInput, setAcMaxPriceInput] = useState("2599");

  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const isDuvetCover = category === "duvet-cover";
  const isBedsheet = category === "bedsheet";
  const isPlainComforter = category === "comforter";
  const isACComforterSet = category === "ac-comforter-set";
  const isPillowCover = category === "pillow-covers";

  const selectedDuvetMaxPrice = Number(duvetMaxPrice);

  const priceRange = useMemo(() => {
    if (isDuvetCover) {
      return { min: 1, max: 999 };
    }

    if (isPlainComforter) {
      return { min: 1, max: 2599 };
    }

    return {
      min: 1,
      max: Math.max(1, databaseMaxPrice),
    };
  }, [isDuvetCover, isPlainComforter, databaseMaxPrice]);

  const selectedCategoryMaxPrice = Math.min(
    priceRange.max,
    Math.max(priceRange.min, Number(categoryMaxPrice) || priceRange.max)
  );

  useEffect(() => {
    let active = true;

    async function loadMaximumPrice() {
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
        const maximum = Math.ceil(Number(data.price) || 1000);
        setDatabaseMaxPrice(Math.max(1, maximum));
        setCategoryMaxPrice(String(Math.max(1, maximum)));

        if (category === "ac-comforter-set") {
          setAcMaxPriceInput(String(Math.max(1, maximum)));
        }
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
    duvetMaxPrice,
    categoryMaxPrice,
    acMinPriceInput,
    acMaxPriceInput,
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

      if (inStockSelected && !outStockSelected) {
        query = query.gt("stock", 0);
      } else if (outStockSelected && !inStockSelected) {
        query = query.lte("stock", 0);
      }

      if (isBedsheet && (plainSelected || cottonSelected)) {
        const fabricFilters = [];

        if (plainSelected) {
          fabricFilters.push("fabric.ilike.%plain%");
        }

        if (cottonSelected) {
          fabricFilters.push("fabric.ilike.%cotton%");
        }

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
        const typeFilters = [];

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

      if (isBedsheet) {
        query = query.gte("price", 1).lte("price", selectedCategoryMaxPrice);
      } else if (isDuvetCover) {
        query = query.gte("price", 1).lte("price", selectedDuvetMaxPrice);
      } else if (isACComforterSet) {
        const min =
          acMinPriceInput.trim() === "" ? 1 : Number(acMinPriceInput);

        const max =
          acMaxPriceInput.trim() === ""
            ? databaseMaxPrice
            : Number(acMaxPriceInput);

        if (
          Number.isFinite(min) &&
          Number.isFinite(max) &&
          min <= max
        ) {
          query = query.gte("price", min).lte("price", max);
        } else {
          query = query.eq("id", -1);
        }
      } else {
        query = query
          .gte("price", priceRange.min)
          .lte("price", selectedCategoryMaxPrice);
      }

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
      .subscribe((status) => {
        console.log("Products realtime status:", status);
      });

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
    selectedDuvetMaxPrice,
    selectedCategoryMaxPrice,
    priceRange.min,
    databaseMaxPrice,
    acMinPriceInput,
    acMaxPriceInput,
    isBedsheet,
    isDuvetCover,
    isPlainComforter,
    isACComforterSet,
  ]);

  const filteredProducts = products;
  const totalPages = Math.ceil(totalProducts / PAGE_SIZE);

  const handleResetFilters = () => {
    setInStockSelected(false);
    setOutStockSelected(false);

    setPlainSelected(false);
    setCottonSelected(false);
    setDuvetCoverSelected(false);
    setMicrofiberSelected(false);
    setComfortersSelected(false);

    setDuvetMaxPrice("999");
    setCategoryMaxPrice(String(priceRange.max));

    setAcMinPriceInput("1");
    setAcMaxPriceInput(String(databaseMaxPrice));

    setSearch("");
    setSearchQuery("");
    setSort("newest");
    setCurrentPage(1);
  };

  const filterControls = (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
          AVAILABILITY
        </p>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
            <input
              type="checkbox"
              checked={inStockSelected}
              onChange={(e) => setInStockSelected(e.target.checked)}
              className="h-4 w-4 accent-[#292820]"
            />
            In Stock
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
            <input
              type="checkbox"
              checked={outStockSelected}
              onChange={(e) => setOutStockSelected(e.target.checked)}
              className="h-4 w-4 accent-[#292820]"
            />
            Out of Stock
          </label>
        </div>
      </div>

      <div className="border-t border-[#e9e5de] pt-5">
        <p className="mb-4 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
          PRICE RANGE
        </p>

        {isACComforterSet ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] text-[#898174]">
                  Minimum Price
                </label>
                <input
                  type="number"
                  min="1"
                  value={acMinPriceInput}
                  onChange={(e) => setAcMinPriceInput(e.target.value)}
                  className="w-full border border-[#e5e0d8] bg-white px-2 py-2 text-xs outline-none focus:border-[#a18456]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] text-[#898174]">
                  Maximum Price
                </label>
                <input
                  type="number"
                  min="1"
                  value={acMaxPriceInput}
                  onChange={(e) => setAcMaxPriceInput(e.target.value)}
                  className="w-full border border-[#e5e0d8] bg-white px-2 py-2 text-xs outline-none focus:border-[#a18456]"
                />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs text-[#514b42]">
                ₹{priceRange.min.toLocaleString("en-IN")} - ₹
                {(isDuvetCover
                  ? selectedDuvetMaxPrice
                  : selectedCategoryMaxPrice
                ).toLocaleString("en-IN")}
              </span>
            </div>

            <input
              type="range"
              min={priceRange.min}
              max={priceRange.max}
              step="1"
              value={
                isDuvetCover
                  ? Math.min(selectedDuvetMaxPrice, priceRange.max)
                  : selectedCategoryMaxPrice
              }
              onChange={(e) =>
                isDuvetCover
                  ? setDuvetMaxPrice(e.target.value)
                  : setCategoryMaxPrice(e.target.value)
              }
              className="h-1.5 w-full cursor-pointer accent-[#292820]"
            />

            <div className="mt-2 flex justify-between text-[10px] text-[#898174]">
              <span>₹{priceRange.min.toLocaleString("en-IN")}</span>
              <span>₹{priceRange.max.toLocaleString("en-IN")}</span>
            </div>
          </>
        )}
      </div>

      <div className="border-t border-[#e9e5de] pt-5">
        <p className="mb-3 text-[10px] font-semibold tracking-[0.12em] text-[#292820]">
          PRODUCT TYPE
        </p>

        {isBedsheet ? (
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
              <input
                type="checkbox"
                checked={plainSelected}
                onChange={(e) => setPlainSelected(e.target.checked)}
                className="h-4 w-4 accent-[#292820]"
              />
              Plain
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
              <input
                type="checkbox"
                checked={cottonSelected}
                onChange={(e) => setCottonSelected(e.target.checked)}
                className="h-4 w-4 accent-[#292820]"
              />
              Cotton
            </label>
          </div>
        ) : isDuvetCover ? (
          <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
            <input
              type="checkbox"
              checked={duvetCoverSelected}
              onChange={(e) => setDuvetCoverSelected(e.target.checked)}
              className="h-4 w-4 accent-[#292820]"
            />
            Duvet Cover
          </label>
        ) : isPlainComforter ? (
          <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
            <input
              type="checkbox"
              checked={microfiberSelected}
              onChange={(e) => setMicrofiberSelected(e.target.checked)}
              className="h-4 w-4 accent-[#292820]"
            />
            Microfiber
          </label>
        ) : isACComforterSet ? (
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
              <input
                type="checkbox"
                checked={microfiberSelected}
                onChange={(e) => setMicrofiberSelected(e.target.checked)}
                className="h-4 w-4 accent-[#292820]"
              />
              Microfiber
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-xs text-[#514b42]">
              <input
                type="checkbox"
                checked={comfortersSelected}
                onChange={(e) => setComfortersSelected(e.target.checked)}
                className="h-4 w-4 accent-[#292820]"
              />
              Comforters
            </label>
          </div>
        ) : isPillowCover ? (
          <p className="text-xs text-[#898174]">
            No product types available
          </p>
        ) : null}

        <div className="mt-5 border-t border-[#e9e5de] pt-4">
          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-sm border border-[#292820] px-2 py-1 text-xs font-normal leading-normal text-[#292820] transition-all duration-200 hover:bg-[#292820] hover:text-white"
          >
            RESET
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#f6f5f1] text-[#292820]">
      <Header />

      <section className="border-b border-[#e8e6df] bg-[#eeede7] px-5 py-8 sm:px-8">
        <div className="mx-auto max-w-[1500px]">
          <p className="text-[9px] tracking-[0.25em] text-[#a17a43]">
            MUSKCRAVE COLLECTION
          </p>

          <h1 className="mt-3 font-serif text-4xl font-medium tracking-[0.04em] text-[#292820] sm:text-5xl">
            {title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm font-normal leading-7 text-black sm:ml-10 sm:text-base sm:leading-9">
            {description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-[10px] font-semibold tracking-[0.12em]">
              SHOP {title.toUpperCase()}
            </p>

            <span className="text-[10px] text-[#999187]">
              ({totalProducts} products)
            </span>

            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              className="inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.08em] text-[#292820] transition hover:text-[#a17a43]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7h16M7 12h10M10 17h4" />
              </svg>
              {showFilters ? "HIDE FILTER" : "SHOW FILTER"}
            </button>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>

            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
              className="w-full min-w-0 border border-[#e5e0d8] bg-white px-3 py-2.5 text-[10px] outline-none focus:border-[#a18456] sm:w-48"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full min-w-0 border border-[#e5e0d8] bg-white px-2 py-2.5 text-[10px] outline-none focus:border-[#a18456] sm:w-auto sm:px-3"
            >
              <option value="newest">Newest First</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div
  className={`grid grid-cols-1 items-start gap-6 ${
    showFilters
      ? "lg:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]"
      : "grid-cols-1"
  }`}
>
          {showFilters && (
            <aside className="h-fit border border-[#e9e5de] bg-white p-4">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-[10px] font-bold tracking-[0.12em]">
                  FILTERS
                </p>

                <span className="text-[9px] text-[#a17a43]">
                  {totalProducts} RESULTS
                </span>
              </div>

              {filterControls}
            </aside>
          )}

          <div className="min-w-0">
            {loading ? (
              <ProductCardSkeleton
                count={showFilters ? 8 : 10}
                className={`grid grid-cols-2 gap-3 sm:gap-4 ${
                  showFilters
                    ? "sm:grid-cols-3 xl:grid-cols-4"
                    : "sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                }`}
              />
            ) : filteredProducts.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center bg-white px-5 text-center">
                <p className="font-serif text-2xl text-[#292820]">
                  No Products Found
                </p>

                <p className="mt-3 text-xs text-[#81786d]">
                  Try changing your filters or search.
                </p>
              </div>
            ) : (
              <div
                className={`grid grid-cols-2 gap-3 sm:gap-4 ${
                  showFilters
                    ? "sm:grid-cols-3 xl:grid-cols-4"
                    : "sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                }`}
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    compact
                  />
                ))}
              </div>
            )}

            {!loading && totalProducts > 0 && (
              <div className="mt-10 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage((page) => Math.max(1, page - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={currentPage === 1}
                  className="border border-[#292820] px-4 py-2 text-xs transition hover:bg-[#292820] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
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
                  className="border border-[#292820] px-4 py-2 text-xs transition hover:bg-[#292820] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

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
