import Order from "../models/Order.js";
import crypto from "crypto";
import axios from "axios";
// import { payos } from '../config/payosconfig.js';
import OrderDetail from "../models/OrderDetail.js";
import Book from "../models/Book.js";
import {
  buildOrderCanceledMail,
  buildOrderFailedMail,
  buildOrderSuccessMail,
} from "../utils/MailTemplate.js";
import { sendMail } from "./mail.service.js";
import User from "../models/User.js";
import { updateOrderService } from "./OrderService.js";

function normalizeOrderCode(order) {
  if (order.payosOrderId) return order.payosOrderId;
  return (
    Number(
      String(order._id)
        .slice(-6)
        .replace(/[^0-9]/g, ""),
    ) || Number(String(Date.now()).slice(-6))
  );
}

function isHostMatch(rawUrl, allowedHost) {
  try {
    const hostname = new URL(String(rawUrl)).hostname.toLowerCase();
    const normalizedAllowedHost = String(allowedHost).toLowerCase();
    return hostname === normalizedAllowedHost;
  } catch {
    return false;
  }
}

function buildTransferContent(orderCode) {
  return `SUPERBOOK-${orderCode}`;
}

function isMongoObjectId(value) {
  return /^[a-fA-F0-9]{24}$/.test(String(value || ""));
}

function buildVietQrUrl({
  bankBin,
  accountNumber,
  accountName,
  amount,
  content,
}) {
  const encodedContent = encodeURIComponent(content);
  const encodedName = encodeURIComponent(accountName);
  return `https://img.vietqr.io/image/${bankBin}-${accountNumber}-compact2.png?amount=${amount}&addInfo=${encodedContent}&accountName=${encodedName}`;
}

function createQrTransferPayment(order) {
  const bankBin = process.env.BANK_BIN || "970422";
  const accountNumber = process.env.BANK_ACCOUNT_NUMBER || "19036479412018";
  const accountName = process.env.BANK_ACCOUNT_NAME || "SUPER BOOKSTORE";

  const orderCode = normalizeOrderCode(order);
  const content = buildTransferContent(orderCode);
  const qrCodeUrl = buildVietQrUrl({
    bankBin,
    accountNumber,
    accountName,
    amount: order.totalAmount,
    content,
  });

  return {
    orderCode,
    content,
    qrCodeUrl,
    bank: {
      bankBin,
      accountNumber,
      accountName,
    },
  };
}

function getVnpTnxRef(order, forceNew = false) {
  if (!forceNew && order.payosOrderId) return String(order.payosOrderId);
  const raw = `${Date.now()}${Math.floor(Math.random() * 90) + 10}`;
  return raw.slice(-12);
}

function getClientIp(reqLike) {
  const forwarded = reqLike?.headers?.["x-forwarded-for"];
  let ip = "";

  if (typeof forwarded === "string" && forwarded.length > 0) {
    ip = forwarded.split(",")[0].trim();
  } else {
    ip = reqLike?.ip || reqLike?.connection?.remoteAddress || "";
  }

  if (!ip) return "127.0.0.1";

  // Express may return IPv4-mapped IPv6 format, e.g. ::ffff:127.0.0.1
  if (ip.startsWith("::ffff:")) {
    ip = ip.replace("::ffff:", "");
  }

  if (ip === "::1") {
    return "127.0.0.1";
  }

  const ipv4Regex =
    /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
  if (ipv4Regex.test(ip)) {
    return ip;
  }

  return "127.0.0.1";
}

// Gom cac truong can thiet de tao chu ky HMAC theo MoMo docs.
function buildMomoRawSignature(data) {
  return [
    `accessKey=${data.accessKey}`,
    `amount=${data.amount}`,
    `extraData=${data.extraData}`,
    `ipnUrl=${data.ipnUrl}`,
    `orderId=${data.orderId}`,
    `orderInfo=${data.orderInfo}`,
    `partnerCode=${data.partnerCode}`,
    `redirectUrl=${data.redirectUrl}`,
    `requestId=${data.requestId}`,
    `requestType=${data.requestType}`,
  ].join("&");
}
//loai requestType: captureWallet, payWithMethod, payWithATM
function resolveMomoRequestType(reqLike = {}) {
  const reqRequestType =
    reqLike?.query?.requestType || reqLike?.body?.requestType;
  const requestType = String(
    reqRequestType || process.env.MOMO_REQUEST_TYPE || "captureWallet",
  ).trim();

  const supportedRequestTypes = [
    "captureWallet",
    "payWithMethod",
    "payWithATM",
  ];

  if (!supportedRequestTypes.includes(requestType)) {
    throw new Error(
      `MOMO_REQUEST_TYPE khong hop le: ${requestType}. Ho tro: ${supportedRequestTypes.join(", ")}`,
    );
  }

  return requestType;
}

async function createMomoPayment(order, reqLike = {}, options = {}) {
  // Tao giao dich MoMo: build payload, ky request va goi API sandbox.
  const { forceNewOrderId = false } = options;
  const endpoint = String(
    process.env.MOMO_ENDPOINT ||
      "https://test-payment.momo.vn/v2/gateway/api/create",
  ).trim();
  const partnerCode = String(process.env.MOMO_PARTNER_CODE || "").trim();
  const accessKey = String(process.env.MOMO_ACCESS_KEY || "").trim();
  const secretKey = String(process.env.MOMO_SECRET_KEY || "").trim();
  const defaultReturnUrl = `http://localhost:${process.env.PORTBE || 8080}${process.env.API_TAG || "/api/v1"}/payment/momo-return`;
  const defaultIpnUrl = `http://localhost:${process.env.PORTBE || 8080}${process.env.API_TAG || "/api/v1"}/payment/momo-ipn`;
  const redirectUrl = String(
    process.env.MOMO_RETURN_URL || defaultReturnUrl,
  ).trim();
  const ipnUrl = String(process.env.MOMO_IPN_URL || defaultIpnUrl).trim();

  const isPlaceholder = (value) =>
    !value || String(value).trim().startsWith("YOUR_");

  if (
    isPlaceholder(partnerCode) ||
    isPlaceholder(accessKey) ||
    isPlaceholder(secretKey)
  ) {
    throw new Error(
      "Chua cau hinh MoMo sandbox. Vui long cap nhat MOMO_PARTNER_CODE, MOMO_ACCESS_KEY, MOMO_SECRET_KEY trong backend/.env",
    );
  }

  const requestId = `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  const orderId = getVnpTnxRef(order, forceNewOrderId);
  const orderInfo = `Thanh toan don hang ${orderId}`;
  const requestType = resolveMomoRequestType(reqLike);
  const amount = String(Math.round(Number(order.totalAmount || 0)));
  const extraData = "";

  const rawSignature = buildMomoRawSignature({
    accessKey,
    amount,
    extraData,
    ipnUrl,
    orderId,
    orderInfo,
    partnerCode,
    redirectUrl,
    requestId,
    requestType,
  });

  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(rawSignature)
    .digest("hex");

  const payload = {
    partnerCode,
    accessKey,
    partnerName: "Super Book",
    storeId: "SuperBookStore",
    requestId,
    amount,
    orderId,
    orderInfo,
    redirectUrl,
    ipnUrl,
    lang: "vi",
    requestType,
    autoCapture: true,
    extraData,
    signature,
  };

  let result;
  try {
    const response = await axios.post(endpoint, payload, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
      timeout: 15000,
    });
    result = response?.data;
  } catch (error) {
    const rawData = error?.response?.data;
    const dataPreview =
      typeof rawData === "string"
        ? rawData.slice(0, 300)
        : JSON.stringify(rawData || {}).slice(0, 300);
    console.error("[momo] gateway error detail", {
      status: error?.response?.status,
      server: error?.response?.headers?.server,
      cfRay: error?.response?.headers?.["cf-ray"],
      contentType: error?.response?.headers?.["content-type"],
      endpoint,
      partnerCode,
      requestType,
      dataPreview,
    });
    const gatewayMessage =
      error?.response?.data?.message || error?.message || "MoMo gateway error";
    throw new Error(`Khong tao duoc giao dich MoMo: ${gatewayMessage}`);
  }

  if (!result?.payUrl) {
    if (String(result?.resultCode) !== "0") {
      throw new Error(result?.message || "MoMo tao giao dich that bai");
    }
    if (!result?.deeplink && !result?.qrCodeUrl) {
      throw new Error("MoMo did not return a usable payment URL");
    }
  }

  return {
    orderId,
    requestId,
    paymentUrl: result.payUrl || result.deeplink || result.qrCodeUrl,
    deeplink: result.deeplink,
    qrCodeUrl: result.qrCodeUrl,
    resultCode: result.resultCode,
    message: result.message,
  };
}

async function handleMomoResult({ orderId, resultCode }) {
  const order = await Order.findOne({
    $or: [
      { payosOrderId: Number(orderId) },
      { paymentLinkId: String(orderId) },
    ],
  });

  if (!order) {
    throw new Error("Order not found for payment transaction");
  }

  if (order.purchaseStatus === "canceled") {
    if (order.paymentStatus !== "failed") {
      order.paymentStatus = "failed";
      await order.save();
    }
    // Don da bi huy: khong cho chuyen sang paid, chi tra FAILED.
    console.warn("[payment] Ignore paid callback for canceled order", {
      orderId: String(order._id),
      orderCode: String(orderId),
      paymentMethod: order.paymentMethod,
    });
    return {
      orderId: order._id,
      orderCode: orderId,
      paymentMethod: order.paymentMethod,
      status: "FAILED",
      // Dung cho UI hien thi ly do that bai.
      reason: "ORDER_CANCELED",
    };
  }

  const isSuccess = String(resultCode) === "0";
  if (isSuccess) {
    if (order.paymentStatus !== "paid") {
      // 1. Nếu đơn đang là "Chờ xác nhận" (pending), chuẩn bị trạng thái mới là "Đang xử lý" (processing)

      const newPurchaseStatus = order.purchaseStatus === "pending" ? "processing" : order.purchaseStatus;
      await updateOrderService(order._id, order.customerId, newPurchaseStatus, "paid");
    }
    return {
      orderId: order._id,
      orderCode: orderId,
      paymentMethod: order.paymentMethod,
      status: "PAID",
    };
  }

  if (order.paymentStatus !== "failed") {
    // 2. GỌI HÀM UPDATE CỦA HỆ THỐNG
    await updateOrderService(order._id, order.customerId, order.purchaseStatus, "failed");
  }
  return {
    orderId: order._id,
    orderCode: orderId,
    paymentMethod: order.paymentMethod,
    status: "FAILED",
  };
}

export async function createPaymentService(orderId, customerId, reqLike = {}) {
  // Ham dieu phoi chinh: kiem tra don, chon dung luong thanh toan theo paymentMethod.
  const order = await Order.findById(orderId);
  if (!order) {
    throw new Error(`Order with id ${orderId} not found`);
  }

  if (order.customerId.toString() !== customerId.toString()) {
    throw new Error("You are not authorize to create payment for this order");
  }

  if (!["PAYOS", "MOMO", "VNPAY"].includes(order.paymentMethod)) {
    throw new Error("This order does not use online payment method");
  }

  if (order.paymentStatus === "paid") {
    return {
      orderId: order._id,
      orderCode: order.payosOrderId,
      alreadyPaid: true,
      message: "Order is already paid",
    };
  }

  const requestedFallback = String(
    reqLike?.body?.fallback || reqLike?.query?.fallback || "",
  )
    .trim()
    .toLowerCase();

  const requestedMethod = String(
    reqLike?.body?.paymentMethod || reqLike?.query?.paymentMethod || "",
  )
    .trim()
    .toUpperCase();

  // Cho phép đổi phương thức thanh toán online khi đơn chưa thanh toán
  if (
    ["PAYOS", "MOMO", "VNPAY"].includes(requestedMethod) &&
    requestedMethod !== order.paymentMethod
  ) {
    order.paymentMethod = requestedMethod;
    order.paymentLink = undefined;
    order.paymentLinkId = undefined;
    await order.save();
  }

  // Nếu người dùng chủ động xác nhận chuyển từ MoMo sang Chuyển khoản VietQR
  if (order.paymentMethod === "MOMO" && requestedFallback === "vietqr") {
    order.paymentMethod = "PAYOS";
    order.paymentLink = undefined;
    order.paymentLinkId = undefined;
    await order.save();
  }

  if (order.paymentMethod === "VNPAY") {
    const { paymentUrl, txnRef } = createVnpayPayment(order, reqLike, {
      forceNewOrderId: true,
    });

    order.payosOrderId = Number(txnRef);
    order.paymentLink = paymentUrl;
    order.paymentLinkId = txnRef;
    await order.save();

    return {
      orderId: order._id,
      orderCode: txnRef,
      amount: order.totalAmount,
      paymentUrl,
    };
  }

  if (order.paymentMethod === "MOMO") {
    // MoMo: neu da co link con hop le thi dung lai, tranh tao giao dich trung lap.
    const clientIp = getClientIp(reqLike);

    // Nếu đơn chưa failed và đã có link MoMo hợp lệ, reuse link cũ để tránh tạo giao dịch trùng.
    const isExistingMomoLink =
      Boolean(order.paymentLink && order.paymentLinkId) &&
      !isHostMatch(order.paymentLink, "img.vietqr.io");
    const canReusePaymentLink =
      order.paymentStatus !== "failed" &&
      order.paymentStatus !== "paid" &&
      isExistingMomoLink;

    if (canReusePaymentLink) {
      return {
        orderId: order._id,
        orderCode: String(order.payosOrderId || order.paymentLinkId),
        amount: order.totalAmount,
        paymentUrl: order.paymentLink,
        deeplink: undefined,
        qrCodeUrl: undefined,
      };
    }

    // Đơn failed thì tạo orderId gateway mới để thanh toán lại.
    const shouldForceNewMomoOrderId = order.paymentStatus === "failed";
    try {
      const { paymentUrl, orderId, requestId, deeplink, qrCodeUrl } =
        await createMomoPayment(order, reqLike, {
          forceNewOrderId: shouldForceNewMomoOrderId,
        });

      console.log("[momo] create payment", {
        orderId: String(order._id),
        momoOrderId: orderId,
        requestId,
        amount: order.totalAmount,
        clientIp,
        requestType: resolveMomoRequestType(reqLike),
        returnUrl: process.env.MOMO_RETURN_URL,
        partnerCode: process.env.MOMO_PARTNER_CODE,
      });

      order.payosOrderId = Number(orderId);
      order.paymentLink = paymentUrl;
      order.paymentLinkId = requestId;
      await order.save();

      return {
        orderId: order._id,
        orderCode: orderId,
        amount: order.totalAmount,
        paymentUrl,
        deeplink,
        qrCodeUrl,
      };
    } catch (momoErr) {
      // Không tự ý nhảy sang VietQR; trả mã lỗi có cấu trúc để FE hỏi ý kiến khách hàng.
      console.warn(
        "[momo] Gateway unavailable:",
        momoErr?.message || momoErr,
      );
      const err = new Error(
        "Cổng thanh toán MoMo đang tạm bảo trì hoặc không khả dụng. Bạn có thể chuyển sang Chuyển khoản ngân hàng (VietQR).",
      );
      err.code = "MOMO_UNAVAILABLE";
      err.fallbackAvailable = true;
      throw err;
    }
  }
  const { orderCode, content, qrCodeUrl, bank } =
    createQrTransferPayment(order);

  order.payosOrderId = orderCode;
  order.paymentLink = qrCodeUrl;
  order.paymentLinkId = content;
  await order.save();

  return {
    orderId: order._id,
    orderCode,
    amount: order.totalAmount,
    qrCodeUrl,
    transferContent: content,
    bank,
  };
}

export async function confirmPaymentService(orderId, customerId) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new Error(`Order with id ${orderId} not found`);
  }

  if (order.purchaseStatus === "canceled") {
    throw new Error("Order was canceled and cannot be paid");
  }

  if (order.customerId.toString() !== customerId.toString()) {
    throw new Error("You are not authorize to confirm this payment");
  }

  if (!["PAYOS", "MOMO", "VNPAY"].includes(order.paymentMethod)) {
    throw new Error("Order does not use an online payment method");
  }

  if (order.paymentStatus === "paid") {
    return order;
  }

  const newPurchaseStatus = order.purchaseStatus === "pending" ? "processing" : order.purchaseStatus;
  await updateOrderService(order._id, order.customerId, newPurchaseStatus, "paid");

  return Order.findById(order._id);
}

export async function cancelPaymentService(orderId, customerId) {
  let order = null;

  // Avoid CastError when orderId is actually orderCode (number string).
  if (isMongoObjectId(orderId)) {
    order = await Order.findById(orderId);
  }

  if (!order) {
    const numericOrderCode = Number(orderId);
    if (Number.isFinite(numericOrderCode)) {
      order = await Order.findOne({ payosOrderId: numericOrderCode });
    }
  }

  if (!order) {
    // Fallback for cases where caller passes MoMo requestId.
    order = await Order.findOne({ paymentLinkId: String(orderId) });
  }

  if (!order) {
    throw new Error(`Order ${orderId} not found`);
  }
  if (order.customerId.toString() !== customerId.toString()) {
    throw new Error(`You are not authorize to cancel this order`);
  }

  // MoMo/PayOS trả về cancel chỉ nên đánh dấu thanh toán thất bại,
  // không khóa đơn để khách còn có thể thanh toán lại.
  const isOnlinePayment = ["MOMO", "PAYOS", "VNPAY"].includes(order.paymentMethod);
  const isUnpaid = order.paymentStatus !== "paid";
  if (isOnlinePayment && isUnpaid) {
    order.paymentStatus = "failed";
    if (order.purchaseStatus === "canceled") {
      order.purchaseStatus = "pending";
    }
    await order.save();
    return order;
  }

  if (order.purchaseStatus === "canceled") {
    return order;
  }
  await updateOrderService(order._id, order.customerId, "canceled", "failed");
  return Order.findById(order._id);
}

export async function handleMomoReturnService(query) {
  const orderId = query.orderId;
  const resultCode = query.resultCode;

  if (!orderId) {
    throw new Error("Missing MoMo orderId");
  }

  return handleMomoResult({ orderId, resultCode });
}

export async function handleMomoIpnService(payload) {
  const orderId = payload.orderId;
  const resultCode = payload.resultCode;

  if (!orderId) {
    throw new Error("Missing MoMo orderId");
  }

  return handleMomoResult({ orderId, resultCode });
}

// ==================== VNPay Sandbox (v2.1.0 HMAC-SHA512) ====================

function formatVnpDateVn(date = new Date()) {
  const vnDate = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    vnDate.getUTCFullYear().toString() +
    pad(vnDate.getUTCMonth() + 1) +
    pad(vnDate.getUTCDate()) +
    pad(vnDate.getUTCHours()) +
    pad(vnDate.getUTCMinutes()) +
    pad(vnDate.getUTCSeconds())
  );
}

function buildVnpSignData(params) {
  const sortedKeys = Object.keys(params)
    .filter(
      (k) =>
        params[k] !== undefined &&
        params[k] !== null &&
        String(params[k]) !== "",
    )
    .sort();

  return sortedKeys
    .map(
      (key) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(params[key])).replace(/%20/g, "+")}`,
    )
    .join("&");
}

function createVnpayPayment(order, reqLike = {}, options = {}) {
  const { forceNewOrderId = true } = options;
  const tmnCode = String(process.env.VNP_TMN_CODE || "").trim();
  const hashSecret = String(process.env.VNP_HASH_SECRET || "").trim();
  const vnpUrl = String(
    process.env.VNP_URL ||
      "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  ).trim();
  const defaultReturnUrl = `http://localhost:${process.env.PORTBE || 8081}${process.env.API_TAG || "/api/v1"}/payment/vnpay-return`;
  const returnUrl = String(
    process.env.VNP_RETURN_URL || defaultReturnUrl,
  ).trim();

  if (
    !tmnCode ||
    !hashSecret ||
    tmnCode.startsWith("your_") ||
    hashSecret.startsWith("your_")
  ) {
    throw new Error(
      "Chưa cấu hình VNPay Sandbox. Vui lòng cập nhật VNP_TMN_CODE và VNP_HASH_SECRET trong biến môi trường.",
    );
  }

  const txnRef = getVnpTnxRef(order, forceNewOrderId);
  const now = new Date();
  const expireDate = new Date(now.getTime() + 15 * 60 * 1000);
  const amount = Math.round(Number(order.totalAmount || 0)) * 100;

  const vnpParams = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: tmnCode,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: `Thanh toan don hang ${txnRef}`,
    vnp_OrderType: "other",
    vnp_Amount: amount,
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: getClientIp(reqLike),
    vnp_CreateDate: formatVnpDateVn(now),
    vnp_ExpireDate: formatVnpDateVn(expireDate),
  };

  const signData = buildVnpSignData(vnpParams);
  const secureHash = crypto
    .createHmac("sha512", hashSecret)
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

  const paymentUrl = `${vnpUrl}?${signData}&vnp_SecureHash=${secureHash}`;
  return { paymentUrl, txnRef };
}

function verifyVnpaySignature(query = {}) {
  const hashSecret = String(process.env.VNP_HASH_SECRET || "").trim();
  const receivedHash = String(query.vnp_SecureHash || "").trim();
  if (!hashSecret || !receivedHash) {
    return false;
  }

  const paramsToSign = { ...query };
  delete paramsToSign.vnp_SecureHash;
  delete paramsToSign.vnp_SecureHashType;

  const signData = buildVnpSignData(paramsToSign);
  const expectedHash = crypto
    .createHmac("sha512", hashSecret)
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

  return expectedHash.toLowerCase() === receivedHash.toLowerCase();
}

export async function handleVnpayReturnService(query = {}) {
  if (!verifyVnpaySignature(query)) {
    throw new Error("Invalid VNPay signature");
  }

  const txnRef = String(query.vnp_TxnRef || "").trim();
  const responseCode = String(query.vnp_ResponseCode || "").trim();
  const transactionStatus = String(query.vnp_TransactionStatus || "").trim();

  if (!txnRef) {
    throw new Error("Missing VNPay vnp_TxnRef");
  }

  const isSuccess =
    responseCode === "00" &&
    (!transactionStatus || transactionStatus === "00");

  return handleMomoResult({
    orderId: txnRef,
    resultCode: isSuccess ? "0" : responseCode || "99",
  });
}

export async function handleVnpayIpnService(query = {}) {
  if (!verifyVnpaySignature(query)) {
    return { RspCode: "97", Message: "Invalid signature" };
  }

  const txnRef = String(query.vnp_TxnRef || "").trim();
  const responseCode = String(query.vnp_ResponseCode || "").trim();
  const transactionStatus = String(query.vnp_TransactionStatus || "").trim();

  if (!txnRef) {
    return { RspCode: "01", Message: "Order not found" };
  }

  const isSuccess =
    responseCode === "00" &&
    (!transactionStatus || transactionStatus === "00");

  try {
    await handleMomoResult({
      orderId: txnRef,
      resultCode: isSuccess ? "0" : responseCode || "99",
    });
    return { RspCode: "00", Message: "Confirm Success" };
  } catch (err) {
    return { RspCode: "01", Message: err?.message || "Order not found" };
  }
}

async function notifyAdminAndUser(order, subject, html) {
  try {
    await sendMail(process.env.MAIL_ADMIN, subject, html);
  } catch (err) {
    console.error("Không gửi được mail cho admin:", err.message);
  }

  try {
    const user = await User.findById(order.customerId);
    if (user?.email) {
      await sendMail(user.email, subject, html);
    }
  } catch (err) {
    console.error("Không gửi được mail cho khách hàng:", err.message);
  }
}
// tra ve frontend
// code = 00 success
// paymentLinkId = a9a4dcc03f794fb29af9ec8e53eb50e1 // tim hoa don theo id nay xong set status = PAID va purchaseStatus la delivery
// cancel = false
// status = PAID
// orderCode = 340793
//http://localhost:3000/payment/return?code=00&id=a9a4dcc03f794fb29af9ec8e53eb50e1&cancel=false&status=PAID&orderCode=340793
//cancel
// http://localhost:3000/payment/cancel?code=00&id=16b1651d3e18422c801651f54375e122&cancel=true&status=CANCELLED&orderCode=604838
