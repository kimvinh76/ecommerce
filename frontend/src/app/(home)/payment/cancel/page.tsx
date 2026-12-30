"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertCircle, ArrowLeft, Loader2, RefreshCw } from "lucide-react";
import { useProductDeletionMonitor } from "@/hooks/useProductDeletionMonitor";
import { getOrderByOrderCode } from "@/services/PaymentService";
import { Order } from "@/types/order.type";
import { formatPaymentMethod } from "@/lib/utils";

const isMongoObjectId = (value?: string | null) =>
  Boolean(value && /^[a-f\d]{24}$/i.test(value));

const PaymentCancelContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [orderData, setOrderData] = useState<Order | null>(null);

  // Monitor for deleted products during payment
  useProductDeletionMonitor();

  const status = searchParams.get("status");
  const orderCode = searchParams.get("orderCode");
  const orderIdParam = searchParams.get("orderId");
  const methodParam = searchParams.get("method");
  // reason/message tra ve tu backend de hien thong bao dung tinh huong.
  const reason = searchParams.get("reason");
  const message = searchParams.get("message");

  const resolvedMongoId =
    (isMongoObjectId(orderIdParam) ? orderIdParam : "") ||
    orderData?._id ||
    "";
  const resolvedOrderCode =
    orderCode || (!isMongoObjectId(orderIdParam) ? orderIdParam : "") || "";

  useEffect(() => {
    const fetchOrderFallback = async () => {
      if (!resolvedOrderCode) return;
      try {
        const order: Order = await getOrderByOrderCode(resolvedOrderCode);
        if (order) {
          setOrderData(order);
        }
      } catch {
        // Ignore if user is unauthenticated or order code lookup fails
      }
    };

    if (resolvedOrderCode && (!isMongoObjectId(orderIdParam) || !methodParam)) {
      fetchOrderFallback();
    }
  }, [resolvedOrderCode, orderIdParam, methodParam]);

  const hasValidContext = Boolean(
    resolvedOrderCode || resolvedMongoId || status === "FAILED" || message,
  );

  const isAutoCanceled = reason === "ORDER_CANCELED";
  const headerText = isAutoCanceled
    ? "Đơn đã bị hủy tự động"
    : "Thanh toán thất bại";
  const descriptionText = isAutoCanceled
    ? "Đơn hàng đã quá thời gian thanh toán. Nếu bạn đã thanh toán, vui lòng liên hệ để được hỗ trợ hoàn tiền."
    : "Giao dịch chưa hoàn tất hoặc đã bị hủy. Bạn có thể quay lại đơn hàng để thanh toán lại hoặc chọn phương thức khác.";
  const statusText = isAutoCanceled ? "Đơn đã bị hủy" : "Thanh toán thất bại";
  const noteText = isAutoCanceled
    ? "*Nếu bạn đã thanh toán, vui lòng liên hệ admin để được xử lý hoàn tiền."
    : "*Bạn chưa bị trừ tiền cho giao dịch này.";

  if (!hasValidContext) {
    return null;
  }

  const rawMethod = orderData?.paymentMethod || methodParam;
  const displayMethod = rawMethod ? formatPaymentMethod(rawMethod) : null;

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-lg bg-white border border-gray-100 shadow-xl">
        <CardHeader className="flex flex-col items-center space-y-2 pb-2">
          <div className="relative">
            <div className="absolute inset-0 bg-red-100 rounded-full animate-ping opacity-20"></div>
            <AlertCircle className="w-20 h-20 text-red-500 relative z-10" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900 text-center uppercase tracking-wide mt-4">
            {headerText}
          </CardTitle>
          <p className="text-gray-500 text-sm text-center max-w-md">
            {message || descriptionText}
          </p>
        </CardHeader>

        <CardContent className="space-y-6 pt-4">
          <div className="bg-red-50 p-4 rounded-lg border border-red-100 space-y-3">
            {(resolvedOrderCode || resolvedMongoId) && (
              <div className="flex justify-between items-center gap-4 text-sm">
                <span className="text-gray-600 shrink-0">Mã đơn hàng:</span>
                <span className="font-bold text-gray-900 text-right break-all">
                  #
                  {resolvedOrderCode ||
                    resolvedMongoId.slice(-6).toUpperCase()}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center gap-4 text-sm">
              <span className="text-gray-600 shrink-0">Trạng thái:</span>
              <span className="font-bold text-red-600 text-right">
                {statusText}
              </span>
            </div>
            {displayMethod && (
              <div className="flex justify-between items-center gap-4 text-sm">
                <span className="text-gray-600 shrink-0">Phương thức:</span>
                <span className="font-medium text-gray-900 text-right">
                  {displayMethod}
                </span>
              </div>
            )}
            <div className="text-xs text-red-500 mt-2 italic">
              {noteText}
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-2">
          {resolvedMongoId && !isAutoCanceled ? (
            <Button
              className="w-full cursor-pointer"
              onClick={() => router.push(`/orders/${resolvedMongoId}`)}
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Thanh toán lại
            </Button>
          ) : null}
          <Button
            variant="outline"
            className="w-full border-gray-300 hover:bg-gray-50 text-gray-700 cursor-pointer"
            onClick={() => router.push("/")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Về trang chủ
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

const PaymentCancelPage = () => (
  <Suspense
    fallback={
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="animate-spin w-8 h-8 text-gray-500" />
      </div>
    }
  >
    <PaymentCancelContent />
  </Suspense>
);

export default PaymentCancelPage;
