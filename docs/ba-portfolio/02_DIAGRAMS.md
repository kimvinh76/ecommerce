# 📐 02. Bộ Sơ đồ Nghiệp vụ (Use Case, Swimlane Flow, State Transition, Sequence & ERD)

> **Dự án:** Super Book — Nền tảng Thương mại Điện tử Bán Sách  
> **Phạm vi:** Sơ đồ tổng quan tác nhân, luồng đặt hàng/thanh toán, chuyển trạng thái đơn hàng, tuần tự thanh toán và lược đồ thực thể cốt lõi.  
> ⬅️ Quay lại [Hồ sơ BA (README_BA)](../README_BA.md) | 📘 Xem [SRS & User Stories](./01_SRS_USER_STORIES_AC.md) | 🧪 Xem [UAT Test Cases](./03_UAT_TEST_CASES.md)

---

## 1. Sơ đồ Use Case Tổng quan (Actors & Phân quyền RBAC)

```mermaid
flowchart LR
    Guest(["👤 Khách vãng lai<br/>(Guest)"])
    Customer(["👤 Khách hàng<br/>(Customer)"])
    Admin(["🛡️ Quản trị viên<br/>(Admin)"])

    subgraph Storefront["Cổng Khách hàng (Storefront)"]
        UC1["Xem sách, Tìm kiếm & Lọc"]
        UC2["Quản lý Giỏ hàng tạm"]
        UC3["Đăng ký / Đăng nhập<br/>& Gộp giỏ hàng"]
        UC4["Áp Mã giảm giá (Coupon)"]
        UC5["Đặt hàng & Thanh toán<br/>(COD / VietQR / VNPay / MoMo)"]
        UC6["Theo dõi tiến trình đơn,<br/>Đổi phương thức & Thanh toán lại"]
        UC7["Đánh giá sách<br/>(Đơn đã hoàn thành)"]
    end

    subgraph AdminPortal["Cổng Quản trị (Admin Dashboard)"]
        UC8["Quản lý Sách, Danh mục,<br/>Tác giả, NXB"]
        UC9["Quản lý Sự kiện Giảm giá<br/>(All / Category / Product)"]
        UC10["Quản lý Mã giảm giá<br/>(Coupon CRUD)"]
        UC11["Quản lý Phiếu nhập &<br/>Nhà cung cấp"]
        UC12["Xử lý Đơn hàng &<br/>Thống kê Doanh thu"]
        UC13["Kiểm duyệt Đánh giá<br/>(Approve / Hide)"]
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3

    Customer --> UC1
    Customer --> UC4
    Customer --> UC5
    Customer --> UC6
    Customer --> UC7

    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
```

---

## 2. Sơ đồ Quy trình Đặt hàng & Thanh toán (Swimlane / BPMN Style)

Mô tả chi tiết luồng nghiệp vụ từ lúc khách bấm **Thanh toán ngay** tại trang Checkout, kiểm tra tồn kho nguyên tử (Transaction), áp mã giảm giá, điều phối **4 phương thức thanh toán độc lập** (`COD`, `VietQR`, `VNPay`, `MoMo`) và hộp thoại hỏi ý kiến người dùng khi cổng MoMo bảo trì.

```mermaid
flowchart TD
    subgraph Customer["👤 Khách hàng (Frontend)"]
        A1["Chọn sách & vào Checkout"] --> A2["Nhập địa chỉ, áp Coupon<br/>& chọn Phương thức thanh toán"]
        A2 --> A3["Bấm 'Thanh toán ngay'"]
        A4["Hiển thị Popup:<br/>MoMo bảo trì -> Hỏi chuyển VietQR?"]
        A5["Trang Quét mã VietQR<br/>& Bấm 'Tôi đã chuyển khoản'"]
        A7["Trang Kết quả (/payment/return)<br/>Hiển thị đúng tên phương thức"]
        A6["Trang Chi tiết Đơn hàng"]
    end

    subgraph System["⚙️ Hệ thống Backend (Order & Payment Service)"]
        B1["Mở MongoDB Transaction"]
        B2{"Đủ tồn kho<br/>tất cả sách?"}
        B3["Trừ tồn kho tức thời,<br/>tính giá Event cao nhất,<br/>áp Coupon & tạo Order"]
        B4["Abort Transaction &<br/>báo sách hết hàng"]
        B5{"Phương thức<br/>thanh toán?"}
        B6["Tạo giao dịch MoMo<br/>(ký HMAC-SHA256)"]
        B7{"MoMo API<br/>thành công?"}
        B8["Trả code: MOMO_UNAVAILABLE<br/>fallbackAvailable: true"]
        B9["Đổi paymentMethod = PAYOS<br/>& sinh mã VietQR"]
        B10["Cập nhật paymentStatus = paid<br/>& purchaseStatus = processing"]
    end

    subgraph Gateway["💳 Cổng Thanh toán (MoMo / VNPay / VietQR)"]
        C1["Trang thanh toán MoMo/VNPay<br/>& bắn Return/IPN Callback"]
        C2["img.vietqr.io<br/>sinh ảnh QR động"]
    end

    A3 --> B1 --> B2
    B2 -- "Không" --> B4 --> A1
    B2 -- "Có" --> B3 --> B5

    B5 -- "COD" --> A6
    B5 -- "PAYOS (VietQR)" --> B9 --> C2 --> A5
    B5 -- "VNPAY" --> C1 --> B10 --> A7 --> A6
    B5 -- "MOMO" --> B6 --> B7

    B7 -- "Có (200 OK)" --> C1 --> B10
    B7 -- "Không (403/Timeout)" --> B8 --> A4

    A4 -- "Đồng ý chuyển VietQR" --> B9
    A4 -- "Để sau" --> A6

    A5 -- "Xác nhận thanh toán" --> B10
```

---

## 3. Sơ đồ Chuyển Trạng thái Đơn hàng (State Transition Diagram)

Phản ánh chính xác ma trận chuyển trạng thái (`validTransitions`) trong `OrderService.js` kèm quy tắc **hoàn tồn kho tự động**.

```mermaid
stateDiagram-v2
    [*] --> pending : Tạo đơn thành công (Trừ tồn kho trong Transaction)

    pending --> processing : Thanh toán thành công (paid) hoặc Admin xác nhận COD
    pending --> canceled : Hủy đơn / quá hạn thanh toán (Hoàn tồn kho)

    processing --> delivery : Admin bàn giao vận chuyển
    processing --> canceled : Hủy đơn trước khi giao (Hoàn tồn kho)

    delivery --> completed : Giao hàng thành công (Mở quyền Đánh giá)
    delivery --> canceled : Giao thất bại / Hoàn đơn (Hoàn tồn kho)

    completed --> [*] : Trạng thái cuối (Khóa chỉnh sửa)
    canceled --> [*] : Trạng thái cuối (Chặn callback paid)
```

---

## 4. Sơ đồ Tuần tự (Sequence Diagram) — Luồng Thanh toán MoMo & Fallback VietQR

```mermaid
sequenceDiagram
    actor User as Khách hàng
    participant FE as Next.js Frontend
    participant BE as Express Backend
    participant DB as MongoDB Atlas
    participant MoMo as MoMo Sandbox API

    User->>FE: Chọn MoMo & bấm "Thanh toán ngay"
    FE->>BE: POST /api/v1/orders
    BE->>DB: Transaction: Trừ tồn kho + Áp Event/Coupon + Tạo Order
    DB-->>BE: Trả về Order (_id, totalAmount)
    BE-->>FE: 201 Created (Order)

    FE->>BE: POST /api/v1/payment/create/:orderId
    BE->>MoMo: POST /v2/gateway/api/create (HMAC-SHA256)

    alt MoMo hoạt động (200 OK)
        MoMo-->>BE: Trả về payUrl
        BE->>DB: Lưu paymentLink, payosOrderId
        BE-->>FE: 200 OK { paymentUrl }
        FE-->>User: Chuyển hướng sang cổng MoMo
    else MoMo bảo trì / bị chặn (403 / Timeout)
        MoMo-->>BE: 403 Forbidden
        BE-->>FE: 400 { code: "MOMO_UNAVAILABLE", fallbackAvailable: true }
        FE-->>User: Hiển thị Popup hỏi chuyển sang VietQR
        User->>FE: Bấm "Chuyển sang VietQR"
        FE->>BE: POST /api/v1/payment/create/:orderId { fallback: "vietqr" }
        BE->>DB: Cập nhật paymentMethod = "PAYOS", lưu qrCodeUrl
        BE-->>FE: 200 OK { qrCodeUrl, bank, transferContent }
        FE-->>User: Chuyển tới trang /payment/transfer/:orderId
    end
```

---

## 5. Sơ đồ Thực thể Liên kết Cốt lõi (Core ERD)

> **Lưu ý thiết kế dữ liệu (MongoDB Schema):** Quan hệ nhiều–nhiều giữa `BOOK` và `AUTHOR` được chuẩn hóa qua bảng trung gian `BOOK_AUTHOR`; chi tiết đơn hàng (`ORDER_DETAIL`) và chi tiết phiếu nhập (`SUPPLY_DETAIL`) tách thành collection riêng để phục vụ thống kê/truy vấn độc lập, trong khi giỏ hàng (`CART`) nhúng mảng `items` trực tiếp để tối ưu tốc độ đọc/ghi phiên mua sắm.

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ ADDRESS : has
    USER ||--o| CART : owns
    USER ||--o{ REVIEW : writes
    USER ||--o{ SUPPLY_RECEIPT : creates

    CATEGORY ||--o{ BOOK : contains
    PUBLISHER ||--o{ BOOK : publishes
    AUTHOR ||--o{ BOOK_AUTHOR : writes
    BOOK ||--o{ BOOK_AUTHOR : written_by

    BOOK }o--o{ CART : embedded_in_items
    BOOK ||--o{ ORDER_DETAIL : included_in
    ORDER ||--|{ ORDER_DETAIL : has
    BOOK ||--o{ REVIEW : receives
    ORDER ||--o{ REVIEW : verifies

    SUPPLIER ||--o{ SUPPLY_RECEIPT : supplies
    SUPPLY_RECEIPT ||--|{ SUPPLY_DETAIL : has
    BOOK ||--o{ SUPPLY_DETAIL : restocked_by

    EVENT }o--o{ BOOK : discounts_products
    EVENT }o--o{ CATEGORY : discounts_categories
    COUPON ||--o{ ORDER : applied_to
```
