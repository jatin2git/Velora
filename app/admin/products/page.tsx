"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type SetOption = {
  id: string;
  name: string;
  mrp: number;
  price: number;
};

type FormSetOption = {
  id: string;
  name: string;
  mrp: string;
  price: string;
};

type Category =
  | "bedsheet"
  | "comforter"
  | "pillow-covers"
  | "ac-comforter-set"
  | "duvet-cover";

type Product = {
  id: number;
  name: string;
  category: Category;
  hsn_code: string | null;
  image: string | null;
  images: string[] | null;
  price: number;
  mrp: number | null;
  duvet_cover_price?: number | null;
  duvet_cover_mrp?: number | null;
  fabric: string | null;
  size: string | null;
  color: string | null;
  description: string | null;
  stock: number;
  is_active: boolean;
  created_at: string;
  set_options: SetOption[] | null;
};

type ProductForm = {
  name: string;
  category: Category;
  hsnCode: string;
  mrp: string;
  price: string;
  duvetCoverMrp: string;
  duvetCoverPrice: string;
  fabric: string;
  size: string;
  color: string;
  description: string;
  stock: string;
  setOptions: FormSetOption[];
};

const getSetOptions = (category: Category): FormSetOption[] => {
  if (category === "bedsheet") {
    return [
      { id: "normal", name: "Normal", mrp: "", price: "" },
      { id: "fitted", name: "Fitted", mrp: "", price: "" },
      { id: "single", name: "Single", mrp: "", price: "" },
    ];
  }

  if (category === "duvet-cover") {
    return [
      { id: "only-duvet-cover", name: "Only Duvet Cover", mrp: "", price: "" },
      {
        id: "4pc-set",
        name: "4 Pc Set - Duvet Cover + Bedsheet + 2 Pillow Covers",
        mrp: "",
        price: "",
      },
      {
        id: "4pc-elastic",
        name: "4 Pc Elastic Set - Duvet Cover + Fitted Bedsheet + 2 Pillow Covers",
        mrp: "",
        price: "",
      },
      {
        id: "6pc-set",
        name: "6 Pc Set - Duvet Cover + Bedsheet + 4 Pillow Covers",
        mrp: "",
        price: "",
      },
      {
        id: "6pc-complete",
        name: "6 Pc Complete Set - Duvet Cover + Fitted Bedsheet + 4 Pillow Covers",
        mrp: "",
        price: "",
      },
    ];
  }

  if (category === "comforter") {
    return [
      { id: "only-comforter", name: "Only Comforter", mrp: "", price: "" },
      {
        id: "bedsheet-2-pillow",
        name: "Comforter + Bedsheet + 2 Pillow Covers",
        mrp: "",
        price: "",
      },
      {
        id: "elastic-2-pillow",
        name: "Comforter + Elastic Bedsheet + 2 Pillow Covers",
        mrp: "",
        price: "",
      },
    ];
  }

  if (category === "ac-comforter-set") {
    return [
      { id: "only-comforter", name: "Only Comforter", mrp: "", price: "" },
      {
        id: "4pc-set",
        name: "4 Pc Set - Comforter + Bedsheet + 2 Pillow Covers",
        mrp: "",
        price: "",
      },
      {
        id: "4pc-elastic",
        name: "4 Pc Elastic Set - Comforter + Fitted Bedsheet + 2 Pillow Covers",
        mrp: "",
        price: "",
      },
      {
        id: "6pc-set",
        name: "6 Pc Set - Comforter + Bedsheet + 4 Pillow Covers",
        mrp: "",
        price: "",
      },
      {
        id: "6pc-complete",
        name: "6 Pc Complete Set - Comforter + Fitted Bedsheet + 4 Pillow Covers",
        mrp: "",
        price: "",
      },
    ];
  }

  return [];
};

const emptyForm: ProductForm = {
  name: "",
  category: "bedsheet",
  hsnCode: "6304",
  mrp: "",
  price: "0",
  duvetCoverMrp: "",
  duvetCoverPrice: "",
  fabric: "",
  size: "",
  color: "",
  description: "",
  stock: "0",
  setOptions: getSetOptions("bedsheet"),
};

const PAGE_SIZE = 20;

export default function AdminProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [adminChecked, setAdminChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));

  useEffect(() => {
    checkAdmin();
  }, []);

  async function checkAdmin() {
    const { data } = await supabase.auth.getSession();

    if (!data.session) {
      router.replace("/admin/login");
      return;
    }

    const { data: admin, error } = await supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", data.session.user.id)
      .maybeSingle();

    if (error || !admin || !["owner", "staff"].includes(admin.role)) {
      await supabase.auth.signOut();
      router.replace("/admin/login");
      return;
    }

    setAdminChecked(true);
  }

  useEffect(() => {
    if (!adminChecked) return;

    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);

      const from = (currentPage - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from("products")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false });

      if (filter !== "all") {
        query = query.eq("category", filter);
      }

      if (searchQuery) {
        query = query.ilike("name", `%${searchQuery}%`);
      }

      const { data, error, count } = await query.range(from, to);

      if (cancelled) return;

      if (error) {
        setMessage("Products load nahi ho paye: " + error.message);
      } else {
        setProducts((data || []) as Product[]);
        setTotalProducts(count || 0);
      }

      setLoading(false);
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [adminChecked, currentPage, filter, searchQuery, refreshKey]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(search.trim());
      setCurrentPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  function updateField(
    field: Exclude<keyof ProductForm, "setOptions">,
    value: string
  ) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function updateCategory(value: Category) {
    setForm((previous) => ({
      ...previous,
      category: value,
      setOptions: getSetOptions(value),
    }));
  }

  function updateSetOption(
    index: number,
    field: "mrp" | "price",
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      setOptions: previous.setOptions.map((option, optionIndex) =>
        optionIndex === index ? { ...option, [field]: value } : option
      ),
    }));
  }

  function moveExistingImage(index: number, direction: -1 | 1) {
    setExistingImages((prev) => {
      const next = [...prev];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
  }

  function removeExistingImage(index: number) {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  }

  function moveSelectedFile(index: number, direction: -1 | 1) {
    setSelectedFiles((prev) => {
      const next = [...prev];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function resetForm() {
    setForm({
      ...emptyForm,
      setOptions: getSetOptions("bedsheet"),
    });
    setSelectedFiles([]);
    setExistingImages([]);
    setEditingProduct(null);

    const fileInput = document.getElementById(
      "product-images"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";
  }

  function editProduct(product: Product) {
    const defaultOptions = getSetOptions(product.category);

    const savedOptions = (product.set_options || []).map((option) => ({
      id: option.id,
      name: option.name,
      mrp: option.mrp ? String(option.mrp) : "",
      price: option.price ? String(option.price) : "",
    }));

    const mergedOptions = defaultOptions.map((option) => {
      const saved = savedOptions.find(
        (item) =>
          item.id.toLowerCase() === option.id.toLowerCase() ||
          item.name.toLowerCase() === option.name.toLowerCase()
      );

      return saved
        ? {
            ...option,
            mrp: saved.mrp,
            price: saved.price,
          }
        : option;
    });

    setEditingProduct(product);

    setForm({
      name: product.name,
      category: product.category,
      hsnCode: "6304",
      mrp: product.mrp ? String(product.mrp) : "",
      price: String(product.price ?? 0),
      duvetCoverMrp: product.duvet_cover_mrp
        ? String(product.duvet_cover_mrp)
        : "",
      duvetCoverPrice: product.duvet_cover_price
        ? String(product.duvet_cover_price)
        : "",
      fabric: product.fabric || "",
      size: product.size || "",
      color: product.color || "",
      description: product.description || "",
      stock: String(product.stock ?? 0),
      setOptions: mergedOptions,
    });

    setSelectedFiles([]);
    setExistingImages(
      product.images?.length
        ? product.images
        : product.image
          ? [product.image]
          : []
    );
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function uploadImages() {
    const uploadedUrls: string[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];

      if (!["image/jpeg", "image/png"].includes(file.type)) {
        throw new Error("Sirf JPG, JPEG aur PNG photos upload karo.");
      }

      const bitmap = await createImageBitmap(file);

      try {
        const maxDimension = 1600;
        const scale = Math.min(
          1,
          maxDimension / Math.max(bitmap.width, bitmap.height)
        );

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Image processing nahi ho payi.");
        }

        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, "image/webp", 0.82);
        });

        if (!blob) {
          throw new Error("WebP conversion failed.");
        }

        const optimizedFile = new File(
          [blob],
          `${file.name.replace(/\.[^/.]+$/, "")}.webp`,
          { type: "image/webp" }
        );

        const safeName = optimizedFile.name.replace(
          /[^a-zA-Z0-9.-]/g,
          "-"
        );

        const filePath = `${Date.now()}-${i}-${safeName}`;

        const { data, error } = await supabase.storage
          .from("product-images")
          .upload(filePath, optimizedFile, {
            upsert: false,
            contentType: "image/webp",
          });

        if (error) {
          throw new Error("Image upload failed: " + error.message);
        }

        const { data: publicData } = supabase.storage
          .from("product-images")
          .getPublicUrl(data.path);

        uploadedUrls.push(publicData.publicUrl);
      } finally {
        bitmap.close();
      }
    }

    return uploadedUrls;
  }

  async function saveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!form.name.trim()) {
      setMessage("Product ka naam enter karo.");
      return;
    }

    const price = Number(form.price);
    const mrp = form.mrp.trim() === "" ? null : Number(form.mrp);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price < 0) {
      setMessage("Valid selling price enter karo.");
      return;
    }

    if (mrp !== null && (!Number.isFinite(mrp) || mrp <= 0)) {
      setMessage("Valid MRP enter karo.");
      return;
    }

    if (mrp !== null && mrp < price) {
      setMessage("MRP selling price se kam nahi ho sakta.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setMessage("Stock mein valid whole number enter karo.");
      return;
    }

    const isOptionalCategory =
      form.category === "bedsheet" ||
      form.category === "duvet-cover" ||
      form.category === "comforter" ||
      form.category === "ac-comforter-set";

    if (isOptionalCategory) {
      for (const option of form.setOptions) {
        const hasMrp = option.mrp.trim() !== "";
        const hasPrice = option.price.trim() !== "";

        if (!hasMrp && !hasPrice) continue;

        if (
          !hasPrice ||
          !Number.isFinite(Number(option.price)) ||
          Number(option.price) <= 0
        ) {
          setMessage(
            `"${option.name}" ki valid Selling Price enter karo (ya khali chhodo).`
          );
          return;
        }

        if (hasMrp) {
          const optMrp = Number(option.mrp);
          const optPrice = Number(option.price);
          if (!Number.isFinite(optMrp) || optMrp <= 0) {
            setMessage(`"${option.name}" ka valid MRP enter karo.`);
            return;
          }
          if (optMrp < optPrice) {
            setMessage(
              `"${option.name}" ka MRP Selling Price se kam nahi ho sakta.`
            );
            return;
          }
        }
      }
    }

    const hasDuvetMrp = form.duvetCoverMrp.trim() !== "";
    const hasDuvetPrice = form.duvetCoverPrice.trim() !== "";
    if (hasDuvetMrp || hasDuvetPrice) {
      if (
        !hasDuvetPrice ||
        !Number.isFinite(Number(form.duvetCoverPrice)) ||
        Number(form.duvetCoverPrice) <= 0
      ) {
        setMessage("Duvet Cover add-on ki valid Selling Price enter karo.");
        return;
      }
      if (hasDuvetMrp) {
        const dMrp = Number(form.duvetCoverMrp);
        const dPrice = Number(form.duvetCoverPrice);
        if (!Number.isFinite(dMrp) || dMrp <= 0 || dMrp < dPrice) {
          setMessage(
            "Duvet Cover add-on ka MRP Selling Price se kam nahi ho sakta."
          );
          return;
        }
      }
    }

    setSaving(true);

    try {
      const uploadedUrls = await uploadImages();
      const allImages = [...existingImages, ...uploadedUrls];

      const setOptions: SetOption[] = isOptionalCategory
        ? form.setOptions
            .filter(
              (option) => option.price.trim() !== "" && Number(option.price) > 0
            )
            .map((option) => ({
              id: option.id,
              name: option.name,
              mrp: option.mrp.trim() !== "" ? Number(option.mrp) : 0,
              price: Number(option.price),
            }))
        : [];

      const productData = {
        name: form.name.trim(),
        category: form.category,
        hsn_code: "6304",
        mrp,
        price,
        duvet_cover_mrp:
          form.duvetCoverMrp.trim() !== "" ? Number(form.duvetCoverMrp) : null,
        duvet_cover_price:
          form.duvetCoverPrice.trim() !== ""
            ? Number(form.duvetCoverPrice)
            : null,
        fabric: form.fabric.trim(),
        size: form.size.trim(),
        color: form.color.trim(),
        description: form.description.trim(),
        stock,
        images: allImages,
        image: allImages[0] || null,
        set_options: setOptions,
      };

      let error;

      if (editingProduct) {
        const result = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingProduct.id);

        error = result.error;
      } else {
        const result = await supabase.from("products").insert(productData);

        error = result.error;
      }

      if (error) {
        throw new Error(error.message);
      }

      setMessage(
        editingProduct
          ? "Product successfully update ho gaya!"
          : "New product successfully add ho gaya!"
      );

      resetForm();
      setCurrentPage(1);
      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Kya aap "${product.name}" ko delete karna chahte hain?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setMessage("Delete failed: " + error.message);
      return;
    }

    if (editingProduct?.id === product.id) {
      resetForm();
    }

    setMessage("Product delete ho gaya.");

    if (products.length === 1 && currentPage > 1) {
      setCurrentPage((previous) => previous - 1);
    } else {
      setRefreshKey((previous) => previous + 1);
    }
  }

  async function toggleActive(product: Product) {
    const { error } = await supabase
      .from("products")
      .update({ is_active: !product.is_active })
      .eq("id", product.id);

    if (error) {
      setMessage("Status update nahi hua: " + error.message);
      return;
    }

    setMessage(
      product.is_active
        ? "Product website se hide ho gaya."
        : "Product website par active ho gaya."
    );

    setRefreshKey((previous) => previous + 1);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  const categoryLabel =
    form.category === "duvet-cover"
      ? "Duvet Cover"
      : form.category === "ac-comforter-set"
        ? "AC Comforter Set"
        : form.category === "comforter"
          ? "Comforter"
          : "Bedsheet";

  return (
    <main className="min-h-screen bg-[#f8f6f2] text-[#24211e]">
      <header className="border-b border-[#dedbd5] bg-white px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl tracking-[0.15em]">
              MuskCrave
            </h1>
            <p className="mt-1 text-[10px] tracking-[0.25em] text-[#8a8178]">
              PRODUCT MANAGEMENT
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="border border-[#d8d1c8] px-4 py-2 text-xs transition hover:bg-[#24211e] hover:text-white"
            >
              DASHBOARD
            </button>

            <button
              onClick={logout}
              className="bg-[#24211e] px-4 py-2 text-xs text-white transition hover:bg-[#66594c]"
            >
              LOG OUT
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 md:px-10">
        <div className="mb-8">
          <h2 className="font-serif text-3xl">Manage Products</h2>
          <p className="mt-2 text-sm text-[#817970]">
            Add, edit and manage your MuskCrave products.
          </p>
        </div>

        {message && (
          <div className="mb-6 border border-[#d8d1c8] bg-white px-5 py-3 text-sm">
            {message}
          </div>
        )}

        <section className="mb-12 bg-white p-5 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif text-2xl">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h3>

            {editingProduct && (
              <button
                onClick={resetForm}
                type="button"
                className="text-xs underline"
              >
                CANCEL EDIT
              </button>
            )}
          </div>

          <form onSubmit={saveProduct} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  PRODUCT NAME *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Enter product name"
                  className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none focus:border-[#8a8178]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  CATEGORY *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => updateCategory(e.target.value as Category)}
                  className="w-full border border-[#dedbd5] bg-white px-4 py-3 text-sm outline-none"
                >
                  <option value="bedsheet">Bedsheet</option>
                  <option value="pillow-covers">Pillow Covers</option>
                  <option value="comforter">Plain Comforter</option>
                  <option value="ac-comforter-set">AC Comforter Set</option>
                  <option value="duvet-cover">Duvet Cover</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  HSN CODE
                </label>
                <select
                  value="6304"
                  disabled
                  className="w-full border border-[#dedbd5] bg-[#f8f6f2] px-4 py-3 text-sm outline-none"
                >
                  <option value="6304">6304 - Other furnishing articles</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  MRP / ORIGINAL PRICE (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.mrp}
                  onChange={(e) => updateField("mrp", e.target.value)}
                  placeholder="Example: 999"
                  className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none"
                />
                <p className="mt-1 text-[11px] text-[#8a8178]">
                  Original price before discount.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  SELLING PRICE (₹) *
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  placeholder="Example: 799"
                  className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none"
                />
                <p className="mt-1 text-[11px] text-[#8a8178]">
                  Base product price.
                </p>
              </div>

              {form.mrp.trim() !== "" &&
                Number(form.mrp) > Number(form.price) &&
                Number(form.mrp) > 0 && (
                  <div className="border border-[#e7dfd2] bg-[#faf7f0] p-4 md:col-span-2">
                    <p className="text-xs tracking-wider text-[#817970]">
                      AUTOMATIC DISCOUNT PREVIEW
                    </p>
                    <p className="mt-2 font-serif text-xl">
                      {Math.round(
                        ((Number(form.mrp) - Number(form.price)) /
                          Number(form.mrp)) *
                          100
                      )}
                      % OFF
                    </p>
                    <p className="mt-1 text-xs text-[#817970]">
                      Customer saves ₹
                      {(Number(form.mrp) - Number(form.price)).toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>
                )}

              {form.setOptions.length > 0 && (
                <div className="border border-[#ded2c1] bg-[#faf7f0] p-4 md:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif text-xl">
                      {categoryLabel} Options &amp; Individual Prices (Optional)
                    </h4>
                    <span className="rounded-full bg-[#e9e2d6] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#4a4238]">
                      OPTIONAL
                    </span>
                  </div>

                  <p className="mb-4 mt-1 text-xs text-[#817970]">
                    Sirf un options ke MRP aur Selling Price bharein jo aap is
                    product ke liye dena chahte hain (jaise sirf 4 Pc aur 6 Pc).
                    Khali chhode gaye options website par nahi dikhenge.
                  </p>

                  <div className="space-y-3">
                    {form.setOptions.map((option, index) => (
                      <div
                        key={option.id}
                        className="grid gap-3 border-b border-[#e5ddd2] pb-4 sm:grid-cols-[1fr_150px_150px] sm:items-end"
                      >
                        <label className="text-sm sm:pb-2">
                          {index + 1}. {option.name}
                        </label>

                        <div>
                          <label className="mb-1 block text-[10px] tracking-wider text-[#817970]">
                            MRP (₹) (Optional)
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            value={option.mrp ?? ""}
                            onChange={(e) =>
                              updateSetOption(index, "mrp", e.target.value)
                            }
                            placeholder="Optional"
                            className="w-full border border-[#dedbd5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8a8178]"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[10px] tracking-wider text-[#817970]">
                            SELLING PRICE (₹) (Optional)
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            value={option.price ?? ""}
                            onChange={(e) =>
                              updateSetOption(index, "price", e.target.value)
                            }
                            placeholder="Optional"
                            className="w-full border border-[#dedbd5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8a8178]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(form.category === "ac-comforter-set" ||
                form.category === "comforter") && (
                <div className="border border-[#c9dcd9] bg-[#f4f8f7] p-4 md:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif text-lg">
                      Matching Duvet Cover Add-on Price (Optional)
                    </h4>
                    <span className="rounded-full bg-[#dceae7] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#264b46]">
                      OPTIONAL
                    </span>
                  </div>
                  <p className="mb-3 mt-1 text-xs text-[#61706d]">
                    Agar aap khali chhodenge, toh website par Duvet Cover add-on
                    offer nahi dikhega.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[10px] tracking-wider text-[#61706d]">
                        DUVET COVER MRP (₹) (Optional)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.duvetCoverMrp}
                        onChange={(e) =>
                          updateField("duvetCoverMrp", e.target.value)
                        }
                        placeholder="Example: 999"
                        className="w-full border border-[#dedbd5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8a8178]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] tracking-wider text-[#61706d]">
                        DUVET COVER SELLING PRICE (₹) (Optional)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.duvetCoverPrice}
                        onChange={(e) =>
                          updateField("duvetCoverPrice", e.target.value)
                        }
                        placeholder="Example: 599"
                        className="w-full border border-[#dedbd5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8a8178]"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  STOCK QUANTITY
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => updateField("stock", e.target.value)}
                  className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  FABRIC
                </label>
                <input
                  value={form.fabric}
                  onChange={(e) => updateField("fabric", e.target.value)}
                  placeholder="Cotton, Microfiber..."
                  className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  SIZE
                </label>
                <input
                  value={form.size}
                  onChange={(e) => updateField("size", e.target.value)}
                  placeholder="King Size, Queen Size..."
                  className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  COLOUR
                </label>
                <input
                  value={form.color}
                  onChange={(e) => updateField("color", e.target.value)}
                  placeholder="Beige, White, Grey..."
                  className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs tracking-wider">
                  PRODUCT PHOTOS
                </label>
                <input
                  id="product-images"
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  onChange={(e) =>
                    setSelectedFiles(Array.from(e.target.files || []))
                  }
                  className="w-full border border-[#dedbd5] bg-white px-3 py-2.5 text-xs"
                />
                <p className="mt-2 text-[11px] text-[#8a8178]">
                  Multiple photos select kar sakte hain. JPG aur PNG photos
                  automatically WebP mein convert hongi.
                </p>
              </div>
            </div>

            {(existingImages.length > 0 || selectedFiles.length > 0) && (
              <div className="space-y-4">
                {existingImages.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs tracking-wider">
                      PRODUCT PHOTOS (1st PHOTO = MAIN COVER PHOTO)
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {existingImages.map((url, index) => (
                        <div
                          key={`${url}-${index}`}
                          className="relative w-24 border border-[#dedbd5] bg-white p-1"
                        >
                          <span className="absolute left-1 top-1 bg-[#24211e] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {index === 0 ? "1st (Main)" : `#${index + 1}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeExistingImage(index)}
                            className="absolute right-1 top-1 bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
                            title="Remove photo"
                          >
                            ×
                          </button>
                          <img
                            src={url}
                            alt={`Photo ${index + 1}`}
                            className="h-20 w-full object-cover"
                          />
                          <div className="mt-1 flex justify-between gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => moveExistingImage(index, -1)}
                              className="flex-1 border border-[#dedbd5] py-0.5 text-[10px] disabled:opacity-30"
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              disabled={index === existingImages.length - 1}
                              onClick={() => moveExistingImage(index, 1)}
                              className="flex-1 border border-[#dedbd5] py-0.5 text-[10px] disabled:opacity-30"
                            >
                              →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedFiles.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs tracking-wider text-[#716b64]">
                      NEW SELECTED PHOTOS (IN ORDER)
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {selectedFiles.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="relative w-24 border border-[#dedbd5] bg-white p-1"
                        >
                          <span className="absolute left-1 top-1 bg-[#66594c] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            #{existingImages.length + index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeSelectedFile(index)}
                            className="absolute right-1 top-1 bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
                            title="Remove photo"
                          >
                            ×
                          </button>
                          <img
                            src={URL.createObjectURL(file)}
                            alt={file.name}
                            className="h-20 w-full object-cover"
                          />
                          <div className="mt-1 flex justify-between gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => moveSelectedFile(index, -1)}
                              className="flex-1 border border-[#dedbd5] py-0.5 text-[10px] disabled:opacity-30"
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              disabled={index === selectedFiles.length - 1}
                              onClick={() => moveSelectedFile(index, 1)}
                              className="flex-1 border border-[#dedbd5] py-0.5 text-[10px] disabled:opacity-30"
                            >
                              →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="mb-2 block text-xs tracking-wider">
                DESCRIPTION
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Write product description..."
                className="w-full border border-[#dedbd5] px-4 py-3 text-sm outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-[#24211e] px-8 py-3 text-xs tracking-[0.15em] text-white transition hover:bg-[#66594c] disabled:opacity-50"
            >
              {saving
                ? "PLEASE WAIT..."
                : editingProduct
                  ? "UPDATE PRODUCT"
                  : "SAVE PRODUCT"}
            </button>
          </form>
        </section>

        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-2xl">All Products</h3>
              <p className="mt-1 text-xs text-[#8a8178]">
                {totalProducts} products in your database
              </p>
            </div>

            <button
              onClick={() => setRefreshKey((previous) => previous + 1)}
              className="border border-[#d8d1c8] px-4 py-2 text-xs transition hover:bg-white"
            >
              REFRESH
            </button>
          </div>

          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product..."
              className="w-full border border-[#dedbd5] bg-white px-4 py-3 text-sm outline-none"
            />

            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-[#dedbd5] bg-white px-4 py-3 text-sm outline-none"
            >
              <option value="all">All Categories</option>
              <option value="bedsheet">Bedsheets</option>
              <option value="pillow-covers">Pillow Covers</option>
              <option value="comforter">Plain Comforter</option>
              <option value="ac-comforter-set">AC Comforter Set</option>
              <option value="duvet-cover">Duvet Cover</option>
            </select>
          </div>

          {loading ? (
            <div className="bg-white p-10 text-center text-sm">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white p-10 text-center text-sm text-[#817970]">
              No products found.
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => {
                const hasDiscount =
                  product.mrp !== null &&
                  Number(product.mrp) > Number(product.price);

                const discount = hasDiscount
                  ? Math.round(
                      ((Number(product.mrp) - Number(product.price)) /
                        Number(product.mrp)) *
                        100
                    )
                  : 0;

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-4 border border-[#e3dfd8] bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="h-24 w-24 shrink-0 bg-[#eeeae4]">
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="font-serif text-lg">{product.name}</h4>
                      <p className="mt-1 text-xs capitalize text-[#817970]">
                        {product.category} ·{" "}
                        {product.fabric || "Fabric not added"}
                      </p>
                      <p className="mt-1 text-xs text-[#817970]">
                        HSN: {product.hsn_code || "Not added"}
                      </p>
                      <p className="mt-2 text-xs">
                        {hasDiscount ? (
                          <>
                            <span className="text-[#817970] line-through">
                              ₹{Number(product.mrp).toLocaleString("en-IN")}
                            </span>{" "}
                            <strong>
                              ₹{Number(product.price).toLocaleString("en-IN")}
                            </strong>{" "}
                            <span className="text-green-700">
                              {discount}% OFF
                            </span>
                          </>
                        ) : (
                          <>₹{Number(product.price).toLocaleString("en-IN")}</>
                        )}
                        {" · "}Stock: {product.stock}
                      </p>

                      {product.set_options && product.set_options.length > 0 && (
                        <div className="mt-2 space-y-1 text-[11px] text-[#817970]">
                          {product.set_options.map((option) => (
                            <p key={option.id}>
                              {option.name}:{" "}
                              {Number(option.mrp) > Number(option.price) && (
                                <span className="line-through">
                                  ₹{Number(option.mrp).toLocaleString("en-IN")}{" "}
                                </span>
                              )}
                              <strong className="text-[#42382e]">
                                ₹{Number(option.price).toLocaleString("en-IN")}
                              </strong>
                            </p>
                          ))}
                        </div>
                      )}

                      {product.duvet_cover_price &&
                        Number(product.duvet_cover_price) > 0 && (
                          <p className="mt-1 text-[11px] text-teal-800">
                            Duvet Cover Add-on: ₹
                            {Number(product.duvet_cover_price).toLocaleString(
                              "en-IN"
                            )}
                          </p>
                        )}

                      <p className="mt-1 text-[11px] text-[#817970]">
                        {product.is_active
                          ? "Active on website"
                          : "Hidden from website"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => editProduct(product)}
                        className="border border-[#d8d1c8] px-3 py-2 text-xs transition hover:bg-[#f8f6f2]"
                      >
                        EDIT
                      </button>

                      <button
                        onClick={() => toggleActive(product)}
                        className="border border-[#d8d1c8] px-3 py-2 text-xs transition hover:bg-[#f8f6f2]"
                      >
                        {product.is_active ? "HIDE" : "ACTIVATE"}
                      </button>

                      <button
                        onClick={() => deleteProduct(product)}
                        className="border border-red-200 px-3 py-2 text-xs text-red-700 transition hover:bg-red-50"
                      >
                        DELETE
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && totalProducts > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#e3dfd8] bg-white p-4">
              <p className="text-xs text-[#817970]">
                Page {currentPage} of {totalPages} · Showing {products.length}{" "}
                of {totalProducts} products
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((previous) => previous - 1)}
                  className="border border-[#d8d1c8] px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
                >
                  PREVIOUS
                </button>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((previous) => previous + 1)}
                  className="border border-[#d8d1c8] px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
                >
                  NEXT
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}