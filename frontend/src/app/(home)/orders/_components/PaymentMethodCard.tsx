import React from "react";
import { Wallet, Banknote, QrCode, CreditCard } from "lucide-react";
import { Controller, Control } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderPayload } from "@/validation/orderSchema";

// Props cho PaymentMethodCard
interface PaymentMethodCardProps {
  control: Control<OrderPayload>; // control này truyền từ hook useForm của cha xuống để điều khiển Input
}

// Chú thích: Component PaymentOption được gộp chung luôn vào file này.
// Bằng cách định nghĩa ngay trong file, nó sẽ không lộ ra ngoài, đảm bảo chỉ dùng cho Card Thanh Toán.
// (Ghi nhớ: Dù viết chung file nhưng nó KHÔNG NẰM TRONG HÀM của PaymentMethodCard, giúp chống re-render vô cớ)
const PaymentOption = ({
  value,
  label,
  description,
  badge,
  icon,
  selected,
}: {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  icon: React.ReactNode;
  selected: string;
}) => (
  <label
    htmlFor={value}
    className={`relative flex items-start justify-between space-x-2 border p-3.5 rounded-lg cursor-pointer transition-all ${selected === value ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" : "border-gray-200 hover:border-gray-300"}`}
  >
    <div className="flex items-start space-x-3 w-full">
      <RadioGroupItem value={value} id={value} className="mt-0.5" />
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {icon}
          <span className="font-medium text-gray-900 text-sm">{label}</span>
          {badge ? (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              {badge}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        ) : null}
      </div>
    </div>
  </label>
);

export const PaymentMethodCard: React.FC<PaymentMethodCardProps> = ({ control }) => {
  return (
    <Card className="border-none shadow-sm ring-1 ring-gray-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold flex items-center gap-2">
          <Wallet className="w-4 h-4 text-blue-600" /> Phương thức thanh toán
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Render: Controller của react-hook-form bao bọc RadioGroup để ghi nhận trực tiếp value người dùng chọn vào State Form */}
        <Controller
          name="paymentMethod"
          control={control}
          render={({ field }) => (
            <RadioGroup
              onValueChange={field.onChange}
              value={field.value}
              className="grid gap-3"
            >
              <PaymentOption
                value="COD"
                label="Thanh toán khi nhận hàng (COD)"
                description="Thanh toán tiền mặt trực tiếp cho nhân viên giao hàng."
                icon={<Banknote className="text-orange-600 w-5 h-5" />}
                selected={field.value}
              />
              <PaymentOption
                value="PAYOS"
                label="Chuyển khoản ngân hàng (VietQR)"
                description="Quét mã QR ngân hàng 24/7, tự động điền số tiền và nội dung."
                badge="Khuyên dùng"
                icon={<QrCode className="text-blue-600 w-5 h-5" />}
                selected={field.value}
              />
              <PaymentOption
                value="VNPAY"
                label="Cổng thanh toán VNPay (Sandbox)"
                description="Thanh toán qua cổng VNPay (Thẻ test NCB: 9704198526191432198 · OTP: 123456)."
                badge="Test 0đ"
                icon={<CreditCard className="text-indigo-600 w-5 h-5" />}
                selected={field.value}
              />
              <PaymentOption
                value="MOMO"
                label="Ví điện tử MoMo (Sandbox)"
                description="Thanh toán qua cổng MoMo (hỗ trợ chuyển sang VietQR nếu bảo trì)."
                icon={<Wallet className="text-pink-600 w-5 h-5" />}
                selected={field.value}
              />
            </RadioGroup>
          )}
        />
      </CardContent>
    </Card>
  );
};
