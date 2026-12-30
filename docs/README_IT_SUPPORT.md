# Super Book - Tài liệu Kỹ thuật và Vận hành (IT Support / Triển khai)

- **Điều hướng:** [README chính](../README.md) | [Tài liệu Nghiệp vụ (Business Analyst)](./README_BA.md)

Tài liệu này tổng hợp thông tin truy cập hệ thống, hướng dẫn cài đặt môi trường cục bộ, cấu hình triển khai và quá trình chẩn đoán, xử lý sự cố kỹ thuật của **Trương Kim Vinh** trong dự án **Super Book**.

---

## 1. Đường dẫn Hệ thống Đã Triển khai

| Phân hệ | Đường dẫn | Ghi chú |
|---|---|---|
| **Trang khách hàng (Frontend)** | [https://ecommerce-1-rkc0.onrender.com](https://ecommerce-1-rkc0.onrender.com) | Mua sắm, giỏ hàng khách vãng lai & thành viên, thanh toán |
| **Trang quản trị (Admin)** | [https://ecommerce-1-rkc0.onrender.com/admin](https://ecommerce-1-rkc0.onrender.com/admin) | Quản lý sách, đơn hàng, sự kiện, mã giảm giá, phiếu nhập, thống kê |
| **Backend API** | [https://ecommerce-mt45.onrender.com](https://ecommerce-mt45.onrender.com) | Dịch vụ RESTful API Node.js + Express |

*Lưu ý vận hành: Hệ thống chạy trên gói miễn phí của Render nên lần truy cập đầu tiên sau thời gian không có lưu lượng có thể mất 30 - 50 giây để dịch vụ khởi động lại.*

---

## 2. Hướng dẫn Cài đặt và Cấu hình Cục bộ

### Yêu cầu môi trường
- **Node.js** từ 18.x trở lên và `npm`
- **MongoDB** (cài trên máy hoặc kết nối **MongoDB Atlas**)
- Tài khoản dịch vụ tích hợp (khi cần kiểm tra đầy đủ tính năng): Cloudinary (lưu ảnh), VNPay / MoMo Sandbox (thanh toán), Gmail App Password (gửi email xác thực)

### Bước 1: Tải mã nguồn
```bash
git clone https://github.com/kimvinh76/ecommerce.git
cd ecommerce
```

### Bước 2: Cài đặt và cấu hình Backend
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
Chạy máy chủ Backend tại `http://localhost:8081`:
```bash
npm run dev    # Chạy chế độ phát triển (tự nạp lại với nodemon)
npm start      # Chạy chế độ production
```

### Bước 3: Cài đặt và cấu hình Frontend
Mở cửa sổ dòng lệnh mới:
```bash
cd frontend
npm install
```
Tạo file `.env` (hoặc `.env.local`) trong thư mục `frontend/`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api/v1
```
Chạy giao diện Frontend tại `http://localhost:3000`:
```bash
npm run dev
```

---

## 3. Công việc Kỹ thuật và Xử lý Sự cố Đã Thực hiện

Phụ trách thiết lập môi trường, triển khai ứng dụng lên đám mây, kiểm tra log tìm nguyên nhân lỗi và duy trì tính ổn định của hệ thống quản trị.

### Cấu hình Môi trường và Triển khai
- Thiết lập biến môi trường (`.env`, `example.env`), kết nối cơ sở dữ liệu **MongoDB Atlas**, lưu trữ ảnh **Cloudinary** và triển khai cả Frontend lẫn Backend lên **Render**.
- Chuẩn hóa hướng dẫn cài đặt ([README.md](../README.md)) và bộ tài liệu kiểm thử 15 nhóm API ([BookStore_API.postman_collection.json](../BookStore_API.postman_collection.json), [API_TEST_DOCUMENTATION.md](../API_TEST_DOCUMENTATION.md)) giúp các thành viên dựng môi trường đồng nhất.

### Chẩn đoán và Khắc phục Sự cố
- **Lỗi không đăng nhập được tài khoản mới:** Đối chiếu dữ liệu lưu trong DB và luồng đăng ký, phát hiện mật khẩu bị băm hai lần (double-hash) và sửa lại luồng lưu mật khẩu.
- **Sự cố cổng thanh toán trên môi trường deploy và ảnh QR:** Kiểm tra log phản hồi trên Render (khu vực Singapore và Oregon), xác định tường lửa `nginx` của MoMo Sandbox chặn IP máy chủ đám mây (`403`, trong khi chạy từ IP mạng Việt Nam vẫn nhận `200 OK`). Bổ sung hộp thoại hướng dẫn khách chuyển sang VietQR, xử lý lỗi Next.js `<Image>` chặn ảnh QR định dạng `.svg` (`unoptimized`) và tích hợp thêm cổng **VNPay Sandbox (HMAC-SHA512)** hoạt động trực tiếp trên Render.
- **Lỗi xung đột thư viện khi build trên Render (Node 24):** Xử lý lỗi xung đột phiên bản giữa `multer-storage-cloudinary@4.0.0` và `cloudinary@2.8.0` bằng tùy chọn cài đặt `npm install --legacy-peer-deps`.
- **Lỗi mất dữ liệu sự kiện khuyến mại và lệch múi giờ server:** Kiểm tra payload từ trình duyệt gửi lên API, bổ sung trường `bookIds`/`categoryIds` bị thiếu trong TypeScript interface; cấu hình cố định múi giờ `Asia/Ho_Chi_Minh` (`UTC+7`) cho Backend để sự kiện và mã giảm giá không bị tính hết hạn sớm trên máy chủ chạy giờ UTC.
- **Lỗi gọi API và sai lệch số liệu trang Quản trị:** Sửa lỗi `useSWR` tự truyền khóa đường dẫn vào tham số `search` làm rỗng danh sách Nhà cung cấp, đồng bộ trường phân trang `total`/`totalItems`, gỡ bộ lọc cũ làm thiếu đơn `VNPAY`/`PAYOS` trên bảng thống kê và xóa lệnh `.populate("supplierId")` thừa gây lỗi khi cập nhật sách.

### Kiểm soát Dữ liệu và Vận hành
- Tự động loại bỏ sản phẩm đã bị xóa mềm (`isDeleted`) khỏi giỏ hàng và tính lại tổng tiền cho cả khách vãng lai lẫn tài khoản đăng nhập.
- Đảm bảo tính nhất quán tồn kho: trừ kho trong MongoDB Transaction khi tạo đơn, sửa tiến trình tự hủy đơn quá hạn (`autoCancelOrders.js`) gọi đúng dịch vụ hoàn kho, khóa sửa phiếu nhập đã hoàn tất và hiển thị đủ mã phiếu 24 ký tự để tra cứu.

---

## 4. Công cụ Sử dụng
- **Kiểm tra và gỡ lỗi:** Chrome DevTools (Network / Console), Postman, MongoDB Compass, Render Logs
- **Hạ tầng và nền tảng:** Node.js, Next.js 15, MongoDB Atlas, Render, Cloudinary, VNPay Sandbox, MoMo Sandbox, VietQR, Git/GitHub
