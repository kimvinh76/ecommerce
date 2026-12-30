# 02. Bộ Sơ đồ Nghiệp vụ và Dữ liệu

- **Dự án:** Super Book - Hệ thống bán sách trực tuyến
- **Nội dung:** Sơ đồ Use Case tổng quan, sơ đồ luồng đặt hàng và thanh toán, sơ đồ chuyển trạng thái đơn hàng, sơ đồ tuần tự xử lý thanh toán và lược đồ dữ liệu cốt lõi (ERD).
- **Điều hướng:** [Hồ sơ BA](../README_BA.md) | [01. Đặc tả SRS](./01_SRS_USER_STORIES_AC.md) | [03. Kịch bản kiểm thử UAT](./03_UAT_TEST_CASES.md) | [04. Đặc tả giao diện](./04_WIREFRAME_SPEC.md)

---

## 1. Sơ đồ Use Case Tổng quan

```mermaid
flowchart LR
    Guest(["Khách vãng lai"])
    Customer(["Khách hàng"])
    Admin(["Quản trị viên"])

    subgraph Storefront["Phân hệ Khách hàng"]
        UC1["Xem sách, Tìm kiếm & Lọc"]
        UC2["Quản lý Giỏ hàng tạm"]
        UC3["Đăng ký / Đăng nhập<br/>& Gộp giỏ hàng"]
        UC4["Áp dụng Mã giảm giá"]
        UC5["Đặt hàng & Thanh toán<br/>(COD / VietQR / VNPay / MoMo)"]
        UC6["Theo dõi tiến trình đơn,<br/>Đổi phương thức & Thanh toán lại"]
        UC7["Đánh giá sách<br/>(Đơn đã hoàn thành)"]
    end

    subgraph AdminPortal["Phân hệ Quản trị"]
        UC8["Quản lý Sách, Danh mục,<br/>Tác giả, Nhà xuất bản"]
        UC9["Quản lý Sự kiện Giảm giá<br/>(Toàn sàn / Danh mục / Sách)"]
        UC10["Quản lý Mã giảm giá"]
        UC11["Quản lý Phiếu nhập &<br/>Nhà cung cấp"]
        UC12["Xử lý / Hủy Đơn hàng &<br/>Xem Báo cáo Thống kê"]
        UC13["Kiểm duyệt Đánh giá<br/>(Duyệt / Ẩn)"]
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

## 2. Sơ đồ Quy trình Đặt hàng và Thanh toán

Mô tả luồng xử lý từ bước khách bấm **Thanh toán ngay** tại trang Checkout, kiểm tra và trừ tồn kho trong MongoDB Transaction, áp dụng khuyến mại, điều phối 4 phương thức thanh toán (`COD`, `VietQR`, `VNPay`, `MoMo`) và xử lý hộp thoại xác nhận khi cổng MoMo không kết nối được.

```mermaid
flowchart TD
    subgraph Customer["Khách hàng (Giao diện Web)"]
        A1["Chọn sách & vào trang Checkout"] --> A2["Nhập địa chỉ, áp mã giảm giá<br/>& chọn Phương thức thanh toán"]
        A2 --> A3["Bấm 'Thanh toán ngay'"]
        A4["Hộp thoại thông báo:<br/>MoMo bảo trì - Chuyển sang VietQR?"]
        A5["Trang Quét mã VietQR<br/>& Bấm 'Tôi đã chuyển khoản'"]
        A7["Trang Kết quả (/payment/return)<br/>Hiển thị đúng phương thức thanh toán"]
        A6["Trang Chi tiết Đơn hàng (/orders/id)"]
    end

    subgraph System["Hệ thống Backend (Order & Payment Service)"]
        B1["Khởi tạo MongoDB Transaction"]
        B2{"Đủ tồn kho<br/>tất cả sách?"}
        B3["Trừ tồn kho tức thời,<br/>tính mức giảm sự kiện cao nhất,<br/>áp mã giảm giá & tạo Order"]
        B4["Hủy Transaction &<br/>báo tên sách thiếu hàng"]
        B5{"Phương thức<br/>thanh toán?"}
        B6["Tạo giao dịch MoMo<br/>(ký HMAC-SHA256)"]
        B7{"Kết nối MoMo<br/>thành công?"}
        B8["Trả mã MOMO_UNAVAILABLE<br/>fallbackAvailable: true"]
        B9["Cập nhật paymentMethod = PAYOS<br/>& tạo thông tin mã VietQR"]
        B10["Cập nhật paymentStatus = paid<br/>& purchaseStatus = processing"]
    end

    subgraph Gateway["Cổng Thanh toán Bên thứ ba"]
        C1["Cổng MoMo / VNPay xử lý giao dịch<br/>& gọi Return / IPN Callback"]
        C2["Dịch vụ img.vietqr.io<br/>tạo ảnh mã QR chuyển khoản"]
    end

    A3 --> B1 --> B2
    B2 -- "Không" --> B4 --> A1
    B2 -- "Có" --> B3 --> B5

    B5 -- "COD" --> A6
    B5 -- "PAYOS (VietQR)" --> B9 --> C2 --> A5
    B5 -- "VNPAY" --> C1 --> B10 --> A7 --> A6
    B5 -- "MOMO" --> B6 --> B7

    B7 -- "Có (200 OK)" --> C1 --> B10
    B7 -- "Không (403 / Lỗi mạng)" --> B8 --> A4

    A4 -- "Đồng ý chuyển VietQR" --> B9
    A4 -- "Để sau" --> A6

    A5 -- "Xác nhận đã chuyển khoản" --> B10
```

---

## 3. Sơ đồ Chuyển Trạng thái Đơn hàng

Mô tả ma trận chuyển trạng thái hợp lệ (`validTransitions`) trong `OrderService.js` cùng cơ chế tự động hoàn lại tồn kho khi đơn chuyển sang `canceled`.

```mermaid
stateDiagram-v2
    [*] --> pending : Tạo đơn thành công (Đã trừ tồn kho trong Transaction)

    pending --> processing : Thanh toán online thành công (paid) hoặc Admin duyệt đơn COD
    pending --> canceled : Admin hủy hoặc quá hạn thanh toán 20p / 24h (Hoàn tồn kho)

    processing --> delivery : Admin chuyển giao vận chuyển
    processing --> canceled : Admin hủy trước khi giao (Hoàn tồn kho)

    delivery --> completed : Giao hàng thành công (Mở quyền đánh giá sách)
    delivery --> canceled : Giao không thành công / hoàn đơn (Hoàn tồn kho)

    completed --> [*] : Kết thúc (Khóa chuyển trạng thái)
    canceled --> [*] : Kết thúc (Từ chối mọi callback thanh toán muộn)
```

---

## 4. Sơ đồ Tuần tự (Sequence Diagram) - Luồng Thanh toán MoMo và Chuyển đổi sang VietQR

```mermaid
sequenceDiagram
    actor User as Khách hàng
    participant FE as Frontend (Next.js)
    participant BE as Backend (Express)
    participant DB as MongoDB
    participant MoMo as MoMo Sandbox API

    User->>FE: Chọn MoMo & bấm "Thanh toán ngay"
    FE->>BE: POST /api/v1/orders
    BE->>DB: Transaction: Trừ tồn kho + Áp khuyến mại + Lưu Order
    DB-->>BE: Trả về bản ghi Order
    BE-->>FE: 201 Created (Order)

    FE->>BE: POST /api/v1/payment/create/:orderId
    BE->>MoMo: POST /v2/gateway/api/create (HMAC-SHA256)

    alt Cổng MoMo phản hồi bình thường (200 OK)
        MoMo-->>BE: Trả về payUrl
        BE->>DB: Lưu paymentLink, payosOrderId
        BE-->>FE: 200 OK { paymentUrl }
        FE-->>User: Chuyển hướng sang cổng thanh toán MoMo
    else Cổng MoMo bảo trì hoặc chặn kết nối (403 / Timeout)
        MoMo-->>BE: 403 Forbidden
        BE-->>FE: 400 { code: "MOMO_UNAVAILABLE", fallbackAvailable: true }
        FE-->>User: Hiển thị hộp thoại hỏi ý kiến chuyển sang VietQR
        User->>FE: Bấm "Chuyển sang VietQR"
        FE->>BE: POST /api/v1/payment/create/:orderId { fallback: "vietqr" }
        BE->>DB: Cập nhật paymentMethod = "PAYOS", lưu qrCodeUrl
        BE-->>FE: 200 OK { qrCodeUrl, bank, transferContent }
        FE-->>User: Điều hướng tới /payment/transfer/:orderId
    end
```

---

## 5. Sơ đồ Thực thể Liên kết Cốt lõi (ERD)

**Ghi chú thiết kế trên MongoDB:** Quan hệ nhiều - nhiều giữa sách (`BOOK`) và tác giả (`AUTHOR`) được tách qua bảng trung gian `BOOK_AUTHOR`. Chi tiết đơn hàng (`ORDER_DETAIL`) và chi tiết phiếu nhập (`SUPPLY_DETAIL`) được lưu thành collection riêng để phục vụ truy vấn thống kê doanh thu/giá vốn, trong khi giỏ hàng (`CART`) nhúng trực tiếp mảng `items` bên trong document để tối ưu thao tác đọc/ghi trong phiên mua sắm.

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
