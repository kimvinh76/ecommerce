# 📚 Super Book — Nền tảng Bán sách Trực tuyến

> ### 📂 Chọn tài liệu theo vị trí xem hồ sơ (Role-Based Docs)
>
> - 🛠️ **[Hồ sơ Kỹ thuật — IT Support / Helpdesk &amp; Triển khai](./docs/README_IT_SUPPORT.md)** *(Cấu hình môi trường, hướng dẫn chạy, chẩn đoán sự cố & vận hành)*
> - 📊 **[Hồ sơ Nghiệp vụ — Business Analyst (BA)](./docs/README_BA.md)** *(Quy tắc khuyến mại/coupon, vòng đời đơn hàng, tồn kho, edge cases & hướng dẫn chạy)*

Hệ thống thương mại điện tử chuyên bán sách, xây dựng bằng **Node.js + Express** (backend) và **Next.js + TypeScript** (frontend). Ứng dụng hỗ trợ mua sắm cho cả khách vãng lai và người dùng đăng nhập, tích hợp thanh toán đa phương thức (**COD, Chuyển khoản VietQR, VNPay Sandbox, MoMo Sandbox**) và lưu trữ ảnh **Cloudinary**.

---

## 🌐 Demo đã deploy

|                       | Link                                                                          |
| --------------------- | ----------------------------------------------------------------------------- |
| **Frontend**    | [https://ecommerce-1-rkc0.onrender.com](https://ecommerce-1-rkc0.onrender.com) |
| **Backend API** | [https://ecommerce-mt45.onrender.com](https://ecommerce-mt45.onrender.com)     |

>  Dùng Render free tier — server có thể mất vài giây khởi động lại lần đầu.

---

## 🛠️ Công nghệ sử dụng

| Phần              | Công nghệ                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| **Backend**  | Node.js · Express.js · MongoDB + Mongoose · JWT · Cloudinary · VNPay · MoMo · VietQR · Nodemailer · Passport OAuth |
| **Frontend** | Next.js 15 · TypeScript · Tailwind CSS · Zustand · SWR · React Hook Form · Zod · Axios · SweetAlert2 |

---

## ⚙️ Cài đặt & Chạy cục bộ

### Backend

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
npm run dev    # Phát triển (nodemon tự reload)
npm start      # Production
```

> ✅ Backend chạy tại `http://localhost:8081`

### Frontend

```bash
cd frontend
npm install
```

Tạo file `.env.local` trong thư mục `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api/v1
```

```bash
npm run dev      # Phát triển
npm run build    # Build production
npm start        # Chạy sau khi build
```

> ✅ Frontend chạy tại `http://localhost:3000`

---

## 🔌 Danh sách API

| Endpoint                    | Chức năng                                         |
| --------------------------- | ------------------------------------------------- |
| `/api/v1/auth`              | Đăng ký, đăng nhập, xác thực email, hồ sơ         |
| `/api/v1/users`             | Quản lý người dùng, khóa/mở khóa tài khoản        |
| `/api/v1/books`             | CRUD sách, tìm kiếm, lọc khoảng giá, phân trang   |
| `/api/v1/categories`        | Quản lý danh mục sách                             |
| `/api/v1/authors`           | Quản lý tác giả                                   |
| `/api/v1/publishers`        | Quản lý nhà xuất bản                              |
| `/api/v1/suppliers`         | Quản lý nhà cung cấp                              |
| `/api/v1/supply-receipts`   | Quản lý phiếu nhập hàng & cộng tồn kho            |
| `/api/v1/cart`              | Giỏ hàng (khách vãng lai + thành viên, gộp giỏ)   |
| `/api/v1/orders`            | Đặt hàng, tra cứu & cập nhật trạng thái đơn       |
| `/api/v1/payment`           | Thanh toán VNPay, MoMo, VietQR + callback/IPN     |
| `/api/v1/coupons`           | Quản lý & kiểm tra mã giảm giá                    |
| `/api/v1/events`            | Sự kiện khuyến mại theo toàn sàn / danh mục / sách|
| `/api/v1/reviews`           | Đánh giá sản phẩm kèm ảnh & kiểm duyệt Admin      |
| `/api/v1/address`           | Sổ địa chỉ giao hàng & Tỉnh/Thành/Quận/Huyện      |
| `/api/v1/statistics`        | Thống kê doanh thu, lợi nhuận, đơn hàng & cổng TT |

📄 Chi tiết: [API_TEST_DOCUMENTATION.md](API_TEST_DOCUMENTATION.md) · 📦 Postman: [BookStore_API.postman_collection.json](BookStore_API.postman_collection.json)

---

## 👤 Vai trò trong dự án

Phụ trách phần lớn **giao diện Admin Dashboard**, tích hợp các **API nghiệp vụ phức tạp** và xử lý các lỗi logic quan trọng của hệ thống.

### ✅ Đã hoàn thành

**Thanh toán & Đơn hàng**

- Tích hợp 4 phương thức thanh toán: **COD**, **Chuyển khoản VietQR**, **VNPay Sandbox (v2.1.0 HMAC-SHA512)**, và **MoMo Sandbox** (kèm hộp thoại xác nhận chuyển sang VietQR khi MoMo bảo trì)
- Cho phép thanh toán lại và **đổi phương thức thanh toán** ngay trên chi tiết đơn khi đơn còn `unpaid` hoặc `failed`
- Tự động hủy đơn chưa thanh toán sau **1 ngày (24 giờ)**; hủy sau **20 phút** nếu thanh toán thất bại (`failed`)
- Logic tồn kho chuẩn E-commerce: trừ nguyên tử trong MongoDB Transaction ngay khi đặt hàng, tự động hoàn kho khi hủy đơn (kể cả khi job tự hủy quá hạn chạy)
- Hiển thị đúng banner và badge trạng thái đơn hàng (`pending`, `processing`, `delivery`, `completed`, `canceled`, `paid`, `failed`, `refunded`)

**Giỏ hàng & Giá cả**

- Đồng bộ giỏ hàng khi admin xóa sản phẩm — loại tự động sản phẩm `isDeleted`, cập nhật tổng tiền
- Đảm bảo giá khuyến mãi nhất quán từ cart → checkout → order
- Hỗ trợ giỏ hàng cho cả khách vãng lai (guest session) và user đã đăng nhập

**Sự kiện Giảm giá (Admin)**

- CRUD sự kiện với 3 phạm vi áp dụng: **Toàn bộ / Sản phẩm cụ thể / Danh mục**
- Logic tự động áp **mức giảm cao nhất** khi 1 sản phẩm thuộc nhiều sự kiện đồng thời
- Sửa lỗi nghiêm trọng: `bookIds`/`categoryIds` bị mất khi lưu do TypeScript interface thiếu trường

**Mã giảm giá — Coupon (Admin)**

- Backend CRUD Coupon hoàn chỉnh
- Giao diện Admin quản lý mã giảm giá với tìm kiếm và phân trang
- Tích hợp vào luồng thanh toán: kiểm tra điều kiện, tính giá cuối

**Phiếu nhập hàng (Admin)**

- Tìm kiếm theo tên nhà cung cấp hoặc mã phiếu nhập (ObjectId 24 ký tự)
- Khóa sửa phiếu đã xử lý; cập nhật tồn kho đúng khi chỉnh sửa
- Refactor MVC: chuyển toàn bộ logic truy vấn DB vào `ReceiptService.js`
- Hiển thị đầy đủ mã ID 24 ký tự để admin có thể copy và tìm kiếm chính xác

**Đánh giá — Review (Backend & Admin)**

- API Review CRUD cho user; kiểm duyệt (Duyệt/Ẩn) và thống kê sao cho admin
- Chỉ cho phép đánh giá từ đơn hàng đã hoàn thành
- Frontend quản lý đánh giá với upload ảnh review
- Module quản lý review trong Admin Dashboard

**Tìm kiếm trang Admin**

- Thanh tìm kiếm cho: Nhà cung cấp, Sự kiện, Phiếu nhập hàng
- Tìm kiếm qua Backend API (Mongoose `$regex`) với debounced 500ms
- Sửa lỗi SWR: wrap fetcher trong arrow function tránh SWR inject key làm tham số

**Tối ưu & Refactor**

- Chuyển toàn bộ Admin từ `useEffect + useState` sang `useSWR`
- Sửa lỗi đăng nhập account mới (bỏ double-hash password)
- Redirect về trang chủ khi URL sản phẩm thiếu ID
- Xóa `supplierId` khỏi model Book, cải thiện module thống kê
- Cấu hình môi trường và kết nối database ban đầu

---
