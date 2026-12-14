
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type OrderItem = {
  product?: {
    id?: string | number;
    name?: string;
    price?: number;
    mrp?: number;
    image?: string;
    images?: string[];
  };
  id?: string | number;
  name?: string;
  title?: string;
  price?: number;
  quantity?: number;
  qty?: number;
  selectedSet?: {
    id: string;
    name: string;
    mrp: number;
    price: number;
    description?: string;
    contents?: string;
  } | null;
  unitPrice?: number;
  unitMrp?: number;
};

type Order = {
  id: number | string;
  order_reference?: string | null;
  customer_name: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  email: string;
  total: number;
  status: string;
  created_at: string;
  delivered_at?: string | null;
  items: OrderItem[] | null;
};

type ReturnRequest = {
  id: number;
  order_id: number;
  user_id: string;
  reason: string;
  status: string;
  created_at: string;
};

type PackingEntry = {
  orderNumber: number;
  orderId: string;
  setName: string;
  quantity: number;
};

type PackingGroup = {
  key: string;
  productName: string;
  image: string;
  entries: PackingEntry[];
};

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [updatingReturnId, setUpdatingReturnId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [packingDate, setPackingDate] = useState(getLocalDate);

  const loadOrders = useCallback(async (manualRefresh = false) => {
    if (manualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setStatusMessage("");
    setAccessDenied(false);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("role")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (adminError) throw adminError;

      if (!admin || !["owner", "staff"].includes(admin.role)) {
        setOrders([]);
        setReturnRequests([]);
        setAccessDenied(true);
        return;
      }

      const { data, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      const { data: requests, error: requestsError } = await supabase
        .from("return_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (requestsError) throw requestsError;

      setOrders((data ?? []) as Order[]);
      setReturnRequests((requests ?? []) as ReturnRequest[]);
    } catch (err) {
      console.error("Admin orders error:", err);
      setError(
        "Orders ya return requests load nahi ho paaye. Database connection aur RLS permissions check karein."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (
    order: Order,
    newStatus: string
  ) => {
    if (!ORDER_STATUSES.includes(newStatus)) return;
    if (newStatus === order.status) return;

    setUpdatingOrderId(String(order.id));
    setStatusMessage("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        router.replace("/admin/login");
        return;
      }

      const deliveredAt =
        newStatus === "Delivered"
          ? new Date().toISOString()
          : null;

      const { data, error: updateError } = await supabase
        .from("orders")
        .update({
          status: newStatus,
          delivered_at: deliveredAt,
        })
        .eq("id", order.id)
        .select("id")
        .maybeSingle();

      if (updateError) throw updateError;

      if (!data) {
        throw new Error(
          "Order update nahi hua. Supabase UPDATE policy check karein."
        );
      }

      setOrders((currentOrders) =>
        currentOrders.map((currentOrder) =>
          currentOrder.id === order.id
            ? {
                ...currentOrder,
                status: newStatus,
                delivered_at: deliveredAt,
              }
            : currentOrder
        )
      );

      setStatusMessage(
        `Order ${order.order_reference || order.id} ka status ${newStatus} ho gaya.`
      );
    } catch (err) {
      console.error("Order status update error:", err);
      setStatusMessage(
        "Status save nahi hua. Supabase mein admin UPDATE permission check karein."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleReturnDecision = async (
    request: ReturnRequest,
    newStatus: "Approved" | "Rejected"
  ) => {
    if (request.status !== "Pending") return;

    setUpdatingReturnId(request.id);
    setStatusMessage("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        router.replace("/admin/login");
        return;
      }

      const { data, error: updateError } = await supabase
        .from("return_requests")
        .update({ status: newStatus })
        .eq("id", request.id)
        .eq("status", "Pending")
        .select("id, status")
        .maybeSingle();

      if (updateError) throw updateError;

      if (!data) {
        throw new Error("Return request update nahi hui.");
      }

      setReturnRequests((current) =>
        current.map((item) =>
          item.id === request.id
            ? { ...item, status: newStatus }
            : item
        )
      );

      setStatusMessage(
        `Return request for order ${request.order_id} ${newStatus.toLowerCase()} ho gayi.`
      );
    } catch (err) {
      console.error("Return request update error:", err);
      setStatusMessage(
        "Return request update nahi hui. Supabase admin UPDATE permission check karein."
      );
    } finally {
      setUpdatingReturnId(null);
    }
  };

  const handleLogout = async () => {
    const { error: logoutError } = await supabase.auth.signOut();

    if (logoutError) {
      setError("Logout nahi ho paaya. Dobara try karein.");
      return;
    }

    router.replace("/admin/login");
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      filterStatus === "All" ||
      (order.status || "Pending") === filterStatus;

    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      !query ||
      String(order.id).toLowerCase().includes(query) ||
      (order.order_reference || "").toLowerCase().includes(query) ||
      (order.customer_name || "").toLowerCase().includes(query) ||
      (order.mobile || "").toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const pendingReturnRequests = returnRequests.filter(
    (request) => request.status === "Pending"
  );

  const packingGroups = useMemo(() => {
    const groups = new Map<string, PackingGroup>();

    const dateOrders = orders
      .filter(
        (order) =>
          order.created_at &&
          getLocalDateFromTimestamp(order.created_at) === packingDate
      )
      .sort(
        (a, b) =>
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
      );

    dateOrders.forEach((order, orderIndex) => {
      const items = Array.isArray(order.items) ? order.items : [];

      items.forEach((item) => {
        const productName =
          item.product?.name || item.name || item.title || "Product";

        const productId = item.product?.id ?? item.id ?? productName;

        const selectedSet = item.selectedSet;
        const setId = selectedSet?.id || selectedSet?.name || "default";

        const key = `${productId}-${setId}`;

        const quantity = Math.max(
          1,
          Number(item.quantity ?? item.qty ?? 1)
        );

        const image =
          item.product?.image ||
          item.product?.images?.[0] ||
          "";

        if (!groups.has(key)) {
          groups.set(key, {
            key,
            productName,
            image,
            entries: [],
          });
        }

        groups.get(key)!.entries.push({
          orderNumber: orderIndex + 1,
          orderId: order.order_reference || String(order.id),
          setName: selectedSet?.name || "Standard",
          quantity,
        });
      });
    });

    return Array.from(groups.values());
  }, [orders, packingDate]);

  const formattedPackingDate = new Date(
    `${packingDate}T12:00:00`
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const handlePrintPacking = () => {
    if (packingGroups.length === 0) {
      setStatusMessage("Is date ke liye koi order nahi mila.");
      return;
    }

    window.print();
  };

  return (
    <main className="min-h-screen bg-[#f8f6f2] text-[#24211e]">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          #packing-print,
          #packing-print * {
            visibility: visible !important;
          }

          #packing-print {
            display: block !important;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: #211e1a !important;
            font-family: Arial, sans-serif;
          }

          .packing-header {
            border-bottom: 2px solid #211e1a;
            padding-bottom: 14px;
            margin-bottom: 22px;
          }

          .packing-group {
            break-inside: avoid;
            page-break-inside: avoid;
            border: 1px solid #d8d2c9;
            border-radius: 8px;
            padding: 14px;
            margin-bottom: 15px;
          }

          .packing-image {
            width: 100px;
            height: 100px;
            object-fit: contain;
            border: 1px solid #e5e0d8;
            border-radius: 6px;
            background: white;
          }

          .packing-entry {
            display: grid;
            grid-template-columns: 42px minmax(0, 1fr) 65px;
            align-items: center;
            gap: 8px;
            border-top: 1px solid #e8e3dc;
            padding: 9px 0;
            font-size: 11px;
          }

          .packing-number {
            font-size: 13px;
            font-weight: bold;
          }

          .packing-set {
            display: block;
            margin-top: 3px;
            color: #62584d;
            font-size: 10px;
          }

          .packing-quantity {
            text-align: right;
            font-weight: bold;
            white-space: nowrap;
          }
        }

        @media screen {
          #packing-print {
            display: none;
          }
        }
      `}</style>

      <header className="border-b border-[#ddd8d0] px-5 py-6 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-[10px] tracking-[0.4em] text-[#8a8178]">
              MuskCrave ADMINISTRATION
            </p>
            <h1 className="mt-3 font-serif text-4xl md:text-5xl">
              Orders
            </h1>
            <p className="mt-2 text-sm text-[#716b64]">
              Manage your customer orders.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => void loadOrders(true)}
              disabled={loading || refreshing}
              className="border border-[#24211e] px-5 py-3 text-[10px] tracking-[0.2em] transition hover:bg-[#e9e4dc] disabled:opacity-50"
            >
              {refreshing ? "REFRESHING..." : "REFRESH ORDERS"}
            </button>

            <button
              onClick={handleLogout}
              className="bg-[#24211e] px-5 py-3 text-[10px] tracking-[0.2em] text-white transition hover:bg-[#51483f]"
            >
              LOGOUT
            </button>
          </div>
        </div>
      </header>

      <section className="px-5 py-10 md:px-12 md:py-12">
        <div className="mx-auto max-w-7xl">
          {statusMessage && (
            <div className="mb-6 border border-[#ddd8d0] bg-white p-4 text-sm">
              {statusMessage}
            </div>
          )}

          {!loading && !error && !accessDenied && (
            <>
              <div className="mb-8 grid gap-4 sm:grid-cols-2">
                <div className="border border-[#ddd8d0] bg-white p-6">
                  <p className="text-[10px] tracking-[0.25em] text-[#8a8178]">
                    TOTAL ORDERS
                  </p>
                  <p className="mt-2 font-serif text-4xl">
                    {orders.length}
                  </p>
                </div>

                <div className="border border-[#ddd8d0] bg-white p-6">
                  <p className="text-[10px] tracking-[0.25em] text-[#8a8178]">
                    MATCHING ORDERS
                  </p>
                  <p className="mt-2 font-serif text-4xl">
                    {filteredOrders.length}
                  </p>
                </div>
              </div>

              <div className="mb-10">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-3xl">
                      Return Requests
                    </h2>
                    <p className="mt-1 text-sm text-[#716b64]">
                      Review and manage customer return requests.
                    </p>
                  </div>

                  <p className="text-xs tracking-[0.15em] text-[#8a8178]">
                    PENDING: {pendingReturnRequests.length}
                  </p>
                </div>

                {returnRequests.length === 0 ? (
                  <div className="border border-[#ddd8d0] bg-white p-8 text-center">
                    <p className="font-serif text-xl">
                      No Return Requests
                    </p>
                    <p className="mt-2 text-sm text-[#716b64]">
                      Customer return requests will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {returnRequests.map((request) => {
                      const relatedOrder = orders.find(
                        (order) =>
                          Number(order.id) === Number(request.order_id)
                      );

                      const isUpdating =
                        updatingReturnId === request.id;

                      return (
                        <article
                          key={request.id}
                          className="border border-[#ddd8d0] bg-white p-6"
                        >
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div>
                              <p className="text-[9px] tracking-[0.25em] text-[#8a8178]">
                                ORDER ID
                              </p>
                              <p className="mt-2 font-serif text-xl">
                                {relatedOrder?.order_reference ||
                                  request.order_id}
                              </p>
                              <p className="mt-1 text-xs text-[#716b64]">
                                Database ID: {request.order_id}
                              </p>
                            </div>

                            <div className="sm:text-right">
                              <p className="text-[9px] tracking-[0.25em] text-[#8a8178]">
                                RETURN STATUS
                              </p>
                              <span
                                className={`mt-2 inline-block border px-4 py-2 text-xs tracking-[0.1em] ${
                                  request.status === "Approved"
                                    ? "border-green-200 bg-green-50 text-green-800"
                                    : request.status === "Rejected"
                                      ? "border-red-200 bg-red-50 text-red-800"
                                      : "border-[#ddd8d0] bg-[#f8f6f2] text-[#716b64]"
                                }`}
                              >
                                {request.status}
                              </span>
                            </div>
                          </div>

                          <div className="mt-5 border-t border-[#eee9e2] pt-5">
                            <p className="text-[9px] tracking-[0.2em] text-[#8a8178]">
                              CUSTOMER
                            </p>
                            <p className="mt-2 text-sm">
                              {relatedOrder?.customer_name || "Customer"}
                            </p>
                            {relatedOrder?.mobile && (
                              <p className="mt-1 text-sm text-[#716b64]">
                                {relatedOrder.mobile}
                              </p>
                            )}
                          </div>

                          <div className="mt-5">
                            <p className="text-[9px] tracking-[0.2em] text-[#8a8178]">
                              RETURN REASON
                            </p>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7">
                              {request.reason}
                            </p>
                          </div>

                          <p className="mt-4 text-[10px] text-[#8a8178]">
                            REQUEST DATE:{" "}
                            {new Date(request.created_at).toLocaleString("en-IN")}
                          </p>

                          {request.status === "Pending" && (
                            <div className="mt-6 flex flex-wrap gap-3 border-t border-[#eee9e2] pt-5">
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  void handleReturnDecision(request, "Approved")
                                }
                                className="bg-[#24211e] px-6 py-3 text-[10px] tracking-[0.15em] text-white transition hover:bg-[#51483f] disabled:opacity-50"
                              >
                                {isUpdating ? "SAVING..." : "APPROVE"}
                              </button>

                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  void handleReturnDecision(request, "Rejected")
                                }
                                className="border border-[#24211e] px-6 py-3 text-[10px] tracking-[0.15em] transition hover:bg-[#e9e4dc] disabled:opacity-50"
                              >
                                REJECT
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mb-8 border border-[#ddd8d0] bg-white p-5">
                <h2 className="font-serif text-2xl">
                  Packing PDF
                </h2>
                <p className="mt-1 text-sm text-[#716b64]">
                  Date select karke us din ke orders ki packing sheet print karein.
                </p>

                <div className="mt-5 flex flex-wrap items-end gap-4">
                  <div>
                    <label
                      htmlFor="packing-date"
                      className="mb-2 block text-xs tracking-[0.15em] text-[#716b64]"
                    >
                      ORDER DATE
                    </label>
                    <input
                      id="packing-date"
                      type="date"
                      value={packingDate}
                      onChange={(event) =>
                        setPackingDate(event.target.value)
                      }
                      className="border border-[#cfc7bc] bg-white px-4 py-3 text-sm"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handlePrintPacking}
                    disabled={packingGroups.length === 0}
                    className="bg-[#24211e] px-6 py-3 text-xs tracking-[0.15em] text-white transition hover:bg-[#51483f] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    PRINT PACKING PDF
                  </button>

                  <p className="text-sm text-[#716b64]">
                    {packingGroups.length} product/set groups
                  </p>
                </div>
              </div>

              <div className="mb-5 border border-[#ddd8d0] bg-white p-5">
                <label
                  htmlFor="order-search"
                  className="mb-3 block text-xs tracking-[0.15em] text-[#716b64]"
                >
                  SEARCH ORDERS
                </label>

                <input
                  id="order-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Order ID, customer name or mobile number..."
                  className="w-full border border-[#cfc7bc] bg-white px-4 py-3 text-sm outline-none focus:border-[#24211e]"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="mt-3 border border-[#24211e] px-4 py-2 text-xs transition hover:bg-[#e9e4dc]"
                  >
                    CLEAR SEARCH
                  </button>
                )}
              </div>

              <div className="mb-8 flex flex-col gap-4 border border-[#ddd8d0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-serif text-2xl">
                    Filter Orders
                  </h2>
                  <p className="mt-1 text-sm text-[#716b64]">
                    Orders ko unke current status ke hisaab se dekho.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="order-status-filter"
                    className="text-xs tracking-[0.1em] text-[#716b64]"
                  >
                    STATUS
                  </label>

                  <select
                    id="order-status-filter"
                    value={filterStatus}
                    onChange={(event) => setFilterStatus(event.target.value)}
                    className="min-w-44 border border-[#cfc7bc] bg-white px-4 py-3 text-sm outline-none focus:border-[#24211e]"
                  >
                    <option value="All">All Orders</option>
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      setFilterStatus("All");
                      setSearchQuery("");
                    }}
                    className="border border-[#24211e] px-4 py-3 text-xs transition hover:bg-[#e9e4dc]"
                  >
                    CLEAR ALL
                  </button>
                </div>
              </div>

              <p className="mb-5 text-sm text-[#716b64]">
                Showing {filteredOrders.length} of {orders.length} orders
                {filterStatus !== "All" ? ` — ${filterStatus}` : ""}
                {searchQuery.trim() ? ` — Search: "${searchQuery.trim()}"` : ""}.
              </p>
            </>
          )}

          {loading && (
            <div className="py-20 text-center">
              <p className="font-serif text-2xl">Loading orders...</p>
              <p className="mt-3 text-sm text-[#716b64]">
                Connecting to your database.
              </p>
            </div>
          )}

          {accessDenied && (
            <div className="border border-[#ddd8d0] bg-white px-6 py-16 text-center">
              <h2 className="font-serif text-3xl">Access Restricted</h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#716b64]">
                This account does not have an authorized MuskCrave admin role.
              </p>
              <button
                onClick={handleLogout}
                className="mt-7 bg-[#24211e] px-6 py-3 text-xs tracking-[0.2em] text-white hover:bg-[#51483f]"
              >
                LOGOUT
              </button>
            </div>
          )}

          {error && (
            <div className="border border-red-200 bg-white p-6">
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={() => void loadOrders(true)}
                className="mt-5 border border-[#24211e] px-5 py-3 text-xs tracking-[0.15em] hover:bg-[#f3f0eb]"
              >
                TRY AGAIN
              </button>
            </div>
          )}

          {!loading && !error && !accessDenied && orders.length === 0 && (
            <div className="border-y border-[#ddd8d0] py-20 text-center">
              <p className="font-serif text-3xl italic text-[#b8aea2]">
                NO ORDERS YET
              </p>
              <p className="mt-4 text-sm text-[#716b64]">
                Customer orders will appear here once available.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            !accessDenied &&
            orders.length > 0 &&
            filteredOrders.length === 0 && (
              <div className="border-y border-[#ddd8d0] py-16 text-center">
                <p className="font-serif text-3xl">
                  No Matching Orders
                </p>
                <p className="mt-3 text-sm text-[#716b64]">
                  Search ya status filter ke hisaab se koi order nahi mila.
                </p>
                <button
                  onClick={() => {
                    setFilterStatus("All");
                    setSearchQuery("");
                  }}
                  className="mt-6 bg-[#24211e] px-6 py-3 text-xs tracking-[0.15em] text-white transition hover:bg-[#51483f]"
                >
                  CLEAR SEARCH AND FILTER
                </button>
              </div>
            )}

          {!loading &&
            !error &&
            !accessDenied &&
            filteredOrders.length > 0 && (
              <div className="space-y-8">
                {filteredOrders.map((order) => {
                  const items = Array.isArray(order.items) ? order.items : [];
                  const isUpdating = updatingOrderId === String(order.id);

                  return (
                    <article
                      key={order.id}
                      className="border border-[#ddd8d0] bg-white"
                    >
                      <div className="flex flex-col gap-4 border-b border-[#ddd8d0] bg-[#f3f0eb] p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-[9px] tracking-[0.3em] text-[#8a8178]">
                            ORDER ID
                          </p>
                          <p className="mt-2 font-serif text-xl">
                            {order.order_reference || order.id}
                          </p>
                          <p className="mt-2 text-xs text-[#716b64]">
                            Database ID: {order.id}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <label
                            htmlFor={`status-${order.id}`}
                            className="text-[9px] tracking-[0.25em] text-[#8a8178]"
                          >
                            ORDER STATUS
                          </label>

                          <div className="mt-2">
                            <select
                              id={`status-${order.id}`}
                              value={
                                ORDER_STATUSES.includes(order.status)
                                  ? order.status
                                  : "Pending"
                              }
                              disabled={isUpdating}
                              onChange={(event) =>
                                void handleStatusChange(order, event.target.value)
                              }
                              className="min-w-40 border border-[#cfc7bc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#24211e] disabled:opacity-50"
                            >
                              {!ORDER_STATUSES.includes(order.status) && (
                                <option value="Pending">Pending</option>
                              )}

                              {ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </div>

                          {isUpdating && (
                            <p className="mt-2 text-xs text-[#716b64]">
                              Saving status...
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid gap-8 p-6 lg:grid-cols-2">
                        <div>
                          <h2 className="text-[10px] tracking-[0.3em] text-[#8a8178]">
                            CUSTOMER DETAILS
                          </h2>

                          <div className="mt-5 space-y-3 break-words text-sm">
                            <p><span className="text-[#8a8178]">Name: </span>{order.customer_name}</p>
                            <p><span className="text-[#8a8178]">Mobile: </span>{order.mobile}</p>
                            <p><span className="text-[#8a8178]">Email: </span>{order.email}</p>
                            <p><span className="text-[#8a8178]">Address: </span>{order.address}</p>
                            <p><span className="text-[#8a8178]">City: </span>{order.city}</p>
                            <p><span className="text-[#8a8178]">State: </span>{order.state}</p>
                            <p><span className="text-[#8a8178]">PIN: </span>{order.pin}</p>
                          </div>
                        </div>

                        <div>
                          <h2 className="text-[10px] tracking-[0.3em] text-[#8a8178]">
                            ORDER ITEMS
                          </h2>

                          {items.length === 0 ? (
                            <p className="mt-5 text-sm text-[#716b64]">
                              No item details available for this order.
                            </p>
                          ) : (
                            <div className="mt-5 space-y-4">
                              {items.map((item, index) => {
                                const name =
                                  item.product?.name ||
                                  item.name ||
                                  item.title ||
                                  "Product";

                                const selectedSet = item.selectedSet;

                                const price = Number(
                                  item.unitPrice ??
                                  selectedSet?.price ??
                                  item.product?.price ??
                                  item.price ??
                                  0
                                );

                                const mrp = Number(
                                  item.unitMrp ??
                                  selectedSet?.mrp ??
                                  item.product?.mrp ??
                                  price
                                );

                                const quantity = Number(
                                  item.quantity ?? item.qty ?? 1
                                );

                                const hasDiscount = mrp > price && mrp > 0;

                                return (
                                  <div
                                    key={
                                      item.id ??
                                      item.product?.id ??
                                      `${order.id}-${index}`
                                    }
                                    className="flex justify-between gap-5 border-b border-[#ddd8d0] pb-4"
                                  >
                                    <div>
                                      <p className="font-serif text-lg">{name}</p>

                                      {selectedSet?.name && (
                                        <p className="mt-2 text-xs font-medium text-[#856b45]">
                                          Set: {selectedSet.name}
                                        </p>
                                      )}

                                      <p className="mt-1 text-[10px] tracking-[0.15em] text-[#8a8178]">
                                        QTY: {quantity}
                                      </p>

                                      <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-medium">
                                          ₹{price.toLocaleString("en-IN")}
                                        </span>

                                        {hasDiscount && (
                                          <span className="text-xs text-[#999187] line-through">
                                            ₹{mrp.toLocaleString("en-IN")}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <p className="shrink-0 text-sm font-medium">
                                      ₹{(price * quantity).toLocaleString("en-IN")}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          <div className="mt-6 flex justify-between border-t border-[#ddd8d0] pt-5">
                            <span className="text-[10px] tracking-[0.2em]">
                              ORDER TOTAL
                            </span>
                            <span className="font-serif text-2xl">
                              ₹{Number(order.total).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-[#ddd8d0] px-6 py-4">
                        <p className="text-[9px] tracking-[0.15em] text-[#8a8178]">
                          ORDER DATE:{" "}
                          {order.created_at
                            ? new Date(order.created_at).toLocaleString("en-IN")
                            : "Not available"}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
        </div>
      </section>

      <div id="packing-print" className="packing-sheet">
        <div className="packing-header">
          <h1 className="text-2xl font-bold tracking-wide">
            MUSKCRAVE
          </h1>

          <p className="mt-2 text-sm font-semibold">
            PACKING LIST — {formattedPackingDate}
          </p>

          <p className="mt-2 text-xs text-gray-600">
            Total Orders:{" "}
            {new Set(
              packingGroups.flatMap((group) =>
                group.entries.map((entry) => entry.orderNumber)
              )
            ).size}
            {"  "} | {"  "}
            Product Groups: {packingGroups.length}
          </p>
        </div>

        {packingGroups.map((group) => (
          <div
            key={group.key}
            className="packing-group"
          >
            <div className="flex items-start gap-4">
              {group.image ? (
                <img
                  src={group.image}
                  alt={group.productName}
                  className="packing-image h-24 w-24 shrink-0 object-contain"
                />
              ) : (
                <div className="packing-image flex h-24 w-24 shrink-0 items-center justify-center text-xs">
                  No Image
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h2 className="mb-3 text-base font-bold">
                  {group.productName}
                </h2>

                <div>
                  {group.entries.map((entry, index) => (
                    <div
                      key={`${group.key}-${entry.orderId}-${index}`}
                      className="packing-entry"
                    >
                      <span className="packing-number">
                        #{entry.orderNumber}
                      </span>

                      <div className="min-w-0">
                        <p className="break-all font-semibold">
                          {entry.orderId}
                        </p>

                        <span className="packing-set">
                          {entry.setName}
                        </span>
                      </div>

                      <span className="packing-quantity">
                        Qty: {entry.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

function getLocalDateFromTimestamp(timestamp: string) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
