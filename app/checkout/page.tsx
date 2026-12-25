"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../Components/CartContext";
import { useOrders, PaymentMethod } from "../Components/OrdersContext";
import { supabase } from "../lib/supabase";

type CheckoutStep = 1 | 2 | 3;

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const { createOrder } = useOrders();
  const router = useRouter();

  const [step, setStep] = useState<CheckoutStep>(1);
  const [bagExpanded, setBagExpanded] = useState(true);

  // Step 1: Mobile Login
  const [mobile, setMobile] = useState("");
  const [fetchingProfile, setFetchingProfile] = useState(false);
  const [returningCustomer, setReturningCustomer] = useState(false);

  // Step 2: Address
  const [fullName, setFullName] = useState("");
  const [houseNo, setHouseNo] = useState("");
  const [roadArea, setRoadArea] = useState("");
  const [pin, setPin] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [landmark, setLandmark] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinVerified, setPinVerified] = useState(false);

  // Step 3: Payment (Only Prepaid or COD)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Prepaid");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto-fetch City & State when 6-digit Indian Pincode is entered
  useEffect(() => {
    if (pin.length !== 6) {
      setPinVerified(false);
      return;
    }

    let cancelled = false;
    async function lookupPincode() {
      setPinLoading(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
        const data = await res.json();
        if (
          !cancelled &&
          Array.isArray(data) &&
          data[0]?.Status === "Success" &&
          data[0]?.PostOffice?.length > 0
        ) {
          const po = data[0].PostOffice[0];
          setCity(po.District || po.Block || "");
          setStateName(po.State || "");
          setPinVerified(true);
        } else if (!cancelled) {
          setPinVerified(false);
        }
      } catch {
        if (!cancelled) setPinVerified(false);
      } finally {
        if (!cancelled) setPinLoading(false);
      }
    }

    lookupPincode();
    return () => {
      cancelled = true;
    };
  }, [pin]);

  // Price Calculations (Clean without extra advance/online discounts)
  const totalItemsCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const mrpTotal = cartItems.reduce(
    (sum, item) =>
      sum +
      (item.unitMrp > item.unitPrice ? item.unitMrp : item.unitPrice) *
        item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const saleDiscount = Math.max(0, mrpTotal - subtotal);
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const finalTotal = subtotal + shipping;

  // Step 1 Handler: Check Supabase for existing customer details & auto-fill
  const handleContinueLogin = async () => {
    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setError("");
    setFetchingProfile(true);

    try {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .or(`mobile.eq.${mobile},customer_mobile.eq.${mobile}`)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) {
        const savedName =
          data.customer_name ||
          [data.first_name, data.last_name].filter(Boolean).join(" ") ||
          "";
        const savedAddress = String(
          data.address || data.customer_address || ""
        );
        const savedCity = data.city || data.customer_city || "";
        const savedState = data.state || data.customer_state || "";
        const savedPin = String(data.pin || data.pincode || "");
        const savedEmail = data.email || data.customer_email || "";

        if (savedName && !fullName) setFullName(savedName);
        if (savedAddress && !houseNo) {
          const parts = savedAddress.split(",").map((p) => p.trim());
          setHouseNo(parts[0] || savedAddress);
          if (parts[1] && !roadArea) setRoadArea(parts.slice(1).join(", "));
        }
        if (savedPin && !pin) setPin(savedPin.slice(0, 6));
        if (savedCity && !city) setCity(savedCity);
        if (savedState && !stateName) setStateName(savedState);
        if (
          savedEmail &&
          !savedEmail.endsWith("@muskcrave.in") &&
          !email
        ) {
          setEmail(savedEmail);
        }

        setReturningCustomer(true);
      } else {
        setReturningCustomer(false);
      }
    } catch {
      setReturningCustomer(false);
    } finally {
      setFetchingProfile(false);
      setStep(2);
    }
  };

  // Step 2 Handler
  const handleContinueAddress = () => {
    if (!fullName.trim()) {
      setError("Please enter your Full Name.");
      return;
    }
    if (!houseNo.trim()) {
      setError("Please enter House No. / Building Name.");
      return;
    }
    if (!roadArea.trim()) {
      setError("Please enter Road Name / Area Colony.");
      return;
    }
    if (!/^[0-9]{6}$/.test(pin)) {
      setError("Please enter a valid 6-digit Pincode.");
      return;
    }
    if (!city.trim() || !stateName.trim()) {
      setError("Please enter your City and State.");
      return;
    }
    setError("");
    setStep(3);
  };

  // Step 3: Final Place Order (Saves directly to Supabase via OrdersContext)
  const handlePlaceOrder = async () => {
    if (loading) return;

    if (cartItems.length === 0) {
      setError("Your bag is empty.");
      return;
    }

    setError("");
    setLoading(true);

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || "Customer";
    const lastName = nameParts.slice(1).join(" ") || "-";

    const combinedAddress = [
      houseNo.trim(),
      roadArea.trim(),
      landmark.trim() ? `Near ${landmark.trim()}` : "",
      altPhone.trim() ? `Alt Ph: ${altPhone.trim()}` : "",
    ]
      .filter(Boolean)
      .join(", ");

    const resolvedEmail =
      email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? email.trim()
        : `${mobile}@muskcrave.in`;

    try {
      const orderId = await createOrder(
        cartItems,
        {
          firstName,
          lastName,
          mobile,
          address: combinedAddress,
          city: city.trim(),
          state: stateName.trim(),
          pin: pin.trim(),
          email: resolvedEmail,
        },
        subtotal,
        shipping,
        finalTotal,
        paymentMethod
      );

      // Telegram alert bhejein (order success hone ke baad)
      const itemsSummary = cartItems
        .map(
          (item) =>
            `${item.product.name}${
              item.selectedSet ? ` (${item.selectedSet.name})` : ""
            } x${item.quantity}`
        )
        .join(", ");

      const fullAddressText = `${combinedAddress}, ${city.trim()}, ${stateName.trim()} - ${pin.trim()}`;

      try {
        await fetch("/api/notify-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: orderId,
            customerName: fullName.trim(),
            phone: mobile,
            totalAmount: finalTotal.toLocaleString("en-IN"),
            itemsSummary: `${itemsSummary} [${paymentMethod}]`,
            address: fullAddressText,
          }),
        });
      } catch (notifyErr) {
        console.error("Telegram notification failed:", notifyErr);
      }

      clearCart();
      router.push(`/order-success?orderId=${orderId}`);
    } catch (err) {
      console.error("Order placement error:", err);
      setError("Order could not be placed. Please try again.");
      setLoading(false);
    }
  };

  const handleBackClick = () => {
    setError("");
    if (step === 3) setStep(2);
    else if (step === 2) setStep(1);
    else router.push("/cart");
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1C1B18]">
      {/* TOP HEADER WITH BACK + STEPPER + LOGO */}
      <header className="sticky top-0 z-30 border-b border-[#E5E0D6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBackClick}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1B18] hover:opacity-70 transition"
            >
              <span className="text-base">←</span>
              <span>Checkout</span>
            </button>

            <Link
              href="/"
              className="font-serif text-2xl sm:text-[26px] tracking-[0.16em] text-[#1C1B18]"
            >
              MuskCrave
            </Link>
          </div>

          {/* 3-STEP PROGRESS STEPPER */}
          <div className="mt-4 flex items-center justify-center">
            <div className="flex items-center w-full max-w-md">
              {/* Step 1: Login */}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setStep(1);
                }}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition ${
                    step > 1
                      ? "bg-[#245C36] border-[#245C36] text-white"
                      : step === 1
                      ? "border-[#1C1B18] bg-white text-[#1C1B18]"
                      : "border-stone-300 bg-white text-stone-400"
                  }`}
                >
                  {step > 1 ? "✓" : "1"}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    step >= 1 ? "text-[#1C1B18]" : "text-stone-400"
                  }`}
                >
                  Login
                </span>
              </button>

              <div
                className={`flex-1 h-[1.5px] mx-2 -mt-4 transition ${
                  step > 1 ? "bg-[#245C36]" : "bg-stone-300"
                }`}
              />

              {/* Step 2: Address */}
              <button
                type="button"
                onClick={() => {
                  if (step > 2) {
                    setError("");
                    setStep(2);
                  }
                }}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition ${
                    step > 2
                      ? "bg-[#245C36] border-[#245C36] text-white"
                      : step === 2
                      ? "border-[#1C1B18] bg-white text-[#1C1B18]"
                      : "border-stone-300 bg-white text-stone-400"
                  }`}
                >
                  {step > 2 ? "✓" : "2"}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    step >= 2 ? "text-[#1C1B18]" : "text-stone-400"
                  }`}
                >
                  Address
                </span>
              </button>

              <div
                className={`flex-1 h-[1.5px] mx-2 -mt-4 transition ${
                  step > 2 ? "bg-[#245C36]" : "bg-stone-300"
                }`}
              />

              {/* Step 3: Payment */}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition ${
                    step === 3
                      ? "border-[#1C1B18] bg-white text-[#1C1B18]"
                      : "border-stone-300 bg-white text-stone-400"
                  }`}
                >
                  3
                </span>
                <span
                  className={`text-xs font-semibold ${
                    step === 3 ? "text-[#1C1B18]" : "text-stone-400"
                  }`}
                >
                  Payment
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <section className="mx-auto max-w-6xl px-4 sm:px-8 py-8 lg:py-12">
        {cartItems.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E0D6] bg-white py-20 px-6 text-center">
            <p className="font-serif text-3xl italic text-[#8A8178]">
              Your Bag is Empty
            </p>
            <p className="mt-2 text-xs text-stone-500">
              Explore our Panipat handloom bedsheets and AC comforter sets.
            </p>
            <Link
              href="/bedsheet"
              className="mt-7 inline-block rounded-full bg-[#1C1B18] px-8 py-3.5 text-xs font-bold tracking-[0.2em] uppercase text-white transition hover:bg-stone-800"
            >
              Shop Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* LEFT COLUMN: STICKY BAG SUMMARY */}
            <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#1C1B18]">
                  Bag ({totalItemsCount}{" "}
                  {totalItemsCount === 1 ? "item" : "items"})
                </h2>
                <button
                  type="button"
                  onClick={() => setBagExpanded(!bagExpanded)}
                  className="text-xs font-medium text-stone-500 hover:text-stone-900 lg:hidden"
                >
                  {bagExpanded ? "Hide" : "View items"}
                </button>
              </div>

              {bagExpanded && (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 rounded-2xl border border-[#E5E0D6] bg-white p-3.5 shadow-2xs"
                    >
                      <img
                        src={
                          item.product.image ||
                          item.product.images?.[0] ||
                          "/MuskCrave-luxury-bedroom-hero.webp"
                        }
                        alt={item.product.name}
                        className="w-20 h-20 rounded-xl object-cover bg-[#EFECE6] shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#1C1B18] line-clamp-2 leading-snug">
                          {item.product.name}
                        </p>

                        <p className="mt-1 text-xs text-stone-500">
                          {item.selectedSet
                            ? `Option: ${item.selectedSet.name}`
                            : item.product.size || "Standard"}
                          {" / "}Qty: {item.quantity}
                        </p>

                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1C1B18]">
                            ₹
                            {(item.unitPrice * item.quantity).toLocaleString(
                              "en-IN"
                            )}
                          </span>
                          {item.unitMrp > item.unitPrice && (
                            <span className="text-xs text-stone-400 line-through">
                              ₹
                              {(item.unitMrp * item.quantity).toLocaleString(
                                "en-IN"
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl border border-[#E5E0D6] bg-white/80 px-4 py-3 flex items-center justify-between text-xs text-stone-600">
                <span>✓ Dispatched from Panipat</span>
                <span>✓ 7-Day Easy Returns</span>
              </div>
            </div>

            {/* RIGHT COLUMN: 3-STEP EXPRESS CHECKOUT FLOW */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E5E0D6] bg-white p-5 sm:p-8 shadow-2xs">
                {/* STEP 1: LOGIN (MOBILE NUMBER) */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-2">
                        Enter Mobile No*
                      </label>
                      <div className="flex items-center rounded-full border border-stone-300 focus-within:border-[#1C1B18] px-4 py-3 bg-white transition">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1B18] pr-3 border-r border-stone-200">
                          <span className="w-5 h-5 rounded-full bg-[#25D366] text-white text-[10px] flex items-center justify-center font-bold">
                            ✆
                          </span>
                          +91
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          value={mobile}
                          onChange={(e) => {
                            setMobile(e.target.value.replace(/\D/g, ""));
                            setError("");
                          }}
                          placeholder="Enter 10-digit Mobile No*"
                          className="flex-1 pl-3 text-sm outline-none bg-transparent"
                        />
                      </div>
                      <p className="mt-2 text-[11px] text-stone-500">
                        Order updates &amp; saved address will be fetched
                        automatically.
                      </p>
                    </div>

                    {error && (
                      <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleContinueLogin}
                      disabled={fetchingProfile}
                      className={`w-full rounded-full py-3.5 text-sm font-bold text-white transition disabled:opacity-60 ${
                        mobile.length === 10
                          ? "bg-[#4A7C59] hover:bg-[#3b6648]"
                          : "bg-stone-300 hover:bg-stone-400"
                      }`}
                    >
                      {fetchingProfile ? "Checking details..." : "Continue"}
                    </button>

                    <p className="text-center text-[11px] text-stone-500">
                      By proceeding, I agree to the{" "}
                      <span className="underline">T&amp;C</span> &amp;{" "}
                      <span className="underline">Privacy Policy</span>
                    </p>
                  </div>
                )}

                {/* STEP 2: DELIVERY ADDRESS (AUTO-FILLED FROM SUPABASE + PINCODE) */}
                {step === 2 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-1">
                      <div>
                        <h3 className="text-base font-bold text-[#1C1B18]">
                          Delivery Address
                        </h3>
                        {returningCustomer && (
                          <p className="text-[11px] font-medium text-[#1C6E32] mt-0.5">
                            ✓ Saved address loaded from your previous order
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-stone-500">
                        +91 {mobile}
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                        Full Name*
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                        House No. / Building Name*
                      </label>
                      <input
                        type="text"
                        value={houseNo}
                        onChange={(e) => setHouseNo(e.target.value)}
                        placeholder="House / Flat No., Building Name"
                        className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                        Road Name / Area Colony*
                      </label>
                      <input
                        type="text"
                        value={roadArea}
                        onChange={(e) => setRoadArea(e.target.value)}
                        placeholder="Street, Sector, Colony"
                        className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                        Pincode*
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          maxLength={6}
                          value={pin}
                          onChange={(e) =>
                            setPin(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="Enter 6-digit Pincode"
                          className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition"
                        />
                        {pinLoading && (
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-stone-400">
                            Checking...
                          </span>
                        )}
                        {pinVerified && !pinLoading && (
                          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#1C6E32] text-white text-xs flex items-center justify-center">
                            ✓
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                          City*
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="City"
                            className={`w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition ${
                              pinVerified ? "bg-stone-100" : "bg-white"
                            }`}
                          />
                          {pinVerified && city && (
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#1C6E32] text-white text-xs flex items-center justify-center">
                              ✓
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                          State*
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={stateName}
                            onChange={(e) => setStateName(e.target.value)}
                            placeholder="State"
                            className={`w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition ${
                              pinVerified ? "bg-stone-100" : "bg-white"
                            }`}
                          />
                          {pinVerified && stateName && (
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#1C6E32] text-white text-xs flex items-center justify-center">
                              ✓
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                        Nearby Famous Place / Shop / School, etc. (Optional)
                      </label>
                      <input
                        type="text"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="Landmark"
                        className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                          Alternate Ph No (Optional)
                        </label>
                        <input
                          type="tel"
                          maxLength={10}
                          value={altPhone}
                          onChange={(e) =>
                            setAltPhone(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="Alternate phone"
                          className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#1C1B18] mb-1.5">
                          Email (Optional)
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="For invoice copy"
                          className="w-full rounded-full border border-stone-300 focus:border-[#1C1B18] px-4 py-3 text-sm outline-none transition"
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleContinueAddress}
                      className="w-full rounded-full bg-[#4A7C59] hover:bg-[#3b6648] py-3.5 text-sm font-bold text-white transition mt-2"
                    >
                      Continue
                    </button>
                  </div>
                )}

                {/* STEP 3: PAYMENT METHOD + BILL DETAILS */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-[#1C1B18]">
                        Payment Method
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1C6E32] uppercase tracking-wider">
                        ✓ 100% SAFE PAYMENTS
                      </span>
                    </div>

                    {/* Clean Payment Options (Prepaid & COD only) */}
                    <div className="divide-y divide-stone-200 border border-stone-200 rounded-2xl overflow-hidden">
                      <label
                        onClick={() => setPaymentMethod("Prepaid")}
                        className={`flex items-start justify-between gap-3 p-4 cursor-pointer transition ${
                          paymentMethod === "Prepaid"
                            ? "bg-[#F4F9F5]"
                            : "bg-white hover:bg-stone-50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center ${
                              paymentMethod === "Prepaid"
                                ? "border-[#245C36]"
                                : "border-stone-400"
                            }`}
                          >
                            {paymentMethod === "Prepaid" && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#245C36]" />
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#1C1B18]">
                              Pay Online (Prepaid)
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5">
                              UPI · Google Pay · PhonePe · Cards · Net Banking
                            </p>
                          </div>
                        </div>
                      </label>

                      <label
                        onClick={() => setPaymentMethod("COD")}
                        className={`flex items-start justify-between gap-3 p-4 cursor-pointer transition ${
                          paymentMethod === "COD"
                            ? "bg-[#F4F9F5]"
                            : "bg-white hover:bg-stone-50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center ${
                              paymentMethod === "COD"
                                ? "border-[#245C36]"
                                : "border-stone-400"
                            }`}
                          >
                            {paymentMethod === "COD" && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#245C36]" />
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#1C1B18]">
                              Pay COD (Cash on Delivery)
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5">
                              Pay when your order arrives at your doorstep
                            </p>
                          </div>
                        </div>
                      </label>
                    </div>

                    {/* BILL DETAILS */}
                    <div className="space-y-3 pt-1">
                      <h4 className="text-sm font-bold text-[#1C1B18]">
                        Bill Details
                      </h4>

                      <div className="space-y-2 text-xs sm:text-sm">
                        <div className="flex justify-between text-stone-600">
                          <span>Items</span>
                          <span className="font-medium text-[#1C1B18]">
                            {totalItemsCount}
                          </span>
                        </div>

                        <div className="flex justify-between text-stone-600">
                          <span>Item total</span>
                          <span className="font-medium text-[#1C1B18]">
                            ₹{mrpTotal.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {saleDiscount > 0 && (
                          <div className="flex justify-between text-[#1C6E32]">
                            <span>Product Discount</span>
                            <span>
                              -₹{saleDiscount.toLocaleString("en-IN")}
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between text-stone-600">
                          <span>Delivery fee</span>
                          <span className="font-medium text-[#1C1B18]">
                            {shipping === 0
                              ? "₹0 (FREE)"
                              : `₹${shipping.toLocaleString("en-IN")}`}
                          </span>
                        </div>

                        <div className="flex justify-between border-t border-stone-200 pt-2.5 text-base font-bold text-[#1C1B18]">
                          <span>Total amount</span>
                          <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    </div>

                    {/* DELIVERY ADDRESS PREVIEW */}
                    <div className="rounded-xl border border-stone-200 bg-[#FAF8F5] p-4 flex items-start justify-between gap-3">
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-[#1C1B18] text-sm">
                          Delivery Address
                        </p>
                        <p className="font-semibold text-stone-800">
                          {fullName} · +91 {mobile}
                        </p>
                        <p className="text-stone-600 leading-relaxed">
                          {houseNo}, {roadArea}
                          {landmark ? `, Near ${landmark}` : ""}, {city},{" "}
                          {stateName} - {pin}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-bold text-[#245C36] underline shrink-0"
                      >
                        Edit
                      </button>
                    </div>

                    {error && (
                      <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    {/* STICKY PLACE ORDER FOOTER BAR */}
                    <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[11px] text-stone-500">
                          Total amount
                        </p>
                        <span className="text-xl font-extrabold text-[#1C1B18]">
                          ₹{finalTotal.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handlePlaceOrder}
                        disabled={loading}
                        className="rounded-full bg-[#4A7C59] hover:bg-[#3b6648] px-8 py-3.5 text-sm font-bold text-white shadow-sm transition disabled:opacity-50"
                      >
                        {loading
                          ? "Placing Order..."
                          : paymentMethod === "COD"
                          ? "Place COD Order"
                          : "Place Order"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}