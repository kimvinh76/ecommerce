# 🛠️ Super Book — Hồ sơ Kỹ thuật (Hướng IT Support / Helpdesk & Triển khai)

> ⬅️ Quay lại [README chính](../README.md) | 📊 Xem bản [Hồ sơ Nghiệp vụ (Business Analyst)](./README_BA.md)

Tài liệu này tổng hợp **cách truy cập dự án**, **hướng dẫn cài đặt & cấu hình môi trường cục bộ**, cùng **vai trò hỗ trợ kỹ thuật, triển khai và xử lý sự cố (Troubleshooting)** của **Trương Kim Vinh** trong dự án **Super Book**.

---

## 🌐 1. Cách vào dự án (Demo Online)

| Khu vực | Đường dẫn truy cập | Ghi chú |
|---|---|---|
| **Trang khách hàng (Frontend)** | [https://ecommerce-1-rkc0.onrender.com](https://ecommerce-1-rkc0.onrender.com) | Mua sắm, giỏ hàng (khách vãng lai & thành viên), thanh toán |
| **Trang quản trị (Admin)** | [https://ecommerce-1-rkc0.onrender.com/admin](https://ecommerce-1-rkc0.onrender.com/admin) | Quản lý sách, đơn hàng, sự kiện, mã giảm giá, phiếu nhập, đánh giá |
| **Backend API** | [https://ecommerce-mt45.onrender.com](https://ecommerce-mt45.onrender.com) | RESTful API Node.js + Express |

> ⚠️ **Lưu ý vận hành:** Hệ thống chạy trên **Render Free Tier**. Nếu truy cập sau thời gian không hoạt động, server có thể mất khoảng 30–50 giây để khởi động lại (cold start).

---

## ⚙️ 2. Cách cài đặt & chạy dự án cục bộ (Local Setup)

### Yêu cầu môi trường
- **Node.js** >= 18.x và `npm`
- **MongoDB** (cài đặt local hoặc **MongoDB Atlas**)
- Dịch vụ bên thứ 3 (tùy chọn khi chạy đầy đủ tính năng): Cloudinary (ảnh), MoMo Sandbox (thanh toán), SMTP Email (Nodemailer)

### Bước 1: Clone mã nguồn
```bash
git clone https://github.com/kimvinh76/ecommerce.git
cd ecommerce
```

### Bước 2: Cài đặt & Cấu hình Backend
```bash
cd backend
npm install --legacy-peer-deps
```

Tạo file `.env` trong thư mục `backend/` (tham khảo `backend/example.env`):
```env
PORTBE=8081
API_TAG=/api/v1
FRONTEND_URL=http://localhost:3000
MONGODB_URL=mongodb://localhost:27017/superbook
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password
BANK_BIN=970422
BANK_ACCOUNT_NUMBER=19036479412018
BANK_ACCOUNT_NAME=SUPER BOOKSTORE
MOMO_ENDPOINT=https://test-payment.momo.vn/v2/gateway/api/create
MOMO_PARTNER_CODE=MOMO
MOMO_ACCESS_KEY=your_momo_access_key
MOMO_SECRET_KEY=your_momo_secret_key
MOMO_REQUEST_TYPE=payWithMethod
MOMO_RETURN_URL=http://localhost:8081/api/v1/payment/momo-return
MOMO_IPN_URL=http://localhost:8081/api/v1/payment/momo-ipn
VNP_TMN_CODE=your_vnpay_tmn_code
VNP_HASH_SECRET=your_vnpay_hash_secret
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:8081/api/v1/payment/vnpay-return
```

Khởi chạy Backend:
```bash
npm run dev    # Phát triển (nodemon tự động reload)
# hoặc
npm start      # Production
```
> ✅ Backend chạy tại: `http://localhost:8081`

### Bước 3: Cài đặt & Cấu hình Frontend
Mở terminal mới:
```bash
cd frontend
npm install
```

Tạo file `.env.local` trong thư mục `frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api/v1
```

Khởi chạy Frontend:
```bash
npm run dev    # Phát triển
# hoặc build production:
npm run build && npm start
```
> ✅ Frontend chạy tại: `http://localhost:3000`

---

## 👤 3. Vai trò trong dự án

Phụ trách cấu hình môi trường, triển khai hệ thống, kiểm tra log xử lý sự cố (Troubleshooting) và hỗ trợ ổn định các chức năng trang Quản trị (Admin Dashboard).

### 🔧 Cấu hình môi trường & Triển khai
- Thiết lập biến môi trường (`.env`, `example.env`), kết nối cơ sở dữ liệu **MongoDB Atlas**, lưu trữ ảnh **Cloudinary** và triển khai Frontend + Backend lên **Render**.
- Chuẩn hóa tài liệu cài đặt cục bộ ([README.md](../README.md)) và bộ kiểm thử 15 phân hệ API ([BookStore_API.postman_collection.json](../BookStore_API.postman_collection.json), [API_TEST_DOCUMENTATION.md](../API_TEST_DOCUMENTATION.md)) để nhóm dễ dựng môi trường và kiểm tra endpoint.

### 🩺 Chẩn đoán & Xử lý sự cố (Troubleshooting)
- **Lỗi đăng nhập tài khoản mới:** Kiểm tra luồng xác thực và log backend, phát hiện mật khẩu bị mã hóa 2 lần (double-hash) và khắc phục.
- **Sự cố thanh toán MoMo Sandbox, VietQR & Tích hợp VNPay Sandbox:** Phân tích log phản hồi trên Render (cả Singapore và Oregon), phát hiện `nginx` của MoMo Sandbox chặn dải IP datacenter nước ngoài (`403`, trong khi IP Việt Nam vẫn `200`). Bổ sung luồng thông báo cho người dùng chuyển sang VietQR, sửa lỗi Next.js `<Image>` chặn ảnh QR `.svg` (`unoptimized`), và tích hợp thêm **VNPay Sandbox (HMAC-SHA512)** hoạt động ổn định trên Render.
- **Lỗi build dependency trên Render Node 24:** Khắc phục xung đột peer-dependency giữa `multer-storage-cloudinary@4.0.0` và `cloudinary@2.8.0` bằng cấu hình `npm install --legacy-peer-deps`.
- **Lỗi mất dữ liệu sự kiện khuyến mại & lệch múi giờ:** Truy vết payload từ Frontend sang Backend, sửa lỗi thiếu trường `bookIds`/`categoryIds` trong TypeScript interface; đồng bộ múi giờ `Asia/Ho_Chi_Minh` (`UTC+7`) cho Backend để tránh sự kiện/coupon hết hạn sớm trên server UTC.
- **Lỗi fetch dữ liệu trang Admin:** Chuyển cơ chế gọi API sang `useSWR`, sửa lỗi SWR truyền nhầm key vào tham số hàm fetcher (khiến dropdown Nhà cung cấp bị rỗng), sửa lỗi lệch trường phân trang `total`/`totalItems` và cấu hình tìm kiếm debounce 500ms.

### 🛡️ Hỗ trợ vận hành dữ liệu & Người dùng
- Xử lý đồng bộ giỏ hàng khi quản trị viên xóa mềm sản phẩm (`isDeleted`): tự động loại sản phẩm đã xóa và tính lại tổng tiền cho cả khách vãng lai lẫn tài khoản đăng nhập.
- Rà soát tồn kho: trừ kho trong MongoDB Transaction khi tạo đơn, sửa lỗi job tự hủy quá hạn (`autoCancelOrders.js`) bỏ sót bước hoàn kho khi hủy đơn `unpaid`/`failed`, khóa sửa phiếu nhập đã xác nhận và hiển thị đầy đủ mã phiếu 24 ký tự (ObjectId) để tra cứu.
- Cho phép đổi phương thức thanh toán online ngay trên trang chi tiết đơn, sửa banner trạng thái hiển thị đúng theo từng trạng thái (`canceled`, `failed`, `unpaid`, `paid`) và chuyển hướng an toàn về trang chủ khi URL sản phẩm thiếu ID.

---

## 🛠️ Công cụ sử dụng
- **Chẩn đoán & Kiểm tra:** Chrome DevTools (Network / Console), Postman, MongoDB Compass
- **Môi trường & Triển khai:** Node.js, Next.js 15, MongoDB Atlas, Render, Cloudinary, VNPay Sandbox, MoMo Sandbox, VietQR, Git/GitHub
