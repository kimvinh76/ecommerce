# 🔌 Tài liệu Kiểm thử API — Super Book (API Test Documentation)

> **Phiên bản API:** `v1`  
> **Base URL (Local):** `http://localhost:8081/api/v1`  
> **Base URL (Live Render):** `https://ecommerce-mt45.onrender.com/api/v1`  
> **Postman Collection đi kèm:** [BookStore_API.postman_collection.json](./BookStore_API.postman_collection.json)  
> ⬅️ Quay lại [README chính](./README.md) | 📊 [Hồ sơ BA](./docs/README_BA.md) | 🛠️ [Hồ sơ IT Support](./docs/README_IT_SUPPORT.md)

Tài liệu này mô tả đầy đủ **15 phân hệ RESTful API** thực tế của hệ thống **Super Book**, phục vụ kiểm thử tích hợp (API Testing / Postman) và đối chiếu đặc tả nghiệp vụ.

---

## 📑 Mục lục
1. [Quy ước Header & Phân quyền](#1-quy-ước-header--phân-quyền)
2. [Auth — Xác thực & Hồ sơ (`/auth`)](#2-auth--xác-thực--hồ-sơ-auth)
3. [Books — Quản lý & Tra cứu Sách (`/books`)](#3-books--quản-lý--tra-cứu-sách-books)
4. [Categories, Authors & Publishers (`/categories`, `/authors`, `/publishers`)](#4-categories-authors--publishers)
5. [Cart — Giỏ hàng Guest & Member (`/cart`)](#5-cart--giỏ-hàng-guest--member-cart)
6. [Addresses — Địa chỉ Giao hàng (`/address`)](#6-addresses--địa-chỉ-giao-hàng-address)
7. [Orders — Đơn hàng & Tồn kho (`/orders`)](#7-orders--đơn-hàng--tồn-kho-orders)
8. [Payment — Thanh toán Đa cổng (`/payment`)](#8-payment--thanh-toán-đa-cổng-payment)
9. [Events — Sự kiện Khuyến mại (`/events`)](#9-events--sự-kiện-khuyến-mại-events)
10. [Coupons — Mã giảm giá (`/coupons`)](#10-coupons--mã-giảm-giá-coupons)
11. [Reviews — Đánh giá & Kiểm duyệt (`/reviews`)](#11-reviews--đánh-giá--kiểm-duyệt-reviews)
12. [Suppliers & Supply Receipts — Nhà cung cấp & Phiếu nhập (`/suppliers`, `/supply-receipts`)](#12-suppliers--supply-receipts--nhà-cung-cấp--phiếu-nhập)
13. [Users — Quản lý Người dùng (`/users`)](#13-users--quản-lý-người-dùng-users)
14. [Statistics — Báo cáo Thống kê Admin (`/statistics`)](#14-statistics--báo-cáo-thống-kê-admin-statistics)
15. [Kịch bản Kiểm thử API theo Luồng (End-to-End API Scenarios)](#15-kịch-bản-kiểm-thử-api-theo-luồng-end-to-end-api-scenarios)

---

## 1. Quy ước Header & Phân quyền

### Header cho API yêu cầu đăng nhập (`auth`)
```http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

### Header cho API upload ảnh (`multipart/form-data`)
```http
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data
```

### Mã phản hồi HTTP tiêu chuẩn
| HTTP Code | Ý nghĩa | Tình huống điển hình |
|---|---|---|
| `200` / `201` | Thành công | Truy vấn / khởi tạo bản ghi hợp lệ |
| `400` | Bad Request | Sai dữ liệu đầu vào, đặt vượt tồn kho, mã giảm giá hết hạn / chưa đủ giá trị tối thiểu, chuyển trạng thái đơn sai quy tắc, hoặc cổng thanh toán bên thứ ba tạm bảo trì (`code: "MOMO_UNAVAILABLE"`, `fallbackAvailable: true`) |
| `401` | Unauthorized | Thiếu hoặc hết hạn JWT `accessToken` |
| `403` | Forbidden | Tài khoản `user` gọi API yêu cầu quyền `admin` |
| `404` | Not Found | Không tìm thấy ID đơn hàng / sách / phiếu nhập |
| `501` | Not Implemented | Endpoint webhook PayOS cũ đã ngưng sử dụng (`/payment/receive-hook`) |

---

## 2. Auth — Xác thực & Hồ sơ (`/auth`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Đăng ký tài khoản khách hàng mới |
| `POST` | `/auth/login` | Public | Đăng nhập bằng Email & Mật khẩu (trả về `accessToken`) |
| `POST` | `/auth/google` | Public | Đăng nhập qua Google OAuth |
| `GET` | `/auth/verify-email?token=...` | Public | Xác thực tài khoản qua link email |
| `POST` | `/auth/resend-verification` | Public | Gửi lại email xác thực |
| `POST` | `/auth/forgot-password` | Public | Yêu cầu đặt lại mật khẩu qua email |
| `POST` | `/auth/reset-password` | Public | Đặt mật khẩu mới bằng token |
| `GET` | `/auth/profile` | User/Admin | Lấy thông tin hồ sơ người dùng hiện tại |
| `PUT` | `/auth/profile` | User/Admin | Cập nhật họ tên, số điện thoại |
| `POST` | `/auth/change-password` | User/Admin | Đổi mật khẩu (`oldPassword`, `newPassword`) |

**Mẫu `POST /auth/login`:**
```json
{
  "email": "admin@bookstore.com",
  "password": "your_password"
}
```

---

## 3. Books — Quản lý & Tra cứu Sách (`/books`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/books` | Public | Danh sách sách (lọc `page`, `limit`, `search`, `category`, `minPrice`, `maxPrice`, `sortBy`, `sortOrder`) — tự động gắn sự kiện khuyến mại tốt nhất đang `active` |
| `GET` | `/books/max-price` | Public | Lấy mức giá sách cao nhất phục vụ bộ lọc khoảng giá |
| `GET` | `/books/:id` | Public | Chi tiết sách theo ID (kèm thông tin danh mục, tác giả, NXB & khuyến mại đang áp dụng) |
| `POST` | `/books` | Admin | Thêm sách mới (`multipart/form-data`, trường file `images` tối đa 10 ảnh lên Cloudinary) |
| `PUT` | `/books/:id` | Admin | Cập nhật thông tin sách & ảnh |
| `DELETE` | `/books/:id` | Admin | Xóa mềm sách (`isDeleted = true`) |

---

## 4. Categories, Authors & Publishers

### Categories (`/categories`)
- `GET /categories` (Public) — Lấy danh sách danh mục
- `GET /categories/:value` (Public) — Chi tiết danh mục theo `slug` hoặc `id`
- `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` (Admin)

### Authors (`/authors`) — Yêu cầu quyền `Admin`
- `GET /authors`, `GET /authors/:id`, `POST /authors`, `PUT /authors/:id`, `DELETE /authors/:id`

### Publishers (`/publishers`)
- `GET /publishers` (Public) — Lấy danh sách Nhà xuất bản
- `GET /publishers/:id`, `POST /publishers`, `PUT /publishers/:id`, `DELETE /publishers/:id` (Admin)

---

## 5. Cart — Giỏ hàng Guest & Member (`/cart`)

Hỗ trợ cả khách vãng lai (`optionalAuth`) và thành viên đăng nhập; tự động lọc bỏ sách đã bị xóa mềm (`isDeleted`).

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/cart` | Guest/User | Lấy giỏ hàng hiện tại (tự tính lại giá khuyến mại hiện hành) |
| `POST` | `/cart` | Guest/User | Thêm sách vào giỏ (`{ "bookId": "...", "quantity": 1 }`) |
| `PUT` | `/cart/:id` | Guest/User | Cập nhật số lượng theo `cartDetailId` (`{ "quantity": 3 }`) |
| `DELETE` | `/cart/:id` | Guest/User | Xóa 1 dòng sản phẩm khỏi giỏ theo `cartDetailId` |
| `DELETE` | `/cart` | Guest/User | Làm trống toàn bộ giỏ hàng |
| `POST` | `/cart/merge` | User | Gộp giỏ hàng tạm của khách vãng lai vào giỏ tài khoản ngay sau khi đăng nhập |

---

## 6. Addresses — Địa chỉ Giao hàng (`/address`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/address/provinces` | Public | Danh sách Tỉnh/Thành phố |
| `GET` | `/address/districts/:id` | Public | Danh sách Quận/Huyện/Phường/Xã theo mã Tỉnh |
| `GET` | `/address` | User | Danh sách sổ địa chỉ của người dùng |
| `POST` | `/address` | User | Thêm địa chỉ nhận hàng mới |
| `PUT` | `/address/:id` | User | Cập nhật địa chỉ |
| `DELETE` | `/address/:id` | User | Xóa địa chỉ |

---

## 7. Orders — Đơn hàng & Tồn kho (`/orders`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/orders/best-selling` | Public | Top 10 sách bán chạy nhất |
| `GET` | `/orders/newest` | Public | Top 10 sách mới nhất |
| `POST` | `/orders` | User | Đặt hàng (kiểm tra & trừ tồn kho nguyên tử trong MongoDB Transaction, áp Event + Coupon) |
| `GET` | `/orders/me` | User | Lịch sử đơn hàng của khách hàng (`?page=1&limit=5&status=...`) |
| `GET` | `/orders/code?orderCode=...` | User | Tra cứu đơn hàng theo mã giao dịch `payosOrderId` |
| `GET` | `/orders/:id` | User/Admin | Xem chi tiết đơn hàng kèm danh sách sản phẩm |
| `GET` | `/orders` | Admin | Danh sách toàn bộ đơn hàng (lọc `status`, `startDate`, `endDate`, `customerName`, `receiverName`, `customerPhone`) |
| `PUT` | `/orders/:id` | Admin | Cập nhật `purchaseStatus` (`pending` → `processing` → `delivery` → `completed` / `canceled`) & `paymentStatus`; tự hoàn tồn kho nếu chuyển sang `canceled` |

**Mẫu `POST /orders`:**
```json
{
  "receiverName": "Nguyễn Văn A",
  "receiverPhone": "0901234567",
  "receiverAddress": "123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
  "paymentMethod": "VNPAY",
  "couponCode": "SUPER10",
  "details": [
    {
      "bookId": "6a16deb817272ee0e6429896",
      "quantity": 1,
      "price": 18900
    }
  ]
}
```
> **Giá trị `paymentMethod` hỗ trợ:** `"COD"`, `"PAYOS"` (Chuyển khoản ngân hàng VietQR), `"VNPAY"` (Cổng VNPay Sandbox v2.1.0), `"MOMO"` (Ví điện tử MoMo Sandbox).

---

## 8. Payment — Thanh toán Đa cổng (`/payment`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `POST` | `/payment/create/:id` | User | Tạo liên kết / mã QR thanh toán cho đơn `:id`. Cho phép truyền `{ "paymentMethod": "PAYOS" \| "VNPAY" \| "MOMO" }` khi khách đổi phương thức thanh toán lại hoặc `{ "fallback": "vietqr" }` khi chuyển từ MoMo sang VietQR |
| `PUT` | `/payment/confirm/:id` | User | Xác nhận đã thanh toán trực tuyến (`paymentStatus = "paid"`, `purchaseStatus = "processing"`) |
| `PUT` | `/payment/cancel/:id` | User | Đánh dấu phiên thanh toán thất bại/hủy (`paymentStatus = "failed"`, giữ đơn ở `pending` để cho phép thanh toán lại trong 20 phút) |
| `GET` | `/payment/vnpay-return` | Public (Callback) | Xác thực chữ ký `vnp_SecureHash` (HMAC-SHA512) từ VNPay và redirect về Frontend `/payment/return` hoặc `/payment/cancel` kèm `method=VNPAY&orderId=...` |
| `GET` | `/payment/vnpay-ipn` | Public (Webhook) | Nhận IPN đối soát từ VNPay Server |
| `GET` | `/payment/momo-return` | Public (Callback) | Nhận redirect từ MoMo Sandbox và chuyển hướng về Frontend kèm `method=MOMO&orderId=...` |
| `POST` | `/payment/momo-ipn` | Public (Webhook) | Nhận IPN callback từ MoMo Server |

---

## 9. Events — Sự kiện Khuyến mại (`/events`)

Chuẩn hóa hiệu lực thời gian theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`, `00:00:00` → `23:59:59.999`). Khi 1 sách thuộc nhiều sự kiện `active` cùng lúc, hệ thống tự động chọn **mức giảm giá cao nhất**.

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/events/active` | Public | Danh sách các sự kiện đang trong thời gian hiệu lực |
| `GET` | `/events` | Public/Admin | Danh sách sự kiện (phân trang, lọc trạng thái) |
| `GET` | `/events/:id` | Public/Admin | Chi tiết sự kiện |
| `POST` | `/events` | Admin | Tạo sự kiện (`applyType`: `"all"` \| `"products"` \| `"categories"`, kèm `bookIds` / `categoryIds`) |
| `PUT` | `/events/:id` | Admin | Cập nhật sự kiện |
| `PUT` | `/events/:id/status` | Admin | Bật/tắt trạng thái sự kiện (`active` / `inactive`) |
| `DELETE` | `/events/:id` | Admin | Xóa sự kiện |

---

## 10. Coupons — Mã giảm giá (`/coupons`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `POST` | `/coupons/validate` | User | Kiểm tra mã giảm giá tại bước Checkout (`{ "code": "SUPER10", "subtotal": 210000 }`) |
| `GET` | `/coupons` | Admin | Danh sách mã giảm giá (tìm kiếm, lọc trạng thái) |
| `GET` | `/coupons/:id` | Admin | Chi tiết mã giảm giá |
| `POST` | `/coupons` | Admin | Tạo mã giảm giá (`discountType`: `"percent"` \| `"fixed"`, `minOrderValue`, `maxDiscount`, `usageLimit`, `startDate`, `endDate`) |
| `PUT` | `/coupons/:id` | Admin | Cập nhật mã giảm giá |
| `DELETE` | `/coupons/:id` | Admin | Xóa mã giảm giá |

---

## 11. Reviews — Đánh giá & Kiểm duyệt (`/reviews`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/reviews/books/:bookId` | Public | Danh sách đánh giá đã duyệt (`approved`) của 1 cuốn sách |
| `GET` | `/reviews/books/:bookId/stats` | Public | Thống kê trung bình sao và phân bổ 1–5 sao của sách |
| `GET` | `/reviews/can-review?bookId=...&orderId=...` | User | Kiểm tra điều kiện đánh giá (chỉ hợp lệ khi đơn hàng `completed`) |
| `POST` | `/reviews/upload-images` | User | Upload tối đa 6 ảnh minh chứng đánh giá lên Cloudinary |
| `POST` | `/reviews` | User | Gửi đánh giá mới (`rating`, `content`, `images`, `bookId`, `orderId`) |
| `GET` | `/reviews/me` | User | Lịch sử đánh giá của bản thân |
| `PUT` | `/reviews/me/:id` | User | Sửa nội dung đánh giá của bản thân |
| `DELETE` | `/reviews/me/:id` | User | Xóa đánh giá của bản thân |
| `GET` | `/reviews/admin` | Admin | Danh sách đánh giá toàn hệ thống (lọc `pending` / `approved` / `hidden`) |
| `GET` | `/reviews/admin/stats` | Admin | Thống kê tổng số đánh giá theo trạng thái duyệt |
| `GET` | `/reviews/admin/:id` | Admin | Chi tiết đánh giá |
| `PUT` | `/reviews/admin/:id/status` | Admin | Duyệt hoặc ẩn đánh giá (`{ "status": "approved" \| "hidden", "moderationNote": "..." }`) |

---

## 12. Suppliers & Supply Receipts — Nhà cung cấp & Phiếu nhập

### Suppliers (`/suppliers`) — Quyền `Admin`
- `GET /suppliers`, `GET /suppliers/:id`, `POST /suppliers`, `PUT /suppliers/:id`, `DELETE /suppliers/:id`

### Supply Receipts (`/supply-receipts`) — Quyền `Admin`
| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/supply-receipts` | Danh sách phiếu nhập (`page`, `limit`, `status`, `search` theo tên NCC hoặc mã ObjectId 24 ký tự) |
| `GET` | `/supply-receipts/stats` | Thống kê tổng phiếu nhập & tổng chi phí nhập hàng |
| `GET` | `/supply-receipts/:id` | Chi tiết phiếu nhập kèm danh sách sách nhập |
| `POST` | `/supply-receipts` | Tạo phiếu nhập mới (`{ "supplierId": "...", "details": [{ "bookId": "...", "quantity": 10, "importPrice": 120000 }] }`) |
| `PUT` | `/supply-receipts/:id` | Sửa chi tiết phiếu nhập (chỉ cho phép khi phiếu chưa `completed` / `canceled`) |
| `PATCH` | `/supply-receipts/:id/status` | Chuyển trạng thái phiếu; khi chuyển sang `completed` tự động cộng dồn tồn kho sách |

---

## 13. Users — Quản lý Người dùng (`/users`)

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| `GET` | `/users` | Admin | Danh sách người dùng (tìm kiếm, phân trang) |
| `GET` | `/users/:id` | User/Admin | Chi tiết người dùng |
| `POST` | `/users` | Admin | Tạo tài khoản người dùng |
| `PUT` | `/users/:id` | User/Admin | Cập nhật thông tin người dùng |
| `PUT` | `/users/:id/lock` | Admin | Khóa tài khoản vi phạm |
| `PUT` | `/users/:id/unlock` | Admin | Mở khóa tài khoản |
| `DELETE` | `/users/:id` | Admin | Xóa tài khoản |

---

## 14. Statistics — Báo cáo Thống kê Admin (`/statistics`)

Toàn bộ các endpoint yêu cầu quyền `Admin` và hỗ trợ lọc khoảng ngày `?from=YYYY-MM-DD&to=YYYY-MM-DD` (chuẩn hóa `UTC+7`):

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/statistics/overview` | Tổng sách, khách hàng, tổng đơn (`completedOrders`, `processingOrders`, `deliveryOrders`, `pendingOrders`, `cancelledOrders`), doanh thu, chi phí nhập & lợi nhuận gộp |
| `GET` | `/statistics/revenue?period=day\|month\|year` | Biểu đồ doanh thu - chi phí - lợi nhuận theo thời gian |
| `GET` | `/statistics/profit?period=month` | Thống kê lợi nhuận theo kỳ |
| `GET` | `/statistics/top-products` | Top 5 đầu sách bán chạy nhất |
| `GET` | `/statistics/top-categories` | Top thể loại mang lại doanh thu cao nhất |
| `GET` | `/statistics/payment-methods` | Tỷ trọng giao dịch & giá trị đơn theo tất cả phương thức (`COD`, `PAYOS`, `VNPAY`, `MOMO`, `CARD`) |
| `GET` | `/statistics/order-status` | Số lượng đơn theo từng trạng thái xử lý |
| `GET` | `/statistics/orders` | Thống kê số lượng đơn theo thời gian |
| `GET` | `/statistics/comparison` | Tỷ lệ tăng trưởng doanh thu, đơn hàng, lợi nhuận, khách hàng so với tháng trước |

---

## 15. Kịch bản Kiểm thử API theo Luồng (End-to-End API Scenarios)

### Luồng 1: Đặt hàng Online + Áp Coupon + Đổi sang VNPay thanh toán lại
1. `POST /auth/login` → Lưu `accessToken` vào biến môi trường `{{token}}`.
2. `POST /cart` → Thêm sách vào giỏ.
3. `POST /coupons/validate` → Kiểm tra số tiền được giảm của mã `SUPER10`.
4. `POST /orders` (`paymentMethod: "PAYOS"`) → Tạo đơn hàng, kiểm tra tồn kho sách giảm tương ứng.
5. `PUT /payment/cancel/:orderId` → Giả lập khách hủy phiên VietQR (`paymentStatus = "failed"`).
6. `POST /payment/create/:orderId` với body `{ "paymentMethod": "VNPAY" }` → Đơn đổi sang `VNPAY` và nhận `paymentUrl` sang cổng `sandbox.vnpayment.vn`.

### Luồng 2: Nhập kho sách & Kiểm chứng Báo cáo Thống kê (Admin)
1. `POST /auth/login` bằng tài khoản Admin.
2. `POST /supply-receipts` → Tạo phiếu nhập mới (`pending` — tồn kho sách chưa tăng).
3. `PATCH /supply-receipts/:id/status` (`{ "purchaseStatus": "completed" }`) → Phiếu khóa chỉnh sửa, tồn kho sách tăng đúng số lượng nhập.
4. `GET /statistics/overview` & `GET /statistics/payment-methods` → Đối chiếu tổng số đơn ở biểu đồ trạng thái khớp 100% với tổng giao dịch ở biểu đồ phương thức thanh toán.
