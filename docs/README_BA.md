# Super Book - Tài liệu Nghiệp vụ (Business Analyst)

- **Điều hướng:** [README chính](../README.md) | [Tài liệu Kỹ thuật & Vận hành (IT Support)](./README_IT_SUPPORT.md)

Tài liệu này tổng hợp đường dẫn truy cập hệ thống, hướng dẫn cài đặt cục bộ và phần công việc phân tích nghiệp vụ, kiểm soát quy tắc xử lý và kiểm thử nghiệm thu (UAT) của **Trương Kim Vinh** trong dự án **Super Book**.

### Danh mục Tài liệu Phân tích Nghiệp vụ

| Tài liệu | Nội dung chính |
|---|---|
| **[01. Đặc tả Yêu cầu Nghiệp vụ (Mini SRS)](./ba-portfolio/01_SRS_USER_STORIES_AC.md)** | Phân quyền người dùng (RBAC), 7 User Story kèm tiêu chí nghiệm thu (AC) và 10 quy tắc xử lý ngoại lệ |
| **[02. Bộ Sơ đồ Nghiệp vụ và Dữ liệu](./ba-portfolio/02_DIAGRAMS.md)** | Sơ đồ Use Case, luồng đặt hàng và thanh toán, chuyển trạng thái đơn hàng, Sequence Diagram và ERD |
| **[03. Kịch bản Kiểm thử Nghiệm thu (UAT) và Nhật ký Lỗi](./ba-portfolio/03_UAT_TEST_CASES.md)** | 27 kịch bản kiểm thử UAT kèm 41 ảnh chụp minh chứng thực tế và 12 lỗi phát hiện đã khắc phục |
| **[04. Đặc tả Giao diện và Ghi chú Nghiệp vụ](./ba-portfolio/04_WIREFRAME_SPEC.md)** | Mô tả bố cục, quy tắc xử lý trên 4 màn hình trọng tâm và [bản giao diện trên Figma](https://www.figma.com/design/grfy1Y07sX8PgbgrUKVeDz/Super-Book---Giao-di%E1%BB%87n-H%E1%BB%87-th%E1%BB%91ng--BA-?node-id=0-1&t=QtWAzR0PztmWu0CZ-1) |
| **[05. Tài liệu Kiểm thử RESTful API](../API_TEST_DOCUMENTATION.md)** | Danh mục 15 nhóm API (`/api/v1/*`), kịch bản kiểm thử theo luồng và file [Postman Collection](../BookStore_API.postman_collection.json) |
| **[06. Bảng Theo dõi Backlog và UAT trên Trello](https://trello.com/b/y9Xlx3L0/super-book-ba-backlog-uat-tracking)** | Quản lý tiến độ User Story (`US-01` -> `US-10`), trạng thái kiểm thử và xử lý lỗi |

---

## 1. Đường dẫn Truy cập Hệ thống

| Phân hệ | Đường dẫn | Đối tượng sử dụng |
|---|---|---|
| **Trang khách hàng** | [https://ecommerce-1-rkc0.onrender.com](https://ecommerce-1-rkc0.onrender.com) | Khách vãng lai và khách hàng có tài khoản |
| **Trang quản trị** | [https://ecommerce-1-rkc0.onrender.com/admin](https://ecommerce-1-rkc0.onrender.com/admin) | Quản trị viên vận hành cửa hàng |
| **Backend API** | [https://ecommerce-mt45.onrender.com](https://ecommerce-mt45.onrender.com) | Máy chủ xử lý dịch vụ RESTful API |

*Lưu ý: Hệ thống triển khai trên gói miễn phí của Render nên lần mở đầu tiên sau khi máy chủ nghỉ có thể mất khoảng 30 - 50 giây để khởi động lại.*

---

## 2. Hướng dẫn Chạy Dự án Cục bộ

### Bước 1: Tải mã nguồn
```bash
git clone https://github.com/kimvinh76/ecommerce.git
cd ecommerce
```

### Bước 2: Cài đặt và chạy Backend
```bash
cd backend
npm install --legacy-peer-deps
```
Tạo file `backend/.env` (dựa trên file mẫu `backend/example.env`):
```env
PORTBE=8081
API_TAG=/api/v1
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
Khởi chạy Backend tại `http://localhost:8081`:
```bash
npm run dev
```

### Bước 3: Cài đặt và chạy Frontend
```bash
cd frontend
npm install
```
Tạo file `frontend/.env` (hoặc `frontend/.env.local`, tham khảo `frontend/.env.example`):
```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api/v1
```
Khởi chạy giao diện tại `http://localhost:3000`:
```bash
npm run dev
```

---

## 3. Nội dung Công việc Đảm nhận

Phụ trách xác định quy tắc nghiệp vụ cốt lõi của hệ thống bán sách, kiểm soát các trường hợp ngoại lệ giữa phân hệ Khách hàng và Quản trị viên, đồng thời trực tiếp kiểm thử nghiệm thu (UAT) các luồng mua hàng, thanh toán và báo cáo thống kê.

### 1. Vòng đời Đơn hàng và Thanh toán
- **Trạng thái đơn hàng:** Xác định trình tự chuyển trạng thái hợp lệ (`pending` -> `processing` -> `delivery` -> `completed`, cùng nhánh hủy `canceled`) và trạng thái thanh toán (`unpaid`, `paid`, `failed`, `refunded`).
- **Tự động hủy đơn quá hạn:** Đơn thanh toán trực tuyến bị lỗi (`failed`) tự động hủy sau **20 phút**; đơn trực tuyến chưa thanh toán (`unpaid`) tự động hủy sau **24 giờ** (không áp dụng với đơn `COD`) và hoàn lại tồn kho qua Transaction.
- **Đa cổng thanh toán và đổi cổng thanh toán lại:** Hỗ trợ 4 phương thức (**COD, Chuyển khoản VietQR, VNPay Sandbox, MoMo Sandbox**). Khi cổng MoMo trên môi trường deploy không kết nối được, giao diện hỏi ý kiến khách trước khi chuyển sang VietQR; cho phép khách đổi sang cổng thanh toán trực tuyến khác ngay trên trang chi tiết đơn.

### 2. Chính sách Khuyến mại và Mã giảm giá
- **Sự kiện giảm giá 3 phạm vi:** Hỗ trợ cấu hình giảm giá theo **Toàn bộ cửa hàng**, **Danh mục**, hoặc **Đầu sách cụ thể**, chuẩn hóa thời hạn hiệu lực theo giờ Việt Nam (`UTC+7`).
- **Xử lý trùng sự kiện:** Khi một cuốn sách đồng thời thuộc nhiều sự kiện đang hoạt động, hệ thống tự động chọn **mức phần trăm giảm cao nhất**, không cộng dồn.
- **Mã giảm giá (Coupon):** Quản lý mã giảm theo phần trăm hoặc số tiền cố định, kiểm tra hạn dùng, giới hạn số lượt, giá trị đơn tối thiểu và mức giảm tối đa tại bước thanh toán.

### 3. Tồn kho, Phiếu nhập hàng và Giỏ hàng
- **Kiểm soát tồn kho:** Trừ kho trong MongoDB Transaction ngay khi đặt hàng để ngăn đặt vượt số lượng tồn, tự động cộng trả lại kho khi đơn hàng bị hủy.
- **Phiếu nhập hàng:** Khóa chỉnh sửa đối với phiếu đã hoàn tất (`completed`) hoặc đã hủy (`canceled`); hỗ trợ tìm kiếm theo tên nhà cung cấp hoặc mã phiếu `ObjectId` 24 ký tự.
- **Đồng bộ giỏ hàng:** Tự động gộp giỏ hàng tạm của khách vãng lai sau khi đăng nhập, loại bỏ sách đã bị xóa mềm (`isDeleted`) và giữ thống nhất giá khuyến mại từ giỏ hàng đến khi tạo đơn.

### 4. Đánh giá Sản phẩm và Kiểm thử Nghiệm thu (UAT)
- **Điều kiện đánh giá:** Chỉ cho phép gửi đánh giá (kèm ảnh thực tế) đối với sách thuộc đơn hàng đã giao thành công (`completed`); Quản trị viên duyệt hoặc ẩn đánh giá theo trạng thái `pending` / `approved` / `hidden`.
- **Kiểm thử nghiệm thu và API:** Xây dựng 27 kịch bản UAT, kiểm thử thực tế kèm 41 ảnh minh chứng, chuẩn hóa tài liệu kiểm thử 15 nhóm API ([API_TEST_DOCUMENTATION.md](../API_TEST_DOCUMENTATION.md)) và theo dõi khắc phục 12 lỗi phát sinh đến khi đóng (`Closed`).
