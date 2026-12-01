# 📊 Super Book — Hồ sơ Nghiệp vụ (Hướng Business Analyst)

> ⬅️ Quay lại [README chính](../README.md) | 🛠️ Xem bản [Hồ sơ Kỹ thuật (IT Support / Helpdesk)](./README_IT_SUPPORT.md)

Tài liệu này tổng hợp **cách truy cập hệ thống**, **hướng dẫn chạy dự án cục bộ**, cùng **vai trò phân tích nghiệp vụ (Business Rules, Workflows, Edge Cases & UAT)** của **Trương Kim Vinh** trong dự án **Super Book**.

### 📂 Bộ Hồ sơ Phân tích Nghiệp vụ Chi tiết (BA Portfolio)
| Tài liệu | Nội dung chính |
|---|---|
| 📘 **[01. Mini SRS — User Stories, AC & Business Rules](./ba-portfolio/01_SRS_USER_STORIES_AC.md)** | Phân quyền RBAC, 7 User Stories chuẩn `Given–When–Then`, 10 Business Rules & Edge Cases thực tế |
| 📐 **[02. Bộ Sơ đồ Nghiệp vụ (Mermaid Diagrams)](./ba-portfolio/02_DIAGRAMS.md)** | Use Case, Swimlane Flow (Checkout & MoMo Fallback), State Transition Đơn hàng, Sequence & Core ERD |
| 🧪 **[03. Bảng 26 UAT Test Cases & Nhật ký Lỗi Thực tế](./ba-portfolio/03_UAT_TEST_CASES.md)** | 26 kịch bản kiểm thử Happy/Edge/Negative + 4 Bug Report thực tế đã xử lý |
| 🎨 **[04. Đặc tả Wireframe & Chú thích Figma](./ba-portfolio/04_WIREFRAME_SPEC.md)** | Đặc tả khung giao diện & Annotations nghiệp vụ cho 4 màn hình trọng tâm |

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
npm install
```
Tạo file `backend/.env` (dựa trên `backend/example.env`):
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/super_book
JWT_SECRET=...
JWT_REFRESH_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
PAYOS_CLIENT_ID=...
PAYOS_API_KEY=...
PAYOS_CHECKSUM_KEY=...
MAIL_USER=...
MAIL_PASS=...
FRONTEND_URL=http://localhost:3001
```
Chạy server:
```bash
npm run dev
```
> ✅ Backend chạy tại `http://localhost:3000`

### Bước 3: Chạy Frontend
```bash
cd frontend
npm install
```
Tạo file `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```
Chạy giao diện:
```bash
npm run dev
```
> ✅ Frontend chạy tại `http://localhost:3001`

---

## 👤 3. Vai trò đã làm (Góc độ Business Analyst)

Phụ trách **phân tích & đặc tả các quy tắc nghiệp vụ cốt lõi của sàn Thương mại điện tử**, xử lý các tình huống ngoại lệ (Edge Cases) giữa Khách hàng và Quản trị viên, đồng thời kiểm tra nghiệm thu (UAT) cho toàn bộ **Admin Dashboard**.

### 🔄 1. Quy trình Đơn hàng & Vòng đời Thanh toán (Order Lifecycle & Payment)
- **Quản lý trạng thái đơn hàng:** Định nghĩa luồng chuyển trạng thái rõ ràng (`Pending Payment` → `Processing` → `Delivery` → `Completed`, cùng các trạng thái ngoại lệ `Failed`, `Cancelled`, `Refunded`) và chuẩn hóa hiển thị badge trạng thái cho người dùng.
- **Quy tắc tự động hóa (Timeout Rules):**
  - Đơn thanh toán trực tuyến thất bại (`failed`) sẽ tự động hủy sau **10 phút** nếu không thanh toán lại.
  - Đơn chưa thanh toán (`pending payment`) tự động hủy sau **24 giờ** để giải phóng đơn hàng.
- **Luồng thanh toán lại (Repayment Flow):** Cho phép khách hàng thực hiện thanh toán lại qua **PayOS** đối với các đơn lỗi/hủy mà không phải tạo lại giỏ hàng từ đầu.

### 🏷️ 2. Quy tắc Nghiệp vụ Khuyến mại & Mã giảm giá (Promotions & Coupons)
- **Sự kiện giảm giá đa phạm vi (3 Scopes):** Thiết kế nghiệp vụ quản lý sự kiện áp dụng cho: **(1) Toàn bộ cửa hàng**, **(2) Theo danh mục**, hoặc **(3) Theo danh sách sách cụ thể**.
- **Quy tắc giải quyết xung đột (Conflict Resolution):** Khi 1 cuốn sách đồng thời thuộc nhiều sự kiện đang hoạt động, hệ thống tự động so sánh và áp dụng **mức giảm giá cao nhất** có lợi cho khách hàng.
- **Nghiệp vụ Mã giảm giá (Coupon):** Thiết kế bộ quản lý mã giảm giá phía Admin (tìm kiếm, phân trang) và kiểm tra điều kiện hợp lệ (hạn sử dụng, phạm vi, giá trị đơn) tại bước thanh toán để tính ra giá cuối cùng nhất quán.

### 📦 3. Nghiệp vụ Tồn kho, Phiếu nhập & Đồng bộ Giỏ hàng (Inventory & Edge Cases)
- **Kiểm soát tồn kho chuẩn E-Commerce:** Trừ tồn kho khi đơn được xác nhận; tự động hoàn lại số lượng tồn kho khi đơn bị hủy ở trạng thái `delivery`.
- **Quy tắc Phiếu nhập hàng (Supply Receipts):** Khóa chỉnh sửa đối với các phiếu nhập đã được xử lý/duyệt nhằm tránh sai lệch kho; cập nhật tồn kho tự động khi nhập; hỗ trợ tra cứu theo tên nhà cung cấp hoặc mã phiếu 24 ký tự (ObjectId).
- **Xử lý ngoại lệ Giỏ hàng (Guest & Member):**
  - Hỗ trợ luồng mua sắm cho cả **khách vãng lai (Guest Session)** và **người dùng đăng nhập**.
  - Khi Admin xóa sản phẩm (`isDeleted`), giỏ hàng tự động loại bỏ sản phẩm đó và tính lại tổng tiền, đảm bảo giá khuyến mại luôn nhất quán từ **Giỏ hàng → Thanh toán → Đơn hàng**.

### ⭐ 4. Nghiệp vụ Đánh giá sản phẩm (Reviews) & Kiểm thử Nghiệm thu (UAT)
- **Ràng buộc đánh giá:** Chỉ cho phép khách hàng viết đánh giá (kèm tải ảnh) đối với sản phẩm thuộc **đơn hàng đã hoàn thành**; phía Admin có quyền kiểm duyệt (**Duyệt / Ẩn**) và xem thống kê sao.
- **Kiểm tra nghiệm thu (UAT):** Đối chiếu dữ liệu thực tế trên MongoDB và API (`API_TEST_DOCUMENTATION.md`, Postman Collection) để đảm bảo các tiêu chí chấp nhận (Acceptance Criteria) hoạt động đúng trước khi bàn giao.
