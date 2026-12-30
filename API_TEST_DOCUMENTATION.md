# Tài liệu Kiểm thử API - Super Book

- **Phiên bản API:** `v1`
- **Đường dẫn gốc (Local):** `http://localhost:8081/api/v1`
- **Đường dẫn gốc (Render):** `https://ecommerce-mt45.onrender.com/api/v1`
- **File Postman đi kèm:** [BookStore_API.postman_collection.json](./BookStore_API.postman_collection.json)
- **Điều hướng:** [README chính](./README.md) | [Tài liệu BA](./docs/README_BA.md) | [Tài liệu IT Support](./docs/README_IT_SUPPORT.md)

Tài liệu này mô tả **15 nhóm RESTful API** thực tế của hệ thống **Super Book**, dùng để kiểm thử tích hợp trên Postman và đối chiếu với đặc tả nghiệp vụ.

---

## Mục lục
1. [Quy ước Header và Mã phản hồi](#1-quy-ước-header-và-mã-phản-hồi)
2. [Xác thực và Hồ sơ (`/auth`)](#2-xác-thực-và-hồ-sơ-auth)
3. [Sách (`/books`)](#3-sách-books)
4. [Danh mục, Tác giả và Nhà xuất bản (`/categories`, `/authors`, `/publishers`)](#4-danh-mục-tác-giả-và-nhà-xuất-bản)
5. [Giỏ hàng (`/cart`)](#5-giỏ-hàng-cart)
6. [Địa chỉ Nhận hàng (`/address`)](#6-địa-chỉ-nhận-hàng-address)
7. [Đơn hàng (`/orders`)](#7-đơn-hàng-orders)
8. [Thanh toán (`/payment`)](#8-thanh-toán-payment)
9. [Sự kiện Giảm giá (`/events`)](#9-sự-kiện-giảm-giá-events)
10. [Mã giảm giá (`/coupons`)](#10-mã-giảm-giá-coupons)
11. [Đánh giá Sản phẩm (`/reviews`)](#11-đánh-giá-sản-phẩm-reviews)
12. [Nhà cung cấp và Phiếu nhập hàng (`/suppliers`, `/supply-receipts`)](#12-nhà-cung-cấp-và-phiếu-nhập-hàng)
13. [Người dùng (`/users`)](#13-người-dùng-users)
14. [Thống kê Quản trị (`/statistics`)](#14-thống-kê-quản-trị-statistics)
15. [Kịch bản Kiểm thử API theo Luồng](#15-kịch-bản-kiểm-thử-api-theo-luồng)

---

## 1. Quy ước Header và Mã phản hồi

### Header cho API yêu cầu đăng nhập
```http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

### Header cho API tải ảnh lên máy chủ
```http
Authorization: Bearer <accessToken>
Content-Type: multipart/form-data
```

### Các mã phản hồi HTTP thường gặp
| Mã HTTP | Ý nghĩa | Tình huống thực tế |
|---|---|---|
| `200` / `201` | Thành công | Truy vấn hoặc tạo mới dữ liệu hợp lệ |
| `400` | Dữ liệu hoặc điều kiện không hợp lệ | Đặt vượt tồn kho, mã giảm giá hết hạn / chưa đủ đơn tối thiểu, chuyển trạng thái đơn sai quy tắc, hoặc cổng MoMo tạm bảo trì (`code: "MOMO_UNAVAILABLE"`, `fallbackAvailable: true`) |
| `401` | Chưa xác thực | Thiếu hoặc hết hạn JWT `accessToken` |
| `403` | Không đủ quyền | Tài khoản `user` gọi các API chỉ dành cho `admin` |
| `404` | Không tìm thấy | Không tồn tại bản ghi theo ID truyền vào |
| `501` | Ngưng sử dụng | Endpoint webhook PayOS cũ đã tắt (`/payment/receive-hook`) |

---

## 2. Xác thực và Hồ sơ (`/auth`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `POST` | `/auth/register` | Công khai | Đăng ký tài khoản khách hàng mới |
| `POST` | `/auth/login` | Công khai | Đăng nhập bằng email và mật khẩu, nhận `accessToken` |
| `POST` | `/auth/google` | Công khai | Đăng nhập qua Google OAuth |
| `GET` | `/auth/verify-email?token=...` | Công khai | Xác thực tài khoản qua liên kết gửi trong email |
| `POST` | `/auth/resend-verification` | Công khai | Gửi lại email xác thực tài khoản |
| `POST` | `/auth/forgot-password` | Công khai | Yêu cầu gửi liên kết đặt lại mật khẩu |
| `POST` | `/auth/reset-password` | Công khai | Đặt lại mật khẩu mới bằng token |
| `GET` | `/auth/profile` | User / Admin | Xem thông tin tài khoản đang đăng nhập |
| `PUT` | `/auth/profile` | User / Admin | Cập nhật họ tên, số điện thoại |
| `POST` | `/auth/change-password` | User / Admin | Đổi mật khẩu (`oldPassword`, `newPassword`) |

**Mẫu dữ liệu gửi `POST /auth/login`:**
```json
{
  "email": "admin@bookstore.com",
  "password": "your_password"
}
```

---

## 3. Sách (`/books`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `GET` | `/books` | Công khai | Lấy danh sách sách (lọc `page`, `limit`, `search`, `category`, `minPrice`, `maxPrice`, `sortBy`, `sortOrder`), tự động đính kèm sự kiện giảm giá có mức giảm cao nhất đang hoạt động |
| `GET` | `/books/max-price` | Công khai | Lấy giá bìa cao nhất để thiết lập thanh trượt lọc giá |
| `GET` | `/books/:id` | Công khai | Xem chi tiết sách theo ID kèm danh mục, tác giả, nhà xuất bản và khuyến mại |
| `POST` | `/books` | Admin | Thêm sách mới (`multipart/form-data`, trường `images` tối đa 10 ảnh tải lên Cloudinary) |
| `PUT` | `/books/:id` | Admin | Cập nhật thông tin sách và hình ảnh |
| `DELETE` | `/books/:id` | Admin | Xóa mềm sách (`isDeleted = true`) |

---

## 4. Danh mục, Tác giả và Nhà xuất bản

### Danh mục (`/categories`)
- `GET /categories` (Công khai) - Lấy toàn bộ danh mục
- `GET /categories/:value` (Công khai) - Tra cứu danh mục theo `slug` hoặc `id`
- `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id` (Admin)

### Tác giả (`/authors`) - Quyền `Admin`
- `GET /authors`, `GET /authors/:id`, `POST /authors`, `PUT /authors/:id`, `DELETE /authors/:id`

### Nhà xuất bản (`/publishers`)
- `GET /publishers` (Công khai) - Lấy danh sách nhà xuất bản
- `GET /publishers/:id`, `POST /publishers`, `PUT /publishers/:id`, `DELETE /publishers/:id` (Admin)

---

## 5. Giỏ hàng (`/cart`)

Dùng chung cho cả khách vãng lai (`optionalAuth`) và tài khoản đã đăng nhập; tự động lọc bỏ các đầu sách đã bị xóa mềm (`isDeleted`).

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `GET` | `/cart` | Khách / User | Lấy giỏ hàng hiện tại và cập nhật lại đơn giá theo khuyến mại mới nhất |
| `POST` | `/cart` | Khách / User | Thêm sách vào giỏ (`{ "bookId": "...", "quantity": 1 }`) |
| `PUT` | `/cart/:id` | Khách / User | Thay đổi số lượng theo `cartDetailId` (`{ "quantity": 3 }`) |
| `DELETE` | `/cart/:id` | Khách / User | Xóa một dòng sách khỏi giỏ theo `cartDetailId` |
| `DELETE` | `/cart` | Khách / User | Xóa toàn bộ sản phẩm trong giỏ |
| `POST` | `/cart/merge` | User | Gộp giỏ hàng tạm (`guestSessionId`) vào giỏ tài khoản ngay sau khi đăng nhập |

---

## 6. Địa chỉ Nhận hàng (`/address`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `GET` | `/address/provinces` | Công khai | Lấy danh sách Tỉnh / Thành phố |
| `GET` | `/address/districts/:id` | Công khai | Lấy danh sách Quận / Huyện / Xã theo mã Tỉnh |
| `GET` | `/address` | User | Lấy danh sách địa chỉ đã lưu của người dùng |
| `POST` | `/address` | User | Thêm địa chỉ nhận hàng mới |
| `PUT` | `/address/:id` | User | Sửa thông tin địa chỉ |
| `DELETE` | `/address/:id` | User | Xóa địa chỉ khỏi sổ |

---

## 7. Đơn hàng (`/orders`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `GET` | `/orders/best-selling` | Công khai | Top 10 đầu sách bán chạy |
| `GET` | `/orders/newest` | Công khai | Top 10 đầu sách mới cập nhật |
| `POST` | `/orders` | User | Tạo đơn hàng mới (trừ tồn kho trong MongoDB Transaction, áp dụng sự kiện giảm giá và mã giảm giá) |
| `GET` | `/orders/me` | User | Xem danh sách đơn hàng của tài khoản đang đăng nhập (`?page=1&limit=5&status=...`) |
| `GET` | `/orders/code?orderCode=...` | User | Tra cứu đơn hàng theo mã giao dịch thanh toán (`payosOrderId`) |
| `GET` | `/orders/:id` | User / Admin | Xem chi tiết một đơn hàng và danh sách sản phẩm trong đơn |
| `GET` | `/orders` | Admin | Quản lý toàn bộ đơn hàng (lọc `status`, `startDate`, `endDate`, `customerName`, `receiverName`, `customerPhone`) |
| `PUT` | `/orders/:id` | Admin | Cập nhật `purchaseStatus` và `paymentStatus`; tự động hoàn lại tồn kho sách khi chuyển đơn sang `canceled` |

**Mẫu dữ liệu gửi `POST /orders`:**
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
*Các giá trị `paymentMethod` hợp lệ: `"COD"`, `"PAYOS"` (Chuyển khoản VietQR), `"VNPAY"` (VNPay Sandbox), `"MOMO"` (MoMo Sandbox).*

---

## 8. Thanh toán (`/payment`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `POST` | `/payment/create/:id` | User | Tạo đường dẫn hoặc mã QR thanh toán cho đơn `:id`. Hỗ trợ truyền `{ "paymentMethod": "PAYOS" \| "VNPAY" \| "MOMO" }` khi đổi cổng thanh toán lại hoặc `{ "fallback": "vietqr" }` khi chuyển từ MoMo sang VietQR |
| `PUT` | `/payment/confirm/:id` | User | Xác nhận hoàn tất thanh toán trực tuyến (`paymentStatus = "paid"`, `purchaseStatus = "processing"`) |
| `PUT` | `/payment/cancel/:id` | User | Hủy phiên thanh toán hiện tại (`paymentStatus = "failed"`, giữ đơn ở `pending` để khách có thể thanh toán lại trong 20 phút) |
| `GET` | `/payment/vnpay-return` | Công khai (Callback) | Đối soát chữ ký `vnp_SecureHash` (HMAC-SHA512) từ VNPay và chuyển hướng về `/payment/return` hoặc `/payment/cancel` kèm `method=VNPAY&orderId=...` |
| `GET` | `/payment/vnpay-ipn` | Công khai (IPN) | Nhận thông báo kết quả giao dịch ngầm từ máy chủ VNPay |
| `GET` | `/payment/momo-return` | Công khai (Callback) | Nhận kết quả trả về từ MoMo Sandbox và chuyển hướng về giao diện kèm `method=MOMO&orderId=...` |
| `POST` | `/payment/momo-ipn` | Công khai (IPN) | Nhận callback IPN từ máy chủ MoMo |

---

## 9. Sự kiện Giảm giá (`/events`)

Thời gian bắt đầu và kết thúc được chuẩn hóa theo múi giờ Việt Nam (`UTC+7`). Khi một đầu sách thuộc nhiều sự kiện đang hoạt động cùng lúc, hệ thống áp dụng mức phần trăm giảm lớn nhất.

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `GET` | `/events/active` | Công khai | Lấy danh sách sự kiện đang trong thời hạn áp dụng |
| `GET` | `/events` | Công khai / Admin | Lấy danh sách sự kiện có phân trang và lọc trạng thái |
| `GET` | `/events/:id` | Công khai / Admin | Xem chi tiết một sự kiện |
| `POST` | `/events` | Admin | Tạo sự kiện mới (`applyType`: `"all"` \| `"products"` \| `"categories"`, kèm `bookIds` hoặc `categoryIds`) |
| `PUT` | `/events/:id` | Admin | Sửa thông tin sự kiện |
| `PUT` | `/events/:id/status` | Admin | Bật hoặc tắt trạng thái sự kiện (`active` / `inactive`) |
| `DELETE` | `/events/:id` | Admin | Xóa sự kiện |

---

## 10. Mã giảm giá (`/coupons`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `POST` | `/coupons/validate` | User | Kiểm tra tính hợp lệ và số tiền được giảm tại trang Thanh toán (`{ "code": "SUPER10", "subtotal": 210000 }`) |
| `GET` | `/coupons` | Admin | Lấy danh sách mã giảm giá (tìm kiếm, lọc trạng thái, phân trang) |
| `GET` | `/coupons/:id` | Admin | Xem chi tiết mã giảm giá |
| `POST` | `/coupons` | Admin | Tạo mã mới (`discountType`: `"percent"` \| `"fixed"`, `minOrderValue`, `maxDiscount`, `usageLimit`, `startDate`, `endDate`) |
| `PUT` | `/coupons/:id` | Admin | Cập nhật mã giảm giá |
| `DELETE` | `/coupons/:id` | Admin | Xóa mã giảm giá |

---

## 11. Đánh giá Sản phẩm (`/reviews`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `GET` | `/reviews/books/:bookId` | Công khai | Lấy danh sách đánh giá đã duyệt (`approved`) của một cuốn sách |
| `GET` | `/reviews/books/:bookId/stats` | Công khai | Xem điểm sao trung bình và số lượng đánh giá theo từng mức 1 - 5 sao |
| `GET` | `/reviews/can-review?bookId=...&orderId=...` | User | Kiểm tra khách có đủ điều kiện đánh giá sách hay không (đơn phải `completed`) |
| `POST` | `/reviews/upload-images` | User | Tải tối đa 6 ảnh đính kèm đánh giá lên Cloudinary |
| `POST` | `/reviews` | User | Gửi đánh giá mới (`rating`, `content`, `images`, `bookId`, `orderId`) |
| `GET` | `/reviews/me` | User | Xem danh sách đánh giá đã gửi của bản thân |
| `PUT` | `/reviews/me/:id` | User | Chỉnh sửa đánh giá của bản thân |
| `DELETE` | `/reviews/me/:id` | User | Xóa đánh giá của bản thân |
| `GET` | `/reviews/admin` | Admin | Quản lý toàn bộ đánh giá (lọc `pending` / `approved` / `hidden`) |
| `GET` | `/reviews/admin/stats` | Admin | Thống kê số lượng đánh giá theo từng trạng thái duyệt |
| `GET` | `/reviews/admin/:id` | Admin | Xem chi tiết đánh giá |
| `PUT` | `/reviews/admin/:id/status` | Admin | Duyệt hoặc ẩn đánh giá (`{ "status": "approved" \| "hidden", "moderationNote": "..." }`) |

---

## 12. Nhà cung cấp và Phiếu nhập hàng

### Nhà cung cấp (`/suppliers`) - Quyền `Admin`
- `GET /suppliers`, `GET /suppliers/:id`, `POST /suppliers`, `PUT /suppliers/:id`, `DELETE /suppliers/:id`

### Phiếu nhập hàng (`/supply-receipts`) - Quyền `Admin`
| Phương thức | Đường dẫn | Chức năng |
|---|---|---|
| `GET` | `/supply-receipts` | Danh sách phiếu nhập (`page`, `limit`, `status`, `search` theo tên NCC hoặc mã `ObjectId` 24 ký tự) |
| `GET` | `/supply-receipts/stats` | Thống kê tổng số phiếu và tổng chi phí nhập kho |
| `GET` | `/supply-receipts/:id` | Xem chi tiết phiếu nhập và các dòng sách nhập |
| `POST` | `/supply-receipts` | Lập phiếu nhập mới (`{ "supplierId": "...", "details": [{ "bookId": "...", "quantity": 10, "importPrice": 120000 }] }`) |
| `PUT` | `/supply-receipts/:id` | Sửa chi tiết phiếu nhập (chỉ áp dụng khi phiếu còn ở `pending`) |
| `PATCH` | `/supply-receipts/:id/status` | Cập nhật trạng thái phiếu; khi chuyển sang `completed` hệ thống tự cộng số lượng vào tồn kho sách |

---

## 13. Người dùng (`/users`)

| Phương thức | Đường dẫn | Quyền | Chức năng |
|---|---|---|---|
| `GET` | `/users` | Admin | Danh sách tài khoản người dùng (tìm kiếm, phân trang) |
| `GET` | `/users/:id` | User / Admin | Xem thông tin người dùng |
| `POST` | `/users` | Admin | Tạo tài khoản người dùng mới |
| `PUT` | `/users/:id` | User / Admin | Cập nhật thông tin cá nhân |
| `PUT` | `/users/:id/lock` | Admin | Khóa tài khoản |
| `PUT` | `/users/:id/unlock` | Admin | Mở khóa tài khoản |
| `DELETE` | `/users/:id` | Admin | Xóa tài khoản |

---

## 14. Thống kê Quản trị (`/statistics`)

Tất cả các đường dẫn thống kê yêu cầu quyền `Admin` và hỗ trợ lọc theo khoảng ngày `?from=YYYY-MM-DD&to=YYYY-MM-DD` (múi giờ `UTC+7`):

| Phương thức | Đường dẫn | Chức năng |
|---|---|---|
| `GET` | `/statistics/overview` | Số liệu tổng quan: tổng sách, khách hàng, tổng đơn (`completedOrders`, `processingOrders`, `deliveryOrders`, `pendingOrders`, `cancelledOrders`), doanh thu, chi phí nhập và lợi nhuận gộp |
| `GET` | `/statistics/revenue?period=day\|month\|year` | Dữ liệu biểu đồ doanh thu - chi phí - lợi nhuận theo ngày/tháng/năm |
| `GET` | `/statistics/profit?period=month` | Thống kê lợi nhuận theo kỳ |
| `GET` | `/statistics/top-products` | Top 5 đầu sách bán chạy nhất |
| `GET` | `/statistics/top-categories` | Các danh mục có doanh thu cao nhất |
| `GET` | `/statistics/payment-methods` | Số lượng đơn, tổng tiền và tỷ trọng của toàn bộ các phương thức thanh toán (`COD`, `PAYOS`, `VNPAY`, `MOMO`, `CARD`) |
| `GET` | `/statistics/order-status` | Phân bổ số lượng đơn hàng theo từng trạng thái |
| `GET` | `/statistics/orders` | Biến động số lượng đơn hàng theo thời gian |
| `GET` | `/statistics/comparison` | Tỷ lệ thay đổi doanh thu, đơn hàng, lợi nhuận và khách hàng mới so với tháng trước |

---

## 15. Kịch bản Kiểm thử API theo Luồng

### Luồng 1: Đặt hàng trực tuyến, áp mã giảm giá và đổi sang cổng VNPay khi thanh toán lại
1. Gọi `POST /auth/login` để lấy `accessToken` gán vào biến `{{token}}` trên Postman.
2. Gọi `POST /cart` thêm sách vào giỏ.
3. Gọi `POST /coupons/validate` kiểm tra mức giảm của mã `SUPER10`.
4. Gọi `POST /orders` với `paymentMethod: "PAYOS"` để tạo đơn, kiểm tra tồn kho sách đã giảm tương ứng.
5. Gọi `PUT /payment/cancel/:orderId` giả lập hủy phiên chuyển khoản (`paymentStatus = "failed"`).
6. Gọi `POST /payment/create/:orderId` kèm `{ "paymentMethod": "VNPAY" }`, kiểm tra đơn đã chuyển sang `VNPAY` và trả về đường dẫn `paymentUrl` của `sandbox.vnpayment.vn`.

### Luồng 2: Nhập kho sách và đối chiếu số liệu thống kê (Admin)
1. Đăng nhập tài khoản Admin qua `POST /auth/login`.
2. Gọi `POST /supply-receipts` lập phiếu nhập mới ở trạng thái `pending` (tồn kho sách chưa đổi).
3. Gọi `PATCH /supply-receipts/:id/status` với `{ "purchaseStatus": "completed" }`, kiểm tra phiếu bị khóa sửa và tồn kho sách tăng đúng số lượng nhập.
4. Gọi `GET /statistics/overview` và `GET /statistics/payment-methods`, kiểm tra tổng số đơn ở các trạng thái khớp với tổng số giao dịch theo phương thức thanh toán.
