# 🎨 04. Đặc tả Giao diện & Chú thích Nghiệp vụ (Wireframe Spec)

> **Dự án:** Super Book — Nền tảng Thương mại Điện tử Bán Sách  
> ⬅️ Quay lại [Hồ sơ BA (README_BA)](../README_BA.md) | 📘 Xem [SRS & AC](./01_SRS_USER_STORIES_AC.md) | 📐 Xem [Sơ đồ Nghiệp vụ](./02_DIAGRAMS.md)

---

## Màn hình 1: Trang Thanh toán (Checkout — `/orders`)

### Bố cục khung (Layout 2 cột: Trái 65% — Phải 35%)

- **Cột trái:**
  - **Khối ① — Địa chỉ nhận hàng:** Dropdown chọn địa chỉ đã lưu + ô nhập Họ tên, SĐT, Địa chỉ chi tiết.
  - **Khối ② — Danh sách sách đặt mua:** Ảnh nhỏ, Tên sách, Số lượng, Đơn giá *(đã áp mức giảm Event cao nhất)*, Thành tiền.
  - **Khối ③ — Phương thức thanh toán (4 Radio Card):**
    - `( )` Thanh toán khi nhận hàng (COD)
    - `(●)` Chuyển khoản ngân hàng (VietQR)
    - `( )` Cổng thanh toán VNPay
    - `( )` Ví điện tử MoMo
- **Cột phải:**
  - **Khối ④ — Mã giảm giá (Coupon):** Ô input nhập mã + nút `[Áp dụng]` / `[Bỏ mã]`.
  - **Khối ⑤ — Tóm tắt đơn hàng:** Tạm tính, Vận chuyển (Miễn phí), Giảm giá Coupon, **Tổng thanh toán**, nút chính **`[Thanh toán ngay]`**.

### Chú thích nghiệp vụ (Figma Annotations)

- **① Validation Địa chỉ:** Bắt buộc nhập đủ Họ tên, SĐT, Địa chỉ (`min 1`). Nếu là địa chỉ mới, hệ thống tự động lưu vào Sổ địa chỉ sau khi tạo đơn thành công.
- **③ Quy tắc chọn Thanh toán:** Mặc định chọn `COD`. Nếu chọn `VNPAY`, chuyển hướng sang cổng VNPay Sandbox ký HMAC-SHA512. Nếu chọn `MOMO` mà cổng bảo trì (`MOMO_UNAVAILABLE`), hiển thị **Popup 1B** hỏi ý kiến khách hàng — **không tự ý chuyển trang**. Trên trang Chi tiết đơn (`/orders/[id]`), đơn còn `unpaid`/`failed` được phép đổi phương thức thanh toán online khác trước khi bấm Thanh toán lại.
- **④ Quy tắc Coupon:** Tự động viết hoa (`toUpperCase()`), kiểm tra hiệu lực, lượt dùng, đơn tối thiểu (`minOrderValue`) và trần giảm tối đa (`maxDiscount`).
- **⑤ Trừ tồn kho:** Khi bấm `[Thanh toán ngay]`, chạy MongoDB Transaction kiểm tra và trừ tồn kho tức thời; hết hàng thì rollback và báo tên sách cụ thể.

---

## Màn hình 1B: Popup Xác nhận Chuyển đổi Thanh toán (MoMo Maintenance Dialog)

### Bố cục khung (Modal giữa màn hình)

- Icon cảnh báo màu cam.
- Tiêu đề: **"Cổng MoMo đang tạm bảo trì"**
- Nội dung: *"Hiện không thể kết nối cổng thanh toán MoMo. Bạn có muốn chuyển đơn hàng này sang Chuyển khoản ngân hàng (VietQR) để thanh toán ngay không?"*
- 2 nút hành động:
  - Nút chính (Xanh): **`[Chuyển sang VietQR]`**
  - Nút phụ (Xám): **`[Để sau (Xem đơn hàng)]`** *(khi đặt mới tại `/orders`)* hoặc **`[Đóng]`** *(khi thanh toán lại tại `/orders/[id]`)*

### Chú thích nghiệp vụ (Figma Annotations)

- **① Bấm `[Chuyển sang VietQR]`:** Gọi `POST /api/v1/payment/create/:id` với `{ fallback: "vietqr" }` → đổi `paymentMethod` của đơn thành `PAYOS` và điều hướng sang **Màn hình 2**.
- **② Bấm `[Để sau (Xem đơn hàng)]` / `[Đóng]`:** Giữ nguyên đơn ở trạng thái `pending / unpaid` tại `/orders/:id` để khách chủ động chọn lại phương thức khác (`VietQR` / `VNPay`) thanh toán sau.

---

## Màn hình 2: Trang Quét mã Chuyển khoản VietQR (`/payment/transfer/[id]`)

### Bố cục khung (Layout 2 cột cân bằng 50% — 50%)

- **Cột trái:** Khung ảnh **Mã QR động VietQR** (`320x320`) + dòng hướng dẫn giữ nguyên nội dung chuyển khoản.
- **Cột phải:**
  - 5 dòng thông tin kèm nút **Copy**: Ngân hàng (`970422`), Số tài khoản, Chủ tài khoản, Số tiền, Nội dung (`SUPERBOOK-xxxxxx`).
  - Nút xanh: **`[Tôi đã chuyển khoản]`**
  - Nút viền đỏ: **`[Hủy thanh toán]`**

### Chú thích nghiệp vụ (Figma Annotations)

- **① Polling tự động (10 giây/lần):** Kiểm tra trạng thái đơn; nếu đơn bị tự hủy quá hạn (`canceled`), hiện banner cảnh báo đỏ và vô hiệu hóa (disable) cả 2 nút thanh toán/hủy.
- **② Nút `[Tôi đã chuyển khoản]`:** Gọi `PUT /api/v1/payment/confirm/:id` → chuyển `paymentStatus = paid`, `purchaseStatus = processing` và điều hướng tới `/payment/return` hiển thị xác nhận `Chuyển khoản ngân hàng (VietQR)`.
- **③ Nút `[Hủy thanh toán]`:** Gọi `PUT /api/v1/payment/cancel/:id` → chuyển `paymentStatus = failed` và điều hướng tới `/payment/cancel` kèm nút **Thanh toán lại**.

---

## Màn hình 3: Admin — Tạo / Sửa Sự kiện Khuyến mại (`/admin/events`)

### Bố cục khung (Modal Form)

- Tên sự kiện `*`, Mô tả, Phần trăm giảm giá (`1–100%`) `*`, Ngày bắt đầu `*`, Ngày kết thúc `*`.
- **Phạm vi áp dụng (`applyType`) `*`:** Dropdown 3 lựa chọn:
  - `all` (Toàn bộ cửa hàng) → Ẩn ô chọn danh sách.
  - `categories` (Theo danh mục) → Hiện Multi-select Danh mục (`categoryIds`).
  - `products` (Theo sách cụ thể) → Hiện Multi-select Sách (`bookIds`).

### Chú thích nghiệp vụ (Figma Annotations)

- **① Đổi phạm vi khi sửa:** Nếu Admin đổi từ `products` sang `categories`, hệ thống tự động xóa rỗng mảng `bookIds` cũ để tránh áp giảm giá nhầm.
- **② Xung đột nhiều sự kiện:** Khi 1 sách thuộc nhiều sự kiện `active` cùng lúc, hệ thống chỉ áp **1 mức `%` giảm cao nhất** (không cộng dồn).

---

## Màn hình 4: Admin — Quản lý Phiếu nhập hàng (`/admin/supply-receipts`)

### Bố cục khung

- Thanh lọc trạng thái (`Tất cả / Chờ duyệt / Hoàn thành / Đã hủy`) + Ô tìm kiếm *(Tìm theo ID phiếu nhập hoặc tên nhà cung cấp)* + nút **`[+ Thêm phiếu nhập]`**.
- Bảng danh sách hiển thị đầy đủ **Mã phiếu (24 ký tự)**, Nhà cung cấp, Ngày nhập, Tổng tiền, Trạng thái, Hành động (`Xem / Sửa / Duyệt`).
- Thanh phân trang cuối bảng (`Hiển thị 1–5 trên tổng N kết quả`).

### Chú thích nghiệp vụ (Figma Annotations)

- **① Tìm kiếm Debounced 500ms:** Giảm tải truy vấn Backend; tự nhận diện chuỗi 24 ký tự Hex để tìm chính xác theo `_id`, ngược lại tìm theo tên Nhà cung cấp (`$regex`).
- **② Quy tắc khóa sửa (Edit Lock):** Phiếu ở trạng thái `completed` hoặc `canceled` chuyển sang chế độ **chỉ xem (read-only)**, ẩn nút Lưu để đảm bảo toàn vẹn tồn kho.
