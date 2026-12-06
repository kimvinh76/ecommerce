import Order from "../models/Order.js";
import { updateOrderService } from "../services/OrderService.js";
// Thoi gian tu huy (phut) cho don thanh toan that bai.
const DEFAULT_CANCEL_MINUTES = 20;
// Thoi gian tu huy (ngay) cho don chua thanh toan.
const DEFAULT_UNPAID_CANCEL_DAYS = 1;
// chu kỳ job chạy (ms) để quét và hủy đơn quá hạn.
const DEFAULT_POLL_INTERVAL_MS = 30000;
const ONLINE_PAYMENT_METHODS = ["MOMO", "PAYOS", "VNPAY"];

function parseMinutes(value, fallback) {
  const parsed = Number(value);
  if (Number.isFinite(parsed) && parsed > 0) return parsed;
  return fallback;
}

function parseMs(value, fallback) {
  const parsed = Number(value);
  if (Number.isFinite(parsed) && parsed > 0) return parsed;
  return fallback;
}

function parseDays(value, fallback) {
  const parsed = Number(value);
  if (Number.isFinite(parsed) && parsed > 0) return parsed;
  return fallback;
}

export function startAutoCancelOrders() {
  const minutes = parseMinutes(
    process.env.ORDER_AUTO_CANCEL_MINUTES,
    DEFAULT_CANCEL_MINUTES,
  );
  const intervalMs = parseMs(
    process.env.ORDER_AUTO_CANCEL_POLL_MS,
    DEFAULT_POLL_INTERVAL_MS,
  );
  const unpaidDays = parseDays(
    process.env.ORDER_AUTO_CANCEL_UNPAID_DAYS,
    DEFAULT_UNPAID_CANCEL_DAYS,
  );

  const cancelBefore = () => new Date(Date.now() - minutes * 60 * 1000);
  const cancelUnpaidBefore = () =>
    new Date(Date.now() - unpaidDays * 24 * 60 * 60 * 1000);

  const cancelExpiredOrders = async (filter, label) => {
    const expiredOrders = await Order.find(filter).select("_id customerId").lean();
    if (expiredOrders.length === 0) return 0;

    let canceledCount = 0;
    for (const order of expiredOrders) {
      try {
        await updateOrderService(
          order._id,
          order.customerId,
          "canceled",
          "failed",
        );
        canceledCount += 1;
      } catch (err) {
        console.error(
          `[auto-cancel] Failed to cancel ${label} order ${order._id}:`,
          err?.message || err,
        );
      }
    }
    return canceledCount;
  };

  const run = async () => {
    try {
      const failedCutoff = cancelBefore();
      const unpaidCutoff = cancelUnpaidBefore();

      const failedCount = await cancelExpiredOrders(
        {
          purchaseStatus: "pending",
          paymentStatus: "failed",
          paymentMethod: { $in: ONLINE_PAYMENT_METHODS },
          createdAt: { $lte: failedCutoff },
        },
        "failed",
      );

      const unpaidCount = await cancelExpiredOrders(
        {
          purchaseStatus: "pending",
          paymentStatus: "unpaid",
          paymentMethod: { $in: ONLINE_PAYMENT_METHODS },
          createdAt: { $lte: unpaidCutoff },
        },
        "unpaid",
      );

      if (failedCount > 0) {
        console.log(
          `[auto-cancel] Canceled ${failedCount} failed order(s) and restored stock before ${failedCutoff.toISOString()}`,
        );
      }

      if (unpaidCount > 0) {
        console.log(
          `[auto-cancel] Canceled ${unpaidCount} unpaid order(s) and restored stock before ${unpaidCutoff.toISOString()}`,
        );
      }
    } catch (error) {
      console.error("[auto-cancel] Failed to cancel orders:", error.message);
    }
  };

  run();
  return setInterval(run, intervalMs);
}
