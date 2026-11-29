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
- **MongoDB** (cài đặt local hoặc sử dụng **MongoDB Atlas**)
- Tài khoản dịch vụ bên thứ 3 (nếu test đủ chức năng): Cloudinary (ảnh), PayOS (thanh toán), SMTP Email (Nodemailer)

### Bước 1: Clone mã nguồn
```bash
git clone https://github.com/kimvinh76/ecommerce.git
cd ecommerce
```

### Bước 2: Cài đặt & Cấu hình Backend
```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend/` (tham khảo `backend/example.env`):
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/super_book
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PAYOS_CLIENT_ID=your_payos_client_id
PAYOS_API_KEY=your_payos_api_key
PAYOS_CHECKSUM_KEY=your_payos_checksum_key
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password
FRONTEND_URL=http://localhost:3001
```

Khởi chạy Backend:
```bash
npm run dev    # Chế độ phát triển (nodemon tự động reload)
# hoặc
npm start      # Chế độ Production
```
> ✅ Backend hoạt động tại: `http://localhost:3000`

### Bước 3: Cài đặt & Cấu hình Frontend
Mở terminal mới:
```bash
cd frontend
npm install
```

Tạo file `.env.local` trong thư mục `frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

Khởi chạy Frontend:
```bash
npm run dev    # Chế độ phát triển
# hoặc build production:
npm run build && npm start
```
> ✅ Frontend hoạt động tại: `http://localhost:3001`

---

## 👤 3. Vai trò đã làm (Góc độ IT Support / Application Support)

Phụ trách **cấu hình môi trường, triển khai hệ thống, chẩn đoán lỗi vận hành (Troubleshooting)** và **hỗ trợ ổn định trang Quản trị (Admin Dashboard)** cùng các luồng tích hợp bên thứ ba.

### 🔧 Cấu hình môi trường & Triển khai (Deployment & Setup)
- Cấu hình hệ thống biến môi trường (`.env`, `example.env`), kết nối cơ sở dữ liệu **MongoDB Atlas**, dịch vụ lưu trữ ảnh **Cloudinary** và triển khai Frontend + Backend lên **Render**.
- Chuẩn hóa hướng dẫn cài đặt cục bộ (`README.md`) và bộ sưu tập kiểm thử API (`BookStore_API.postman_collection.json`, `API_TEST_DOCUMENTATION.md`) giúp thành viên trong nhóm dễ dàng dựng môi trường và kiểm tra dịch vụ.

### 🩺 Chẩn đoán & Xử lý sự cố (Incident Troubleshooting)
- **Lỗi đăng nhập tài khoản mới:** Kiểm tra luồng xác thực và log backend, phát hiện nguyên nhân mật khẩu bị mã hóa 2 lần (double-hash) và xử lý triệt để.
- **Lỗi thanh toán & Webhook (PayOS):** Phân tích log Network/Console trên **Chrome DevTools** và phản hồi webhook từ PayOS để đảm bảo cập nhật trạng thái đơn hàng chính xác; bổ sung luồng cho phép khách thanh toán lại khi đơn bị `failed` hoặc hủy, đồng thời tự động hủy đơn quá hạn (10 phút khi thanh toán lỗi / 24 giờ khi chưa thanh toán).
- **Lỗi mất dữ liệu sự kiện khuyến mại:** Truy vết payload từ Frontend sang Backend, phát hiện thiếu trường trong TypeScript interface làm mất mảng `bookIds`/`categoryIds` khi lưu xuống MongoDB và khắc phục hoàn toàn.
- **Lỗi fetch dữ liệu trang Admin:** Chuyển đổi cơ chế gọi API sang `useSWR`, xử lý lỗi SWR tự động truyền nhầm key vào tham số hàm fetcher và cấu hình tìm kiếm debounced 500ms giảm tải cho server.

### 🛡️ Hỗ trợ vận hành dữ liệu & Người dùng (Operations & Data Stability)
- Xử lý sự cố giỏ hàng bị lỗi khi quản trị viên xóa sách (`isDeleted`): tự động lọc bỏ sản phẩm đã xóa và cập nhật lại tổng tiền cho cả khách vãng lai lẫn tài khoản đã đăng nhập.
- Rà soát tính nhất quán tồn kho: trừ kho khi xác nhận đơn, hoàn kho khi hủy đơn ở trạng thái giao hàng, khóa sửa phiếu nhập đã xử lý và hiển thị đầy đủ mã phiếu 24 ký tự (ObjectId) để nhân viên dễ tra cứu.
- Chuyển hướng an toàn về trang chủ khi người dùng truy cập URL sản phẩm thiếu ID hoặc sai định dạng.

---

## 🛠️ Công cụ kỹ thuật sử dụng
- **Chẩn đoán & Kiểm tra:** Chrome DevTools (Network / Console), Postman, MongoDB Compass
- **Môi trường & Triển khai:** Node.js, Next.js 15, MongoDB Atlas, Render, Cloudinary, PayOS Webhook, Git/GitHub
