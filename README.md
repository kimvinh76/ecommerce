# Super Book - Hệ thống Bán sách Trực tuyến

> **Tài liệu chi tiết theo vị trí công việc:**
> - [Tài liệu Kỹ thuật & Vận hành (IT Support / Triển khai)](./docs/README_IT_SUPPORT.md) - Cấu hình môi trường, triển khai Render, chẩn đoán và xử lý sự cố.
> - [Tài liệu Phân tích Nghiệp vụ (Business Analyst)](./docs/README_BA.md) - Đặc tả SRS, sơ đồ quy trình, quy tắc khuyến mại/tồn kho và 27 kịch bản kiểm thử UAT.

Ứng dụng thương mại điện tử bán sách xây dựng trên nền tảng **Node.js + Express** (Backend) và **Next.js + TypeScript** (Frontend). Hệ thống phục vụ mua sắm cho cả khách vãng lai và tài khoản thành viên, hỗ trợ 4 phương thức thanh toán (**COD, Chuyển khoản VietQR, VNPay Sandbox, MoMo Sandbox**), quản lý kho/phiếu nhập và lưu trữ hình ảnh qua **Cloudinary**.

---

## Hệ thống Demo Trực tuyến

| Phân hệ | Đường dẫn |
| --- | --- |
| **Giao diện Khách hàng & Quản trị** | [https://ecommerce-1-rkc0.onrender.com](https://ecommerce-1-rkc0.onrender.com) |
| **Backend RESTful API** | [https://ecommerce-mt45.onrender.com](https://ecommerce-mt45.onrender.com) |

*Lưu ý: Ứng dụng triển khai trên gói miễn phí của Render nên lần truy cập đầu tiên sau khi server nghỉ có thể mất khoảng 30 - 50 giây để khởi động.*

---

## Công nghệ Sử dụng

| Thành phần | Công nghệ |
| --- | --- |
| **Backend** | Node.js, Express.js, MongoDB + Mongoose, JWT, Cloudinary, VNPay, MoMo, VietQR, Nodemailer, Google OAuth |
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS, Zustand, SWR, React Hook Form, Zod, Axios, SweetAlert2, Recharts |

---

## Cài đặt và Chạy Cục bộ

### 1. Backend

```bash
cd backend
npm install --legacy-peer-deps
```

Tạo file `.env` trong thư mục `backend/` (tham khảo `backend/example.env`):

```env
PORTBE=8081
API_TAG=/api/v1
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
MONGODB_URL=mongodb://localhost:27017/superbook
JWT_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
MAIL_USER=...
MAIL_PASS=...
BANK_BIN=970422
BANK_ACCOUNT_NUMBER=19036479412018
BANK_ACCOUNT_NAME=SUPER BOOKSTORE
MOMO_ENDPOINT=https://test-payment.momo.vn/v2/gateway/api/create
MOMO_PARTNER_CODE=MOMO
MOMO_ACCESS_KEY=...
MOMO_SECRET_KEY=...
MOMO_REQUEST_TYPE=payWithMethod
MOMO_RETURN_URL=http://localhost:8081/api/v1/payment/momo-return
MOMO_IPN_URL=http://localhost:8081/api/v1/payment/momo-ipn
VNP_TMN_CODE=...
VNP_HASH_SECRET=...
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:8081/api/v1/payment/vnpay-return
```

```bash
npm run dev    # Chạy phát triển (nodemon)
npm start      # Chạy production
```

Backend hoạt động tại `http://localhost:8081`.

### 2. Frontend

```bash
cd frontend
npm install
```

Tạo file `.env` (hoặc `.env.local`) trong thư mục `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api/v1
```

```bash
npm run dev      # Chạy phát triển
npm run build    # Build bản production
npm start        # Khởi chạy sau khi build
```

Frontend hoạt động tại `http://localhost:3000`.

---

## Danh sách Nhóm API

| Đường dẫn gốc | Chức năng |
| --- | --- |
| `/api/v1/auth` | Đăng ký, đăng nhập, xác thực email, quản lý hồ sơ |
| `/api/v1/users` | Quản lý người dùng, khóa và mở khóa tài khoản |
| `/api/v1/books` | Thêm/sửa/xóa mềm sách, tìm kiếm, lọc theo giá và phân trang |
| `/api/v1/categories` | Quản lý danh mục sách |
| `/api/v1/authors` | Quản lý tác giả |
| `/api/v1/publishers` | Quản lý nhà xuất bản |
| `/api/v1/suppliers` | Quản lý nhà cung cấp |
| `/api/v1/supply-receipts` | Quản lý phiếu nhập kho và cộng tồn kho sách |
| `/api/v1/cart` | Giỏ hàng cho khách vãng lai và thành viên, gộp giỏ khi đăng nhập |
| `/api/v1/orders` | Đặt hàng, tra cứu lịch sử và cập nhật trạng thái đơn |
| `/api/v1/payment` | Tạo giao dịch thanh toán VNPay, MoMo, VietQR và nhận callback/IPN |
| `/api/v1/coupons` | Quản lý và kiểm tra điều kiện mã giảm giá |
| `/api/v1/events` | Quản lý sự kiện giảm giá theo toàn sàn, danh mục hoặc đầu sách |
| `/api/v1/reviews` | Gửi đánh giá sách kèm ảnh và kiểm duyệt phía Admin |
| `/api/v1/address` | Quản lý sổ địa chỉ nhận hàng và danh mục Tỉnh/Thành, Quận/Huyện |
| `/api/v1/statistics` | Thống kê doanh thu, lợi nhuận, trạng thái đơn và phương thức thanh toán |

Tài liệu chi tiết: [API_TEST_DOCUMENTATION.md](./API_TEST_DOCUMENTATION.md) | Bộ sưu tập Postman: [BookStore_API.postman_collection.json](./BookStore_API.postman_collection.json)

---

## Phần Công việc Đảm nhận trong Dự án

Phụ trách chính **phân hệ Quản trị (Admin Dashboard)**, tích hợp các **luồng nghiệp vụ thanh toán - khuyến mại - tồn kho** và rà soát, khắc phục các lỗi logic trong hệ thống.

### Các hạng mục đã thực hiện

**Thanh toán và Đơn hàng**
- Tích hợp 4 phương thức thanh toán: **COD**, **Chuyển khoản VietQR**, **VNPay Sandbox (v2.1.0 HMAC-SHA512)** và **MoMo Sandbox** (có hộp thoại xác nhận chuyển sang VietQR khi cổng MoMo bảo trì).
- Cho phép thanh toán lại và đổi sang cổng thanh toán trực tuyến khác ngay trên trang chi tiết đơn đối với đơn `unpaid` hoặc `failed`.
- Tự động hủy đơn trực tuyến chưa thanh toán sau **24 giờ** và đơn thanh toán lỗi sau **20 phút** kèm hoàn lại tồn kho tự động.
- Trừ tồn kho trong MongoDB Transaction ngay khi đặt hàng và hoàn kho khi đơn chuyển sang `canceled`.
- Đồng bộ thông báo kết quả thanh toán, nhãn phương thức tiếng Việt và số liệu biểu đồ thống kê Admin cho toàn bộ các cổng.

**Giỏ hàng và Giá bán**
- Tự động loại bỏ sản phẩm đã bị xóa mềm (`isDeleted`) khỏi giỏ hàng và tính lại tổng tiền.
- Giữ thống nhất giá sau khuyến mại từ trang sách, giỏ hàng, trang thanh toán đến bản ghi đơn hàng.
- Hỗ trợ giỏ hàng tạm cho khách vãng lai và tự động gộp vào tài khoản khi đăng nhập.

**Sự kiện Giảm giá và Mã giảm giá (Admin)**
- Quản lý sự kiện giảm giá với 3 phạm vi: **Toàn bộ cửa hàng / Danh mục / Đầu sách cụ thể**, chuẩn hóa theo múi giờ Việt Nam (`UTC+7`).
- Tự động chọn mức phần trăm giảm cao nhất khi một cuốn sách thuộc nhiều sự kiện đang hoạt động.
- Xây dựng trọn bộ CRUD Mã giảm giá (Coupon) ở cả Backend, giao diện Admin và bước kiểm tra mã khi thanh toán.

**Phiếu nhập hàng và Đánh giá Sản phẩm (Admin & Backend)**
- Hỗ trợ tra cứu phiếu nhập theo tên nhà cung cấp hoặc mã phiếu `ObjectId` 24 ký tự (debounce 500ms); khóa chỉnh sửa phiếu đã hoàn tất.
- Tách tầng xử lý dữ liệu phiếu nhập sang `ReceiptService.js` đúng mô hình MVC.
- Xây dựng hệ thống đánh giá sách kèm tải ảnh cho đơn đã `completed` và trang kiểm duyệt đánh giá (Duyệt / Ẩn) cho Admin.

**Tối ưu và Khắc phục lỗi**
- Chuyển cơ chế tải dữ liệu các trang Admin sang `useSWR` và sửa lỗi truyền nhầm khóa vào hàm gọi API.
- Sửa lỗi băm mật khẩu hai lần khi tạo tài khoản mới, lỗi `.populate("supplierId")` khi sửa thông tin sách và tự chuyển hướng về trang chủ khi truy cập `/product` thiếu ID.
