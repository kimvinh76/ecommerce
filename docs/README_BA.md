# 📊 Super Book — Hồ sơ Nghiệp vụ (Hướng Business Analyst)

> ⬅️ Quay lại [README chính](../README.md) | 🛠️ Xem bản [Hồ sơ Kỹ thuật (IT Support / Helpdesk)](./README_IT_SUPPORT.md)

Tài liệu này tổng hợp **cách truy cập hệ thống**, **hướng dẫn chạy dự án cục bộ**, cùng **vai trò phân tích nghiệp vụ (Business Rules, Workflows, Edge Cases & UAT)** của **Trương Kim Vinh** trong dự án **Super Book**.

### 📂 Bộ Hồ sơ Phân tích Nghiệp vụ Chi tiết (BA Portfolio)
| Tài liệu | Nội dung chính |
|---|---|
| 📘 **[01. Mini SRS — User Stories, AC & Business Rules](./ba-portfolio/01_SRS_USER_STORIES_AC.md)** | Phân quyền RBAC, 7 User Stories theo mẫu `Given–When–Then`, 10 Business Rules & Edge Cases |
| 📐 **[02. Bộ Sơ đồ Nghiệp vụ](./ba-portfolio/02_DIAGRAMS.md)** | Use Case, Swimlane Flow (Checkout & MoMo Fallback), State Transition Đơn hàng, Sequence & Core ERD |
| 🧪 **[03. Bảng 27 UAT Test Cases & Nhật ký Lỗi](./ba-portfolio/03_UAT_TEST_CASES.md)** | 27 kịch bản kiểm thử UAT kèm 36 ảnh minh chứng thực tế và 12 lỗi nghiệm thu đã khắc phục |
| 🎨 **[04. Đặc tả Giao diện & Chú thích Nghiệp vụ](./ba-portfolio/04_WIREFRAME_SPEC.md)** | Bố cục và ghi chú nghiệp vụ (Annotations) cho 4 màn hình trọng tâm |
| 🔌 **[05. Đặc tả & Kiểm thử RESTful API (Postman)](../API_TEST_DOCUMENTATION.md)** | Tài liệu 15 phân hệ API (`/api/v1/*`), kịch bản kiểm thử tích hợp E2E & file [Postman Collection](../BookStore_API.postman_collection.json) |
| 📋 **[06. Bảng Quản lý Backlog & UAT (Trello Kanban)](https://trello.com/b/y9Xlx3L0/super-book-ba-backlog-uat-tracking)** | Theo dõi User Stories (`US-01` → `US-10`), tiến độ kiểm thử UAT và vòng đời xử lý lỗi (`Defect Log`) |

---

## 🌐 1. Cách vào dự án (Demo Online)

| Phân hệ | Đường dẫn truy cập | Đối tượng sử dụng |
|---|---|---|
| **Cổng khách hàng (Storefront)** | [https://ecommerce-1-rkc0.onrender.com](https://ecommerce-1-rkc0.onrender.com) | Khách vãng lai (Guest) & Khách hàng đã đăng nhập |
| **Cổng quản trị (Admin Portal)** | [https://ecommerce-1-rkc0.onrender.com/admin](https://ecommerce-1-rkc0.onrender.com/admin) | Quản trị viên (Admin / Nhân viên vận hành) |
| **Backend API** | [https://ecommerce-mt45.onrender.com](https://ecommerce-mt45.onrender.com) | Hệ thống dịch vụ nghiệp vụ |

> ⚠️ **Lưu ý:** Dự án deploy trên **Render Free Tier**, lần truy cập đầu tiên có thể mất 30–50 giây để server thức dậy.

---

## ⚙️ 2. Cách cài đặt & chạy dự án cục bộ (Local Setup)

### Bước 1: Tải mã nguồn
```bash
git clone https://github.com/kimvinh76/ecommerce.git
cd ecommerce
```

### Bước 2: Chạy Backend
```bash
cd backend
npm install --legacy-peer-deps
```
Tạo file `backend/.env` (dựa trên `backend/example.env`):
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
Chạy server:
```bash
npm run dev
```
> ✅ Backend chạy tại `http://localhost:8081`

### Bước 3: Chạy Frontend
```bash
cd frontend
npm install
```
Tạo file `frontend/.env` (hoặc `frontend/.env.local`, tham khảo `frontend/.env.example`):
```env
NEXT_PUBLIC_API_URL=http://localhost:8081/api/v1
```
Chạy giao diện:
```bash
npm run dev
```
> ✅ Frontend chạy tại `http://localhost:3000`

---

## 👤 3. Vai trò trong dự án

Phụ trách phân tích và đặc tả các quy tắc nghiệp vụ chính của hệ thống bán sách, xử lý các tình huống ngoại lệ (Edge Cases) giữa Khách hàng và Quản trị viên, đồng thời thực hiện kiểm thử nghiệm thu (UAT) cho luồng mua hàng và Admin Dashboard.

### 🔄 1. Quy trình Đơn hàng & Vòng đời Thanh toán
- **Quản lý trạng thái đơn hàng:** Định nghĩa luồng chuyển trạng thái (`pending` → `processing` → `delivery` → `completed`, cùng nhánh hủy `canceled`) và trạng thái thanh toán (`unpaid`, `paid`, `failed`, `refunded`).
- **Quy tắc tự động hủy đơn quá hạn:** Đơn thanh toán lỗi (`failed`) tự động hủy sau **20 phút**; đơn chưa thanh toán (`unpaid`) tự động hủy sau **1 ngày (24 giờ)** — tự động hoàn tồn kho qua Transaction khi hủy.
- **Đa phương thức & Đổi phương thức thanh toán:** Tách rõ 4 phương thức (**COD, Chuyển khoản VietQR, VNPay Sandbox, MoMo Sandbox**). Khi cổng MoMo bảo trì, hệ thống hiển thị hộp thoại hỏi ý kiến khách hàng trước khi chuyển sang VietQR; cho phép thanh toán lại và **đổi phương thức thanh toán online** ngay trên trang chi tiết đơn.

### 🏷️ 2. Quy tắc Khuyến mại & Mã giảm giá
- **Sự kiện giảm giá 3 phạm vi:** Quản lý sự kiện áp dụng theo **Toàn bộ cửa hàng**, **Danh mục**, hoặc **Sản phẩm cụ thể** (chuẩn hóa ngày hiệu lực theo giờ Việt Nam `UTC+7`).
- **Giải quyết xung đột khuyến mại:** Khi một sách thuộc nhiều sự kiện `active` cùng lúc, hệ thống tự chọn **mức giảm giá cao nhất** (không cộng dồn).
- **Mã giảm giá (Coupon):** Quản lý tạo/sửa/tìm kiếm phía Admin và kiểm tra điều kiện hợp lệ (hạn sử dụng, lượt dùng, giá trị đơn tối thiểu, trần giảm tối đa) tại bước thanh toán.

### 📦 3. Tồn kho, Phiếu nhập & Đồng bộ Giỏ hàng
- **Kiểm soát tồn kho:** Trừ tồn kho tức thời trong MongoDB Transaction khi tạo đơn (chống đặt vượt tồn kho) và tự động hoàn kho khi đơn bị hủy.
- **Phiếu nhập hàng (Supply Receipts):** Khóa chỉnh sửa đối với phiếu đã xác nhận (`completed`) hoặc đã hủy (`canceled`); hỗ trợ tra cứu theo tên nhà cung cấp hoặc mã phiếu 24 ký tự (ObjectId).
- **Giỏ hàng (Guest & Member):** Hỗ trợ gộp giỏ hàng khách vãng lai khi đăng nhập, tự loại sản phẩm bị xóa mềm (`isDeleted`) và giữ giá khuyến mại nhất quán từ Giỏ hàng → Thanh toán → Đơn hàng.

### ⭐ 4. Đánh giá sản phẩm & Kiểm thử Nghiệm thu (UAT)
- **Ràng buộc đánh giá:** Chỉ cho phép đánh giá (kèm ảnh) đối với sản phẩm thuộc đơn hàng đã hoàn thành (`completed`); Admin kiểm duyệt theo trạng thái `pending` / `approved` / `hidden`.
- **Kiểm thử nghiệm thu (UAT) & API:** Lập 27 kịch bản UAT, kiểm thử trực tiếp trên bản deploy & Local Sandbox kèm 36 ảnh minh chứng, chuẩn hóa tài liệu kiểm thử 15 phân hệ API ([API_TEST_DOCUMENTATION.md](../API_TEST_DOCUMENTATION.md)) và theo dõi 12 lỗi thực tế đến khi đóng (`Closed`).
