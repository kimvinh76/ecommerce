# 🧪 03. Bộ Kịch bản Kiểm thử Nghiệm thu (UAT Test Cases) & Báo cáo Lỗi Thực tế

> **Dự án:** Super Book — Nền tảng Thương mại Điện tử Bán Sách  
> **Môi trường kiểm thử:** Live Demo ([https://ecommerce-1-rkc0.onrender.com](https://ecommerce-1-rkc0.onrender.com)) & Local (MoMo Sandbox)  
> **Vai trò:** Business Analyst / UAT Verification  
> ⬅️ Quay lại [Hồ sơ BA (README_BA)](../README_BA.md) | 📘 Xem [SRS & AC](./01_SRS_USER_STORIES_AC.md) | 📐 Xem [Sơ đồ Nghiệp vụ](./02_DIAGRAMS.md)

---

## 1. Ma trận Kịch bản Kiểm thử UAT (27 Test Cases)

### A. Giỏ hàng, Đặt hàng & Thanh toán (COD / VietQR / VNPay / MoMo)

| TC ID | Loại | Kịch bản kiểm thử | Điều kiện đầu vào | Các bước thực hiện | Kết quả mong đợi (Expected Result) | Trạng thái | Minh chứng |
|---|---|---|---|---|---|---|---|
| **UAT-01** | Happy | Gộp giỏ hàng Khách vãng lai → Thành viên | Chưa đăng nhập, thêm 2 sách vào giỏ | Đăng nhập tài khoản user hợp lệ → mở Giỏ hàng | 2 sách từ giỏ tạm được gộp vào giỏ tài khoản, tổng số lượng & tổng tiền đúng. | `Pass` | — |
| **UAT-02** | Edge | Sách trong giỏ bị Admin xóa mềm (`isDeleted`) | Giỏ có sách A; Admin xóa sách A | Khách tải lại trang Giỏ hàng / vào Checkout | Sách A tự động bị loại khỏi giỏ, tổng tiền được tính lại chính xác. | `Pass` | — |
| **UAT-03** | Happy | Đặt hàng thành công với phương thức **COD** | Giỏ có sách còn tồn kho | Vào Checkout → điền địa chỉ → chọn **COD** → bấm "Đặt hàng" | Tạo đơn `pending / unpaid`, trừ tồn kho sách tương ứng, chuyển sang `/orders/[id]`. | `Pass` | — |
| **UAT-04** | Edge | Đặt hàng vượt quá số lượng tồn kho | Sách còn 2 cuốn; khách đặt 5 cuốn | Vào Checkout → bấm "Đặt hàng" | Transaction rollback, không tạo đơn, hiện lỗi *"Sách ... không đủ hàng"*, tồn kho giữ nguyên 2. | `Pass` | — |
| **UAT-05** | Happy | Đặt hàng bằng **Chuyển khoản ngân hàng (VietQR)** | Giỏ hợp lệ | Chọn **Chuyển khoản ngân hàng (VietQR)** → bấm "Đặt hàng" | Chuyển sang `/payment/transfer/[id]`, hiển thị rõ mã QR SVG, số tiền và nội dung `SUPERBOOK-xxx`. | `Pass` | [Checkout](./evidence/uat-05-checkout-3-methods-coupon.png) · [Trang VietQR](./evidence/uat-05-vietqr-page.png) |
| **UAT-06** | Happy | Xác nhận thanh toán trên trang VietQR | Đang ở `/payment/transfer/[id]` | Bấm nút **"Tôi đã chuyển khoản"** | Đơn chuyển sang `paymentStatus = paid`, `purchaseStatus = processing`, chuyển sang `/payment/return` hiển thị đúng phương thức **Chuyển khoản ngân hàng (VietQR)** và xem được chi tiết đơn. | `Pass` | [Đơn đã thanh toán](./evidence/uat-06-order-paid-detail.png) |
| **UAT-07** | Edge | Hủy thanh toán trên trang VietQR / cổng online | Đang ở `/payment/transfer/[id]` hoặc cổng VNPay/MoMo | Bấm nút **"Hủy thanh toán"** | Đơn chuyển `paymentStatus = failed`, chuyển về `/payment/cancel` hiển thị đúng tên phương thức kèm nút **Thanh toán lại** dẫn về `/orders/[id]` (banner *"Thanh toán chưa hoàn tất"*). | `Pass` | [Hủy thanh toán](./evidence/uat-07-payment-failed-banner.png) |
| **UAT-08** | Happy | Thanh toán **MoMo Sandbox** (Môi trường Local IP VN) | Chạy BE/FE local, cấu hình `.env` MoMo | Chọn **Ví điện tử MoMo** → bấm "Đặt hàng" | BE gọi MoMo nhận `200 OK`, chuyển hướng sang trang thanh toán MoMo Sandbox. | `Pass` | *(Kiểm thử Local)* |
| **UAT-09** | Edge | **MoMo bảo trì (403 trên Render)** → Khách đồng ý chuyển VietQR | Môi trường Render (MoMo trả 403) | Chọn **MoMo** → bấm "Đặt hàng" → bấm **"Chuyển sang VietQR"** trên Popup | Hiện popup hỏi ý kiến (không tự nhảy trang); sau khi đồng ý, đơn đổi sang `PAYOS` và mở trang mã QR. | `Pass` | [Popup MoMo](./evidence/uat-09-momo-fallback-popup.png) · [VietQR](./evidence/uat-05-vietqr-page.png) |
| **UAT-10** | Edge | **MoMo bảo trì (403)** → Khách bấm "Để sau" & đổi phương thức thanh toán lại | Môi trường Render (MoMo trả 403) | Chọn **MoMo** → bấm "Đặt hàng" → bấm **"Để sau"** → trên chi tiết đơn đổi sang **VietQR/VNPay** & bấm Thanh toán ngay | Điều hướng về `/orders/[id]` (`unpaid`), cho phép chọn lại phương thức thanh toán online khác và thanh toán thành công. | `Pass` | [Popup MoMo](./evidence/uat-09-momo-fallback-popup.png) · [Chờ thanh toán](./evidence/uat-10-pending-payment-banner.png) |
| **UAT-11** | Edge | Hủy đơn hàng ở trạng thái `processing` / `delivery` (hoặc tự hủy quá hạn 20p/24h) | Đơn có 3 cuốn sách A (tồn kho hiện tại = 7) | Admin chuyển đơn sang `canceled` hoặc job tự hủy quá hạn chạy | Đơn chuyển `canceled`, tồn kho sách A tự động cộng lại thành **10**. | `Pass` | — |
| **UAT-12** | Negative | Chuyển trạng thái đơn trái quy tắc (`completed` → `canceled`) | Đơn đã ở trạng thái `completed` | Gửi yêu cầu đổi trạng thái sang `canceled` | Hệ thống từ chối: *"Không thể chuyển từ completed sang canceled"*. | `Pass` | — |
| **UAT-27** | Happy | Thanh toán qua **Cổng VNPay Sandbox** (Thẻ test NCB) | Đã cấu hình `VNP_TMN_CODE`, `VNP_HASH_SECRET` | Chọn **Cổng thanh toán VNPay** → chọn ngân hàng **NCB** → nhập thẻ test & OTP `123456` | Xác thực chữ ký HMAC-SHA512 tại `/vnpay-return`, cập nhật `paid / processing` và chuyển về `/payment/return`. | `Pass` | — |

---

### B. Sự kiện Khuyến mại (Events) & Mã giảm giá (Coupons)

| TC ID | Loại | Kịch bản kiểm thử | Điều kiện đầu vào | Các bước thực hiện | Kết quả mong đợi (Expected Result) | Trạng thái | Minh chứng |
|---|---|---|---|---|---|---|---|
| **UAT-13** | Happy | Tạo sự kiện giảm giá theo **Sản phẩm cụ thể** (`products`) | Admin đăng nhập | Vào `/admin/events` → Tạo mới → chọn `products` + 2 sách → Lưu | DB lưu đúng mảng `bookIds` (2 phần tử), 2 sách hiển thị giá giảm ngoài Storefront. | `Pass` | [Admin](./evidence/uat-13-event-products-list.png) · [Modal](./evidence/uat-13-event-products-modal.png) · [Storefront](./evidence/uat-13-event-products-storefront.png) |
| **UAT-14** | Happy | Tạo sự kiện giảm giá theo **Danh mục** (`categories`) | Admin đăng nhập | Tạo mới → chọn `categories` + 1 danh mục → Lưu | DB lưu đúng mảng `categoryIds`, toàn bộ sách trong danh mục hiển thị giá giảm. | `Pass` | [Admin Modal](./evidence/uat-14-event-category-modal.png) · [Storefront](./evidence/uat-14-event-category-storefront.png) |
| **UAT-15** | Edge | 1 sách thuộc **2 sự kiện `active` cùng lúc** (10% và 25%) | Sách A nằm trong Event 1 (`all`, 10%) và Event 2 (`products`, 25%) | Xem trang sản phẩm, Giỏ hàng và Checkout | Hệ thống tự động áp **25%** (mức cao nhất), giá nhất quán từ trang sách → giỏ → đơn hàng. | `Pass` | [Event 25%](./evidence/uat-15-conflict-event-25pct.png) · [Event 10%](./evidence/uat-15-conflict-event-10pct.png) · [Chi tiết](./evidence/uat-15-conflict-product-detail.png) · [Giỏ](./evidence/uat-15-conflict-cart.png) · [Checkout](./evidence/uat-15-conflict-checkout.png) |
| **UAT-16** | Happy | Áp **Coupon** hợp lệ (`percent` có `maxDiscount`) | Coupon giảm 10% (`SUPER10`); Giỏ = 210.000đ | Nhập mã tại Checkout → bấm "Áp dụng" | Giảm đúng **21.000đ** (chặn bởi `maxDiscount` nếu vượt trần), tổng còn 189.000đ. | `Pass` | [Áp Coupon](./evidence/uat-05-checkout-3-methods-coupon.png) |
| **UAT-17** | Negative | Áp Coupon chưa đủ giá trị đơn tối thiểu | Coupon yêu cầu đơn >= 300.000đ; Giỏ = 150.000đ | Nhập mã tại Checkout → bấm "Áp dụng" | Từ chối áp mã, báo rõ *"Đơn hàng tối thiểu 300.000đ mới được áp mã"*. | `Pass` | — |
| **UAT-18** | Negative | Áp Coupon đã hết hạn hoặc hết lượt sử dụng | Coupon có `endDate < now` hoặc `usedCount >= usageLimit` | Nhập mã tại Checkout → bấm "Áp dụng" | Từ chối áp mã và hiển thị thông báo hết hạn / hết lượt sử dụng. | `Pass` | — |

---

### C. Phiếu nhập hàng (Supply Receipts), Đánh giá (Reviews) & Tìm kiếm Admin

| TC ID | Loại | Kịch bản kiểm thử | Điều kiện đầu vào | Các bước thực hiện | Kết quả mong đợi (Expected Result) | Trạng thái | Minh chứng |
|---|---|---|---|---|---|---|---|
| **UAT-19** | Happy | Load danh sách Nhà cung cấp khi tạo Phiếu nhập | Đã có ít nhất 1 Nhà cung cấp trong DB | Vào `/admin/supply-receipts` → bấm **"Thêm phiếu nhập mới"** → mở dropdown Nhà cung cấp | Dropdown hiển thị đầy đủ danh sách Nhà cung cấp, chọn và tạo phiếu thành công. | `Pass` | [Tạo phiếu nhập](./evidence/uat-19-receipt-create-supplier.png) |
| **UAT-20** | Happy | Phân trang Phiếu nhập hàng (nhiều hơn 5 phiếu) | DB có >= 6 phiếu nhập (`itemsPerPage = 5`) | Mở `/admin/supply-receipts` → bấm nút trang 2 | Hiển thị đúng tổng số bản ghi (`totalItems`) và chuyển sang trang 2 bình thường. | `Pass` | [Danh sách & Phân trang](./evidence/uat-20-receipt-list-pagination.png) |
| **UAT-21** | Edge | Tìm kiếm Phiếu nhập theo **ObjectId 24 ký tự** & **Tên NCC** | Đã có phiếu nhập trong DB | Copy mã 24 ký tự của phiếu → dán vào ô tìm kiếm (debounce 500ms) | Trả về chính xác 1 phiếu nhập khớp mã ID; tìm theo tên NCC trả về các phiếu của NCC đó. | `Pass` | [Tìm theo ID 24 ký tự](./evidence/uat-21-receipt-search-objectid.png) |
| **UAT-22** | Edge | Khóa chỉnh sửa phiếu nhập đã hoàn thành (`completed`) | Phiếu nhập đang ở trạng thái `completed` | Bấm xem chi tiết phiếu | Toàn bộ trường nhập bị khóa (read-only), không cho phép sửa số lượng hay giá nhập. | `Pass` | [Danh sách](./evidence/uat-22-receipt-completed-locked.png) · [Modal chỉ xem](./evidence/uat-22-receipt-readonly-modal.png) |
| **UAT-23** | Happy | Khách viết Đánh giá (kèm ảnh) cho đơn `completed` | Tài khoản có đơn hàng `completed` chứa sách X | Vào chi tiết đơn → đánh giá 5 sao + nội dung + upload ảnh | Lưu đánh giá thành công, ảnh tải lên Cloudinary, chờ Admin kiểm duyệt. | `Pass` | — |
| **UAT-24** | Negative | Khách cố đánh giá sách chưa mua / đơn chưa `completed` | Tài khoản chưa hoàn thành đơn chứa sách Y | Gọi API tạo đánh giá cho sách Y | Backend chặn và trả lỗi không đủ điều kiện đánh giá. | `Pass` | — |
| **UAT-25** | Happy | Admin kiểm duyệt Đánh giá (`approved` / `hidden`) | Có đánh giá ở trạng thái `pending` | Admin vào `/admin/reviews` → bấm Duyệt hoặc Ẩn kèm lý do | Trạng thái cập nhật tức thì; đánh giá `hidden` không còn hiển thị ngoài trang sản phẩm. | `Pass` | — |
| **UAT-26** | Happy | Redirect an toàn khi URL sản phẩm thiếu ID | Người dùng truy cập URL sản phẩm sai/thiếu ID | Gõ URL thiếu ID trên thanh địa chỉ | Hệ thống tự động chuyển hướng an toàn về trang chủ, không bị trắng trang (crash). | `Pass` | — |

---

## 2. Nhật ký Lỗi đã Ghi nhận và Khắc phục (Defect Log)

| Bug ID | Mức độ | Mô tả Lỗi (Issue) | Nguyên nhân gốc (Root Cause) | Cách khắc phục (Resolution) | Trạng thái |
|---|---|---|---|---|---|
| **BUG-01** | `Critical` | Tạo/sửa sự kiện giảm giá theo Sách hoặc Danh mục bị lưu thành mảng rỗng `[]`, ngoài giao diện không hiện giá giảm. | TypeScript interface ở FE thiếu trường `bookIds`/`categoryIds` khiến payload bị lọc mất trước khi gửi BE. | Bổ sung đầy đủ trường vào interface & payload tạo/cập nhật sự kiện; kiểm chứng lưu đúng trên MongoDB. | `Closed` |
| **BUG-02** | `High` | Modal "Thêm phiếu nhập mới" báo *"Không tìm thấy kết quả"* ở dropdown Nhà cung cấp. | `useSWR("/suppliers", supplierServices.getAllSuppliers)` tự truyền key `"/suppliers"` làm tham số `search` → gọi thành `GET /suppliers?search=/suppliers`. | Bọc arrow function `() => supplierServices.getAllSuppliers()` trong `supply-receipts/page.tsx`. | `Closed` |
| **BUG-03** | `Medium` | Trang Phiếu nhập hàng không bấm qua được trang 2 dù có nhiều hơn 5 phiếu. | BE (`ReceiptService.js`) trả `pagination.total`, trong khi FE đọc `pagination.totalItems` → luôn fallback về `receipts.length`. | Đồng bộ trả về cả `total` và `totalItems` ở BE và hỗ trợ fallback đọc cả 2 trường ở FE. | `Closed` |
| **BUG-04** | `High` | Thanh toán MoMo trên Render trả lỗi `403`, và ảnh fallback VietQR bị vỡ không hiển thị. | (1) `nginx` của MoMo Sandbox chặn IP datacenter Render Singapore (local IP VN vẫn `200 OK`). (2) `img.vietqr.io` redirect `.png` → `.svg` nên bị Next.js `<Image>` mặc định chặn. | Tách rõ 3 phương thức (`COD`, `VietQR`, `MoMo`), thêm popup xác nhận chuyển sang VietQR khi MoMo trả `MOMO_UNAVAILABLE`, và thêm `unoptimized` cho thẻ `<Image>` QR. | `Closed` |
| **BUG-05** | `High` | Sự kiện giảm giá tạo trong ngày hôm nay không áp dụng ngoài giao diện khách hàng. | (1) `EventService.js` gán cứng `status: 'upcoming'` dù ngày bắt đầu là hôm nay. (2) Server Render chạy múi giờ UTC khiến `endDate` dạng `YYYY-MM-DD` bị tính hết hạn từ 07:00 sáng giờ VN. | Chuẩn hóa múi giờ `Asia/Ho_Chi_Minh` (`UTC+7`) cho Event & Coupon (`00:00:00` → `23:59:59.999`) và tự động xác định trạng thái `active/upcoming/inactive` khi tạo sự kiện. | `Closed` |
| **BUG-06** | `Low` | Trang chủ thiếu nút dẫn vào danh mục toàn bộ sách (`/collections`), và link "Giới thiệu" trên Navbar bị 404 khi bấm từ trang con. | `Navbar.tsx` dùng đường dẫn tương đối `href="about"` thiếu dấu `/` và chưa gắn link `/collections`. | Sửa `href="/about"`, bổ sung mục **"Tất cả sách"** trên Navbar và nút **"Xem toàn bộ sách →"** trên Trang chủ. | `Closed` |
| **BUG-07** | `Medium` | Sau khi khách bấm **"Hủy thanh toán"** trên trang VietQR, trang chi tiết đơn vẫn hiện banner xanh *"Đặt hàng thành công!"*. | Banner đầu trang `/orders/[id]` hardcode trạng thái thành công mà không phân biệt `canceled`, `failed`, hay `unpaid` online. | Cập nhật banner hiển thị đúng theo trạng thái thực tế: *Đơn hàng đã bị hủy* (đỏ), *Thanh toán chưa hoàn tất* (cam, hướng dẫn thanh toán lại), *Chờ thanh toán* (xanh dương), và *Đặt hàng thành công* (xanh lá). | `Closed` |
| **BUG-08** | `High` | Job tự hủy đơn quá hạn (`autoCancelOrders.js`) không hoàn lại tồn kho và bỏ sót đơn `VNPAY`. | Job dùng `Order.updateMany` cập nhật thẳng `purchaseStatus = "canceled"` bỏ qua `updateOrderService`, và chỉ lọc `["MOMO", "PAYOS"]`. | Chuyển sang gọi `updateOrderService` trong Transaction cho từng đơn quá hạn (hoàn lại tồn kho chính xác) và bổ sung `"VNPAY"`. | `Closed` |
| **BUG-09** | `Medium` | Thanh toán qua **VNPay** thành công nhưng màn hình `/payment/return` vẫn hiển thị `Phương thức: MoMo`, đồng thời màn hình `/payment/cancel` thiếu thông tin phương thức và bị ẩn nút **Thanh toán lại** ([Ảnh lỗi thông báo](./evidence/bug-09-vnpay-wrong-momo-label.png)). | `payment/return/page.tsx` gán cứng chuỗi `"MoMo"`; controller redirect của VNPay/MoMo chưa truyền tham số `method` & `orderId`, và `confirmPaymentService` thiếu `"VNPAY"`. | Truyền đầy đủ `method` + `orderId` khi redirect ở cả MoMo, VNPay và VietQR; bổ sung `"VNPAY"` vào `confirmPaymentService` và đồng bộ nhãn tiếng Việt qua `formatPaymentMethod`. | `Closed` |
| **BUG-10** | `High` | Trang Thống kê Admin báo `Tổng đơn = 51` nhưng mục **Phương thức thanh toán** chỉ tính `38 giao dịch` (ẩn toàn bộ đơn `VNPAY` & `PAYOS`), và biểu đồ tròn **Trạng thái đơn hàng** chỉ cộng ra `50` đơn ([Ảnh lỗi thống kê](./evidence/bug-10-admin-stats-mismatch.png)). | `StatisticsService.js` chứa bộ lọc `.filter(m !== "vnpay" && m !== "payos")` từ phiên bản cũ, đồng thời API tổng quan chỉ đếm `completed`, `pending`, `canceled` mà bỏ sót đơn `processing` / `delivery` (trạng thái ngay sau khi thanh toán online thành công). | Gỡ bỏ bộ lọc ẩn `VNPAY`/`PAYOS`, cấu hình đầy đủ màu/nhãn các cổng trên `PaymentMethods.tsx`, và bổ sung nhóm **Đang xử lý / Đang giao** (`processing` + `delivery`) để tổng biểu đồ khớp 100% với `Tổng đơn`. | `Closed` |

---

### 📸 Bộ Ảnh Minh chứng Thực tế (`docs/ba-portfolio/evidence/`)
Toàn bộ **23 ảnh chụp màn hình thực tế** trên môi trường Live Demo (**21 ảnh nghiệm thu `Pass`** chuẩn hóa tên `uat-XX-*` + **2 ảnh tái hiện lỗi trước khi sửa `bug-09-*`, `bug-10-*`**) đã được đính kèm trực tiếp vào bảng UAT và Nhật ký Lỗi phía trên.
