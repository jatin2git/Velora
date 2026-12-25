export async function sendOrderAlert(order: {
  id?: string | number;
  customerName?: string;
  phone?: string;
  totalAmount?: number | string;
  itemsSummary?: string;
  address?: string;
}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn("Telegram env vars missing; skipping alert.");
    return;
  }

  const message = [
    `🛍️ *New Order — MuskCrave*`,
    order.id ? `*Order ID:* #${order.id}` : "",
    order.customerName ? `*Customer:* ${order.customerName}` : "",
    order.phone ? `*Phone:* ${order.phone}` : "",
    order.totalAmount ? `*Total:* ₹${order.totalAmount}` : "",
    order.itemsSummary ? `*Items:* ${order.itemsSummary}` : "",
    order.address ? `*Address:* ${order.address}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "Markdown",
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error("Telegram alert failed:", errText);
    }
  } catch (err) {
    console.error("Telegram alert error:", err);
  }
}