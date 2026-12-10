# 📘 01. Mini SRS — Đặc tả Nghiệp vụ, User Stories, Acceptance Criteria & Business Rules

> **Dự án:** Super Book — Nền tảng Thương mại Điện tử Bán Sách  
> **Vai trò:** Business Analyst (BA)  
> **Phạm vi tài liệu:** Đặc tả 4 phân hệ nghiệp vụ trọng tâm đã được triển khai thực tế trên hệ thống ([Live Demo](https://ecommerce-1-rkc0.onrender.com)).  
> ⬅️ Quay lại [Hồ sơ BA (README_BA)](../README_BA.md) | 📐 Xem [Sơ đồ Nghiệp vụ](./02_DIAGRAMS.md) | 🧪 Xem [UAT Test Cases](./03_UAT_TEST_CASES.md) | 🎨 Xem [Wireframe Spec](./04_WIREFRAME_SPEC.md)

---

## 1. Tổng quan & Phân quyền Người dùng (Personas & RBAC)

| Vai trò (Persona) | Mô tả | Quyền hạn chính (RBAC) |
|---|---|---|
| **Guest (Khách vãng lai)** | Người dùng chưa đăng nhập (`guestSessionId`) | Xem danh mục/chi tiết sách, tìm kiếm/lọc, thêm/sửa/xóa giỏ hàng tạm, đăng ký/đăng nhập (tự động gộp giỏ hàng). |
| **Customer (Khách hàng)** | Tài khoản đã xác thực JWT (`role: user`) | Quản lý sổ địa chỉ, áp mã giảm giá, đặt hàng (COD / VietQR / VNPay / MoMo), hủy phiên thanh toán trực tuyến, đổi phương thức & thanh toán lại đơn `unpaid`/`failed`, theo dõi tiến trình đơn, viết đánh giá cho đơn `completed`. |
| **Admin (Quản trị viên)** | Quản trị vận hành (`role: admin`) | Toàn quyền Admin Dashboard: quản lý Sách, Danh mục, Tác giả, NXB, Nhà cung cấp, Phiếu nhập hàng, Sự kiện khuyến mại, Mã giảm giá, Đơn hàng, Kiểm duyệt Đánh giá, Thống kê doanh thu. |

---

## 2. User Stories & Acceptance Criteria (Chuẩn `Given – When – Then`)

### EPIC 1: Giỏ hàng, Đặt hàng & Thanh toán đa phương thức

#### US-01: Đồng bộ giỏ hàng Khách vãng lai & Thành viên
> **As a** Guest / Customer,  
> **I want** my shopping cart to persist across login and automatically reflect active promotional prices and product availability,  
> **So that** I never lose selected books or pay outdated prices.

**Acceptance Criteria (AC):**
- **AC-01.1 (Guest → Member Merge):**  
  - **Given** khách vãng lai đã thêm sách vào giỏ (`guestSessionId`),  
  - **When** khách đăng nhập vào tài khoản thành viên,  
  - **Then** hệ thống tự động gộp các sản phẩm từ giỏ tạm vào giỏ tài khoản và tính lại `totalQuantity`, `totalPrice`.
- **AC-01.2 (Soft-deleted Product Handling):**  
  - **Given** một cuốn sách trong giỏ hàng vừa bị Admin xóa mềm (`isDeleted = true`),  
  - **When** khách hàng mở giỏ hàng hoặc tiến hành thanh toán,  
  - **Then** hệ thống tự động loại bỏ sách đã xóa khỏi giỏ và cập nhật lại tổng tiền.
- **AC-01.3 (Price Consistency):**  
  - **Given** sách đang nằm trong sự kiện khuyến mại `active`,  
  - **When** hàm `syncCartPricing` chạy ở Giỏ hàng → Checkout → Tạo đơn (`OrderService`),  
  - **Then** đơn giá phải đồng nhất 100% theo `getEffectiveBookPrice()`.

---

#### US-02: Đặt hàng với Kiểm soát Tồn kho Tức thời (Atomic Stock) & 4 Phương thức Thanh toán
> **As a** Customer,  
> **I want** to place an order choosing between COD, VietQR Bank Transfer, VNPay, or MoMo Wallet with guaranteed stock availability,  
> **So that** my books are reserved immediately without overselling.

**Acceptance Criteria (AC):**
- **AC-02.1 (Atomic Inventory Deduction — MongoDB Transaction):**  
  - **Given** sách có tồn kho `quantity >= số lượng đặt`,  
  - **When** khách bấm **"Thanh toán ngay"** tại màn hình Checkout,  
  - **Then** hệ thống khởi tạo MongoDB Transaction: trừ tồn kho tức thời, tạo `Order` + `OrderDetail`, tăng `usedCount` của Coupon (nếu có), tự động lưu địa chỉ mới nếu chưa có trong sổ địa chỉ, sau đó `commitTransaction()`.
- **AC-02.2 (Insufficient Stock Rollback):**  
  - **Given** 1 trong các sách trong đơn không đủ tồn kho (`quantity < số lượng đặt`),  
  - **When** khách bấm **"Thanh toán ngay"**,  
  - **Then** toàn bộ Transaction bị `abortTransaction()`, không tạo đơn rác, không trừ kho sách khác, và hiển thị thông báo: `Sách "<tên sách>" không đủ hàng`.
- **AC-02.3 (4 Payment Methods):**  
  - **Given** khách đang ở màn hình Checkout,  
  - **When** chọn phương thức thanh toán:  
    - `COD`: Tạo đơn → chuyển thẳng tới `/orders/[id]` với thông báo đặt hàng thành công.  
    - `PAYOS` (VietQR): Tạo đơn → gọi `/api/v1/payment/create/:id` → chuyển tới `/payment/transfer/[id]` hiển thị mã QR động (`img.vietqr.io`) kèm nội dung `SUPERBOOK-<code>`.  
    - `VNPAY`: Tạo đơn → ký HMAC-SHA512 (v2.1.0, `UTC+7`) → chuyển hướng tới cổng VNPay Sandbox (`sandbox.vnpayment.vn`), nhận callback xác thực chữ ký tại `/vnpay-return` & `/vnpay-ipn`.  
    - `MOMO`: Tạo đơn → gọi MoMo Sandbox API ký HMAC-SHA256 → chuyển hướng tới `payUrl` của MoMo.

---

#### US-03: Xử lý Ngoại lệ Cổng MoMo Bảo trì (User-Confirmed Fallback) & Thanh toán lại
> **As a** Customer,  
> **I want** a clear option to switch to VietQR if MoMo is temporarily unavailable, and the ability to retry failed payments,  
> **So that** my checkout experience is never dead-ended by a third-party outage.

**Acceptance Criteria (AC):**
- **AC-03.1 (No Silent Redirect — User Consent Dialog):**  
  - **Given** khách chọn thanh toán MoMo nhưng cổng MoMo không khả dụng (VD: HTTP 403/5xx/timeout),  
  - **When** Backend trả về `code: "MOMO_UNAVAILABLE"` và `fallbackAvailable: true`,  
  - **Then** Frontend hiển thị hộp thoại xác nhận: *"Cổng MoMo đang tạm bảo trì. Bạn có muốn chuyển sang Chuyển khoản ngân hàng (VietQR)?"*  
    - Nếu khách chọn **"Chuyển sang VietQR"**: gửi `POST /payment/create/:id` kèm `{ fallback: "vietqr" }` → Backend chuyển `order.paymentMethod = "PAYOS"` và điều hướng tới `/payment/transfer/[id]`.  
    - Nếu khách chọn **"Để sau (Xem đơn hàng)"**: điều hướng tới `/orders/[id]` ở trạng thái `pending / unpaid`.
- **AC-03.2 (Canceled Order Callback Guard):**  
  - **Given** đơn hàng đã chuyển sang trạng thái `canceled`,  
  - **When** nhận được callback/IPN thanh toán thành công muộn từ cổng thanh toán (`MoMo` / `VNPay`),  
  - **Then** hệ thống từ chối chuyển sang `paid`, giữ nguyên trạng thái hủy và trả lý do `ORDER_CANCELED`.
- **AC-03.3 (Switch Payment Method & Retry for Unpaid/Failed Order):**  
  - **Given** đơn hàng có `paymentStatus` là `"unpaid"` hoặc `"failed"` và chưa bị hủy,  
  - **When** khách chọn phương thức thanh toán online khác (`VietQR` / `VNPay` / `MoMo`) trên trang chi tiết đơn và bấm "Thanh toán ngay" / "Thanh toán lại",  
  - **Then** Backend cập nhật `paymentMethod` mới, sinh mã giao dịch mới (`forceNewOrderId = true`) và điều hướng tới cổng thanh toán tương ứng.

---

### EPIC 2: Khuyến mại Đa tầng (Events) & Mã giảm giá (Coupons)

#### US-04: Quản lý Sự kiện Khuyến mại 3 Phạm vi & Tự động chọn Mức giảm Cao nhất
> **As an** Admin,  
> **I want** to create promotional events by Store-wide, Category, or Specific Books with automatic best-price calculation,  
> **So that** marketing campaigns are flexible and customers always receive the best applicable discount.

**Acceptance Criteria (AC):**
- **AC-04.1 (Scope Selection & Timezone Normalization):**  
  - **Given** Admin tạo hoặc sửa sự kiện (tên sự kiện `unique`, `discountPercent` từ `1–100%`, ngày hiệu lực chuẩn hóa `UTC+7` từ `00:00:00` đến `23:59:59.999`),  
  - **When** chọn `applyType`:  
    - `all`: áp dụng toàn bộ cửa hàng (`bookIds = []`, `categoryIds = []`).  
    - `categories`: lưu chính xác mảng `categoryIds` đã chọn (xóa rỗng `bookIds`).  
    - `products`: lưu chính xác mảng `bookIds` đã chọn (xóa rỗng `categoryIds`).
- **AC-04.2 (Conflict Resolution — Highest Discount Wins):**  
  - **Given** 1 cuốn sách cùng lúc thuộc Sự kiện A (`all`, giảm 10%) và Sự kiện B (`categories`, giảm 25%) đều đang `active` và trong hạn `startDate <= now <= endDate`,  
  - **When** hệ thống tính giá bán (`getBestEventForBook`),  
  - **Then** hệ thống tự động chọn mức giảm cao nhất (**25%**) và làm tròn xuống `Math.floor(price * (1 - 25/100))`.

---

#### US-05: Áp dụng Mã giảm giá (Coupon) tại Checkout
> **As a** Customer,  
> **I want** to apply a valid coupon code on top of my cart subtotal,  
> **So that** I can see the exact discount before confirming my order.

**Acceptance Criteria (AC):**
- **AC-05.1 (Validation Rules):**  
  - Hệ thống chuẩn hóa mã (`trim().toUpperCase()`) và kiểm tra lần lượt:
    1. Mã tồn tại và `isActive === true`.
    2. `startDate <= now <= endDate`.
    3. Nếu `usageLimit > 0`: phải thỏa `usedCount < usageLimit`.
    4. `subtotal >= minOrderValue`.
- **AC-05.2 (Discount Calculation & Cap):**  
  - Nếu `discountType === "percent"`: `discount = Math.floor(subtotal * discountValue / 100)`.  
  - Nếu `discountType === "fixed"`: `discount = Math.floor(discountValue)`.  
  - Nếu `maxDiscount > 0`: giới hạn `discount = Math.min(discount, maxDiscount)`. Tổng giảm giá không bao giờ vượt quá `subtotal` (`totalAmount = Math.max(0, subtotal - discount)`).

---

### EPIC 3: Quản lý Kho, Phiếu nhập hàng & Đánh giá Sản phẩm

#### US-06: Quản lý Phiếu nhập hàng (Supply Receipts)
> **As an** Admin,  
> **I want** to create, search, and approve supply receipts with edit-locking after processing,  
> **So that** book inventory quantities remain auditable and error-free.

**Acceptance Criteria (AC):**
- **AC-06.1 (Initial Status & Validation):** Phiếu nhập mới luôn khởi tạo ở trạng thái `pending`; mỗi dòng chi tiết phải có `quantity > 0` và `importPrice > 0`.
- **AC-06.2 (Edit Lock):** Chỉ cho phép chỉnh sửa phiếu khi `purchaseStatus === "pending"`; phiếu đã `completed` hoặc `canceled` bị khóa ở chế độ chỉ xem (read-only).
- **AC-06.3 (Search & Traceability):** Hỗ trợ tìm kiếm debounced (500ms) theo **tên nhà cung cấp** (`$regex`, không phân biệt hoa thường) hoặc **mã phiếu ObjectId 24 ký tự**; hiển thị đầy đủ ID 24 ký tự trên giao diện để Admin copy/tra cứu.

---

#### US-07: Đánh giá Sản phẩm (Reviews) & Kiểm duyệt
> **As a** Customer / Admin,  
> **I want** verified buyers to submit star ratings with images and Admins to moderate them,  
> **So that** product reviews are trustworthy and free of spam.

**Acceptance Criteria (AC):**
- **AC-07.1 (Verified Purchase Only):** Chỉ cho phép tạo đánh giá (`rating` từ `1` đến `5`, kèm ảnh upload Cloudinary) cho sách thuộc đơn hàng có `purchaseStatus === "completed"`.
- **AC-07.2 (Moderation Workflow):** Admin có thể chuyển trạng thái đánh giá giữa `pending`, `approved` (hiển thị công khai) và `hidden` (ẩn kèm `moderationNote`).

---

## 3. Bảng Quy tắc Nghiệp vụ & Xử lý Ngoại lệ (Business Rules & Edge Cases)

| Mã BR | Phân hệ | Quy tắc Nghiệp vụ / Ngoại lệ (Edge Case) | Cách hệ thống xử lý |
|---|---|---|---|
| **BR-01** | Đơn hàng | Chuyển trạng thái đơn hàng không hợp lệ (vd: `completed` → `canceled` hoặc `pending` → `completed`) | Chặn tuyệt đối qua bảng `validTransitions` trong `OrderService.js`, trả lỗi nghiệp vụ. |
| **BR-02** | Tồn kho | Hủy đơn hàng (do Admin hủy thủ công, hoặc tiến trình `autoCancelOrders` quét 30 giây/lần tự hủy các đơn **thanh toán trực tuyến `VietQR / VNPay / MoMo`** đang ở `pending` sau `20 phút` với `failed` hoặc `24 giờ` với `unpaid` — **loại trừ đơn `COD`**) | Tự động gọi `updateOrderService` trong MongoDB Transaction để hoàn lại (`$inc: { quantity: +item.quantity }`) toàn bộ số lượng sách. |
| **BR-03** | Tồn kho | 2 khách cùng đặt cuốn sách cuối cùng tại cùng thời điểm | Truy vấn nguyên tử `{ _id, quantity: { $gte: qty } }` trong Transaction → chỉ 1 người thành công, người còn lại nhận thông báo hết hàng. |
| **BR-04** | Khuyến mại | 1 sách nằm trong nhiều sự kiện `active` cùng lúc | Tự động áp **1 sự kiện có `%` giảm cao nhất** (không cộng dồn % để tránh lỗ). |
| **BR-05** | Mã giảm giá | Mã giảm giá `%` ra số tiền lớn hơn `maxDiscount` hoặc lớn hơn tổng đơn | Giới hạn tối đa bằng `Math.min(discount, maxDiscount, subtotal)`, đảm bảo `totalAmount >= 0`. |
| **BR-06** | Thanh toán | Cổng MoMo Sandbox bị lỗi `403` / bảo trì trên môi trường deploy | Trả `MOMO_UNAVAILABLE`, hiển thị popup cho khách chủ động chuyển sang **VietQR** thay vì báo lỗi kỹ thuật hoặc tự ý chuyển trang. |
| **BR-07** | Thanh toán | Đơn đã bị hủy (`canceled`) nhưng nhận callback thanh toán thành công muộn | Chặn cập nhật `paid`, ghi log cảnh báo và trả về trạng thái `FAILED` với mã `ORDER_CANCELED`. |
| **BR-08** | Giỏ hàng | Admin xóa mềm sách (`isDeleted`) khi sách đang nằm trong giỏ của khách | Tự động loại bỏ sản phẩm khỏi giỏ hàng và tính lại tổng tiền trước khi thanh toán. |
| **BR-09** | Phiếu nhập | Admin cố sửa phiếu nhập đã hoàn thành (`completed`) | Khóa chỉnh sửa ở cả giao diện (read-only) lẫn dịch vụ Backend để bảo toàn lịch sử nhập kho. |
| **BR-10** | Đánh giá | Khách chưa mua hàng hoặc đơn chưa `completed` cố gửi API đánh giá | Backend kiểm tra `ELIGIBLE_ORDER_STATUSES = ['completed']` và từ chối yêu cầu. |
