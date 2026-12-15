"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "../lib/supabase";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "";
  const [copied, setCopied] = useState(false);
  const [orderDetails, setOrderDetails] = useState<any>(null);

  // Fetch saved order details from Supabase to show live receipt
  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;
    async function fetchOrder() {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .or(`id.eq.${orderId},order_id.eq.${orderId}`)
        .maybeSingle();

      if (!cancelled && data) {
        setOrderDetails(data);
      }
    }

    fetchOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const handleCopyOrderId = () => {
    if (!orderId) return;
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1C1B18] flex flex-col">
      {/* Top Minimal Header */}
      <header className="border-b border-[#E5E0D6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-5 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="font-serif text-2xl tracking-[0.16em] text-[#1C1B18]"
          >
            MuskCrave
          </Link>
          <span className="text-[10px] tracking-[0.25em] uppercase text-stone-500">
            Order Confirmation
          </span>
        </div>
      </header>

      {/* Main Confirmation Card */}
      <section className="flex-1 flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-xl rounded-3xl border border-[#E5E0D6] bg-white p-6 sm:p-10 shadow-xs space-y-6">
          {/* Top Success Header */}
          <div className="text-center space-y-2.5">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#E6F4EA] border border-[#C4E5CE] flex items-center justify-center">
              <span className="text-2xl font-bold text-[#1C6E32]">✓</span>
            </div>

            <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#4A7C59] pt-1">
              Thank You for Your Order
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1B18]">
              Order Confirmed
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
              Your MuskCrave handloom bedding order has been received and is
              being prepared for dispatch in Panipat.
            </p>
          </div>

          {/* Order ID Box with Copy Button */}
          <div className="rounded-2xl border border-[#E5E0D6] bg-[#FAF8F5] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                Your Order ID
              </p>
              <p className="mt-1 font-mono text-base sm:text-lg font-bold text-[#1C1B18] select-all">
                {orderId ? `#${orderId}` : "#CONFIRMED"}
              </p>
            </div>

            {orderId && (
              <button
                type="button"
                onClick={handleCopyOrderId}
                className="rounded-full border border-[#1C1B18] px-4 py-2 text-xs font-semibold text-[#1C1B18] hover:bg-[#1C1B18] hover:text-white transition"
              >
                {copied ? "✓ Copied" : "Copy Order ID"}
              </button>
            )}
          </div>

          {/* Live Order Summary from Supabase (if available) */}
          {orderDetails && (
            <div className="rounded-2xl border border-[#E5E0D6] p-4 sm:p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                <span className="font-bold uppercase tracking-wider text-stone-500">
                  Order Summary
                </span>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-semibold text-[#1C1B18]">
                  {orderDetails.payment_method || "Prepaid"}
                </span>
              </div>

              <div className="space-y-1.5 text-stone-600">
                {(orderDetails.customer_name || orderDetails.first_name) && (
                  <p>
                    <span className="text-stone-400">Customer:</span>{" "}
                    <span className="font-semibold text-[#1C1B18]">
                      {orderDetails.customer_name ||
                        `${orderDetails.first_name} ${
                          orderDetails.last_name || ""
                        }`}
                    </span>
                  </p>
                )}

                {(orderDetails.address || orderDetails.city) && (
                  <p>
                    <span className="text-stone-400">Delivering to:</span>{" "}
                    <span className="text-[#1C1B18]">
                      {[
                        orderDetails.address,
                        orderDetails.city,
                        orderDetails.state,
                        orderDetails.pin,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </p>
                )}
              </div>

              {orderDetails.total !== undefined && (
                <div className="flex items-center justify-between border-t border-stone-100 pt-2.5 text-sm font-bold text-[#1C1B18]">
                  <span>Total Amount</span>
                  <span>
                    ₹{Number(orderDetails.total).toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 3-Step Dispatch Timeline */}
          <div className="rounded-2xl border border-stone-200/80 p-4 sm:p-5 text-left space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              What Happens Next
            </p>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#245C36] text-white text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  ✓
                </span>
                <div>
                  <p className="font-bold text-[#1C1B18]">Order Placed</p>
                  <p className="text-stone-500">
                    We have received your order details.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full border border-[#245C36] text-[#245C36] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <p className="font-bold text-[#1C1B18]">
                    Quality Check &amp; Packing (Panipat)
                  </p>
                  <p className="text-stone-500">
                    Every piece is inspected for weave, print &amp; finish
                    before packing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full border border-stone-300 text-stone-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <p className="font-semibold text-stone-700">
                    Express Dispatch (3–5 Business Days)
                  </p>
                  <p className="text-stone-500">
                    Tracking details will be shared on your mobile number.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              href="/bedsheet"
              className="flex-1 text-center rounded-full bg-[#1C1B18] hover:bg-stone-800 py-3.5 px-6 text-xs font-bold tracking-[0.18em] uppercase text-white transition"
            >
              Continue Shopping
            </Link>

            <Link
              href="/"
              className="flex-1 text-center rounded-full border border-[#1C1B18] hover:bg-stone-100 py-3.5 px-6 text-xs font-bold tracking-[0.18em] uppercase text-[#1C1B18] transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm text-stone-500">
          Loading your order details...
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}