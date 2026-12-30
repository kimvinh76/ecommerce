"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle, Eye, Home, Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import { confirmPayment, getOrderByOrderCode } from "@/services/PaymentService";
import { Order } from "@/types/order.type";
import { useProductDeletionMonitor } from "@/hooks/useProductDeletionMonitor";
import { formatPaymentMethod } from "@/lib/utils";

const isMongoObjectId = (value?: string | null) =>
  Boolean(value && /^[a-f\d]{24}$/i.test(value));

const PaymentReturnContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const clearCart = useCartStore((state) => state.clearCart);
  const [orderData, setOrderData] = useState<Order | null>(null);

  // Monitor for deleted products during payment
  useProductDeletionMonitor();

  const status = searchParams.get("status");
  const orderCode = searchParams.get("orderCode");
  const resultCode = searchParams.get("resultCode");
  const orderIdParam = searchParams.get("orderId");
  const methodParam = searchParams.get("method");

  const isPaid = status === "PAID" || resultCode === "0";
  const resolvedMongoId = isMongoObjectId(orderIdParam) ? orderIdParam : "";
  const resolvedOrderCode =
    orderCode || (!resolvedMongoId ? orderIdParam : "") || "";

  useEffect(() => {
    // Nếu trạng thái là PAID, thực hiện xóa giỏ hàng
    if (isPaid) {
      clearCart();
    }
  }, [isPaid, clearCart]);

  useEffect(() => {
    const syncPaidStatus = async () => {
      if (!isPaid || !resolvedOrderCode) return;
      try {
        const order: Order = await getOrderByOrderCode(resolvedOrderCode);
        if (order) {
          setOrderData(order);
        }
        if (order?._id && order.paymentStatus !== "paid") {
          await confirmPayment(order._id);
        }
      } catch (error) {
        console.error("Sync payment status failed", error);
      }
    };

    syncPaidStatus();
  }, [isPaid, resolvedOrderCode]);

  // Nếu không phải trạng thái PAID (người dùng cố tình truy cập link sai)
  if (!isPaid) {
    return (
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md bg-white border border-red-200 shadow-lg">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="text-red-500 font-bold text-lg">
              Dữ liệu thanh toán không hợp lệ
            </div>
            <Button onClick={() => router.push("/")}>Về trang chủ</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleRouterDetails = async () => {
    const targetId = orderData?._id || resolvedMongoId;
    if (targetId) {
      router.push(`/orders/${targetId}`);
      return;
    }
    if (resolvedOrderCode) {
      const res: Order = await getOrderByOrderCode(resolvedOrderCode);
      if (res?._id) {
        router.push(`/orders/${res._id}`);
        return;
      }
    }
    router.push("/account");
  };

  const rawMethod = orderData?.paymentMethod || methodParam;
  const displayMethod = rawMethod
    ? formatPaymentMethod(rawMethod)
    : "Thanh toán trực tuyến";

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-lg bg-white border border-gray-100 shadow-xl">
        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
          <CheckCircle className="w-20 h-20 text-green-500 animate-in zoom-in duration-300" />
          <CardTitle className="text-2xl font-bold text-gray-900 text-center uppercase tracking-wide">
            Thanh toán thành công!
          </CardTitle>
          <p className="text-gray-500 text-sm text-center">
            Cảm ơn bạn đã mua sắm tại cửa hàng
          </p>
        </CardHeader>

        <CardContent className="space-y-6 pt-4">
          <div className="bg-green-50 p-4 rounded-lg border border-green-100 space-y-3">
            <div className="flex justify-between items-center gap-4 text-sm">
              <span className="text-gray-600 shrink-0">Mã đơn hàng:</span>
              <span className="font-bold text-gray-900 text-right break-all">
                #{resolvedOrderCode || orderData?.payosOrderId || "N/A"}
              </span>
            </div>
            <div className="flex justify-between items-center gap-4 text-sm">
              <span className="text-gray-600 shrink-0">Trạng thái:</span>
              <span className="font-bold text-green-600 text-right">
                Đã thanh toán
              </span>
            </div>
            <div className="flex justify-between items-center gap-4 text-sm">
              <span className="text-gray-600 shrink-0">Phương thức:</span>
              <span className="font-medium text-gray-900 text-right">
                {displayMethod}
              </span>
            </div>
          </div>
          <p className="text-center text-sm text-gray-500 px-4">
            Đơn hàng của bạn đang được xử lý và sẽ sớm được giao đến địa chỉ
            đăng ký.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 pt-2">
          <Button
            className="w-full bg-gray-900 hover:bg-gray-700 cursor-pointer"
            onClick={() => router.push("/")}
          >
            <Home className="w-4 h-4 mr-2" /> Về trang chủ
          </Button>

          <Button
            variant="outline"
            className="w-full border-gray-300 hover:bg-gray-50 text-gray-700 cursor-pointer"
            onClick={() => handleRouterDetails()}
          >
            <Eye className="w-4 h-4 mr-2" /> Xem Chi Tiết Đơn Hàng
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

const PaymentReturnPage = () => (
  <Suspense
    fallback={
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="animate-spin w-8 h-8 text-gray-500" />
      </div>
    }
  >
    <PaymentReturnContent />
  </Suspense>
);

export default PaymentReturnPage;
