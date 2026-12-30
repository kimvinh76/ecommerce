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

Mô tả đầy đủ luồng xử lý từ lúc khách bấm **Thanh toán ngay** tại trang Checkout, kiểm tra và trừ tồn kho trong MongoDB Transaction, điều phối 4 phương thức thanh toán (`COD`, `VietQR`, `VNPay`, `MoMo`), xử lý hộp thoại khi MoMo bảo trì cũng như hai nhánh kết quả thành công (`/payment/return`) và thất bại/hủy (`/payment/cancel` -> đổi cổng thanh toán lại).

```mermaid
flowchart TD
    subgraph Customer["Khách hàng (Giao diện Web)"]
        A1["Chọn sách & vào trang Checkout"] --> A2["Nhập địa chỉ, áp mã giảm giá<br/>& chọn Phương thức thanh toán"]
        A2 --> A3["Bấm 'Thanh toán ngay'"]
        A4["Hộp thoại thông báo:<br/>MoMo bảo trì - Chuyển sang VietQR?"]
        A5["Trang Quét mã VietQR<br/>(/payment/transfer/id)"]
        A7["Trang Thành công (/payment/return)<br/>Hiển thị đúng phương thức thanh toán"]
        A8["Trang Thất bại (/payment/cancel)<br/>Nút 'Thanh toán lại'"]
        A6["Trang Chi tiết Đơn hàng (/orders/id)<br/>Cho phép đổi cổng nếu chưa thanh toán"]
    end

    subgraph System["Hệ thống Backend (Order & Payment Service)"]
        B1["Khởi tạo MongoDB Transaction"]
        B2{"Đủ tồn kho<br/>tất cả sách?"}
        B3["Trừ tồn kho tức thời,<br/>tính mức giảm sự kiện cao nhất,<br/>áp mã giảm giá & tạo Order"]
        B4["Hủy Transaction &<br/>báo tên sách thiếu hàng"]
        B5{"Phương thức<br/>thanh toán?"}
        B11["Tạo URL thanh toán VNPay<br/>(ký HMAC-SHA512)"]
        B6["Tạo giao dịch MoMo<br/>(ký HMAC-SHA256)"]
        B7{"Kết nối MoMo<br/>thành công?"}
        B8["Trả mã MOMO_UNAVAILABLE<br/>(fallbackAvailable = true)"]
        B9["Cập nhật paymentMethod = PAYOS<br/>& tạo thông tin mã VietQR"]
        B10["Cập nhật paymentStatus = paid<br/>& purchaseStatus = processing"]
        B12["Cập nhật paymentStatus = failed<br/>(Giữ đơn pending chờ thanh toán lại 20p)"]
    end

    subgraph Gateway["Cổng Thanh toán Bên thứ ba"]
        C1["Cổng VNPay / MoMo xử lý giao dịch<br/>& trả Return / IPN Callback"]
        C2["Dịch vụ img.vietqr.io<br/>tạo ảnh mã QR chuyển khoản"]
    end

    A3 --> B1 --> B2
    B2 -- "Không" --> B4 --> A1
    B2 -- "Có" --> B3 --> B5

    B5 -- "COD" --> A6
    B5 -- "PAYOS (VietQR)" --> B9 --> C2 --> A5
    B5 -- "VNPAY" --> B11 --> C1
    B5 -- "MOMO" --> B6 --> B7

    B7 -- "Có (200 OK)" --> C1
    B7 -- "Không (403 / Lỗi mạng)" --> B8 --> A4

    A4 -- "Đồng ý chuyển VietQR" --> B9
    A4 -- "Để sau" --> A6

    C1 -- "Giao dịch thành công" --> B10
    C1 -- "Khách hủy / Giao dịch lỗi" --> B12

    A5 -- "Bấm 'Tôi đã chuyển khoản'" --> B10
    A5 -- "Bấm 'Hủy thanh toán'" --> B12

    B10 --> A7 --> A6
    B12 --> A8 --> A6
```

---

## 3. Sơ đồ Chuyển Trạng thái Đơn hàng

Mô tả ma trận chuyển trạng thái hợp lệ (`validTransitions`) trong `OrderService.js` cùng cơ chế tự động hoàn lại tồn kho khi đơn chuyển sang `canceled`.

```mermaid
stateDiagram-v2
    [*] --> pending : Tạo đơn thành công - Đã trừ tồn kho trong Transaction

    pending --> processing : Thanh toán online thành công (paid) hoặc Admin duyệt đơn COD
    pending --> canceled : Admin hủy hoặc quá hạn thanh toán 20p / 24h - Hoàn lại tồn kho

    processing --> delivery : Admin bàn giao vận chuyển
    processing --> canceled : Admin hủy trước khi giao - Hoàn lại tồn kho

    delivery --> completed : Giao hàng thành công - Mở quyền đánh giá sách
    delivery --> canceled : Giao không thành công / hoàn đơn - Hoàn lại tồn kho

    completed --> [*] : Kết thúc - Khóa chuyển trạng thái
    canceled --> [*] : Kết thúc - Từ chối mọi callback thanh toán muộn
```

---

## 4. Sơ đồ Tuần tự (Sequence Diagram) - Luồng Thanh toán Trực tuyến (VNPay / MoMo / VietQR)

```mermaid
sequenceDiagram
    actor User as Khách hàng
    participant FE as Frontend (Next.js)
    participant BE as Backend (Express)
    participant DB as MongoDB
    participant GW as Cổng VNPay / MoMo

    User->>FE: Chọn phương thức online & bấm "Thanh toán ngay"
    FE->>BE: POST /api/v1/orders
    BE->>DB: Transaction - Trừ tồn kho + Áp khuyến mại + Lưu Order
    DB-->>BE: Trả về bản ghi Order (pending, unpaid)
    BE-->>FE: 201 Created (Order)

    FE->>BE: POST /api/v1/payment/create/:orderId

    alt Chọn cổng VNPay Sandbox
        BE->>BE: Ký chuỗi tham số HMAC-SHA512 (v2.1.0, UTC+7)
        BE->>DB: Lưu payosOrderId, paymentLink
        BE-->>FE: 200 OK (paymentUrl)
        FE-->>User: Chuyển hướng sang cổng VNPay
        GW->>BE: GET /api/v1/payment/vnpay-return (vnp_SecureHash)
        BE->>BE: Đối soát chữ ký HMAC-SHA512
        BE->>DB: Cập nhật paid + processing (hoặc failed nếu hủy)
        BE-->>FE: Redirect /payment/return (hoặc /payment/cancel) kèm method=VNPAY
    else Chọn cổng MoMo Sandbox (khi cổng khả dụng 200 OK)
        BE->>GW: POST /v2/gateway/api/create (HMAC-SHA256)
        GW-->>BE: 200 OK (payUrl)
        BE->>DB: Lưu payosOrderId, paymentLink
        BE-->>FE: 200 OK (paymentUrl)
        FE-->>User: Chuyển hướng sang cổng MoMo
        GW->>BE: GET /api/v1/payment/momo-return
        BE->>DB: Cập nhật paid + processing (hoặc failed)
        BE-->>FE: Redirect /payment/return (hoặc /payment/cancel) kèm method=MOMO
    else Chọn MoMo nhưng cổng bảo trì (403 Forbidden)
        BE->>GW: POST /v2/gateway/api/create
        GW-->>BE: 403 Forbidden
        BE-->>FE: 400 Bad Request (code = MOMO_UNAVAILABLE, fallbackAvailable = true)
        FE-->>User: Hiển thị hộp thoại hỏi ý kiến chuyển sang VietQR
        User->>FE: Xác nhận "Chuyển sang VietQR"
        FE->>BE: POST /api/v1/payment/create/:orderId (fallback = vietqr)
        BE->>DB: Đổi paymentMethod = PAYOS & sinh mã VietQR
        BE-->>FE: 200 OK (qrCodeUrl, bank, transferContent)
        FE-->>User: Mở trang /payment/transfer/:orderId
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

    USER {
        ObjectId _id PK
        string email
        string fullName
        string role
        boolean isLocked
    }
    BOOK {
        ObjectId _id PK
        ObjectId categoryId FK
        ObjectId publisherId FK
        string name
        number price
        number quantity
        boolean isDeleted
    }
    ORDER {
        ObjectId _id PK
        ObjectId customerId FK
        string purchaseStatus
        string paymentMethod
        string paymentStatus
        string couponCode
        number totalAmount
        number payosOrderId
    }
    ORDER_DETAIL {
        ObjectId _id PK
        ObjectId orderId FK
        ObjectId bookId FK
        number quantity
        number price
    }
    EVENT {
        ObjectId _id PK
        string name
        string applyType
        number discountPercent
        string status
        date startDate
        date endDate
    }
    COUPON {
        ObjectId _id PK
        string code
        string discountType
        number discountValue
        number minOrderValue
        number maxDiscount
        number usedCount
    }
    SUPPLY_RECEIPT {
        ObjectId _id PK
        ObjectId supplierId FK
        ObjectId adminId FK
        string purchaseStatus
        number totalAmount
    }
    REVIEW {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId bookId FK
        ObjectId orderId FK
        number rating
        string status
    }
```
