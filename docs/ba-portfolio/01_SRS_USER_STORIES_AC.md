# 01. Đặc tả Yêu cầu Nghiệp vụ (Mini SRS)

- **Dự án:** Super Book - Hệ thống bán sách trực tuyến
- **Phạm vi:** Đặc tả phân quyền, User Story, tiêu chí nghiệm thu (AC) và quy tắc nghiệp vụ cho 4 nhóm chức năng chính đã triển khai trên hệ thống ([Demo trực tuyến](https://ecommerce-1-rkc0.onrender.com)).
- **Điều hướng:** [Hồ sơ BA](../README_BA.md) | [02. Sơ đồ nghiệp vụ](./02_DIAGRAMS.md) | [03. Kịch bản kiểm thử UAT](./03_UAT_TEST_CASES.md) | [04. Đặc tả giao diện](./04_WIREFRAME_SPEC.md)

---

## 1. Nhóm người dùng và Phân quyền (RBAC)

| Nhóm người dùng | Mô tả | Quyền hạn trong hệ thống |
|---|---|---|
| **Khách vãng lai** | Người dùng chưa đăng nhập (định danh qua `guestSessionId`) | Xem danh mục và chi tiết sách, tìm kiếm, lọc theo giá/thể loại, thêm/sửa/xóa sản phẩm trong giỏ hàng tạm, đăng ký và đăng nhập (tự động gộp giỏ hàng tạm vào tài khoản). |
| **Khách hàng** | Tài khoản đã đăng nhập xác thực JWT (`role: user`) | Quản lý sổ địa chỉ, áp mã giảm giá, đặt hàng (COD / VietQR / VNPay / MoMo), hủy phiên thanh toán trực tuyến, đổi phương thức và thanh toán lại cho đơn `unpaid` hoặc `failed`, theo dõi tiến trình đơn hàng, đánh giá sản phẩm cho đơn đã `completed`. |
| **Quản trị viên** | Tài khoản vận hành cửa hàng (`role: admin`) | Quản lý Sách, Danh mục, Tác giả, Nhà xuất bản, Nhà cung cấp, Phiếu nhập hàng, Sự kiện giảm giá, Mã giảm giá, xử lý/hủy Đơn hàng, kiểm duyệt Đánh giá và xem báo cáo Thống kê. |

---

## 2. Danh sách User Story và Tiêu chí Nghiệm thu (AC)

### Nhóm 1: Giỏ hàng, Đặt hàng và Thanh toán

#### US-01: Đồng bộ giỏ hàng giữa khách vãng lai và tài khoản thành viên
- **Mô tả:** Là khách hàng, tôi muốn các sản phẩm đã chọn khi chưa đăng nhập được gộp tự động vào giỏ hàng tài khoản sau khi đăng nhập, đồng thời giá bán và tình trạng sách luôn được cập nhật mới nhất để không phải chọn lại hay thanh toán sai giá.
- **Tiêu chí nghiệm thu:**
  - **AC-01.1 (Gộp giỏ hàng khi đăng nhập):** Khi khách vãng lai đã có sách trong giỏ tạm (`guestSessionId`) và thực hiện đăng nhập thành công, hệ thống gộp danh sách sách vào giỏ của tài khoản (cộng dồn số lượng nếu trùng đầu sách), xóa phiên giỏ tạm và tính lại `totalQuantity`, `totalPrice`.
  - **AC-01.2 (Loại bỏ sách đã bị xóa mềm):** Nếu một cuốn sách trong giỏ vừa bị Quản trị viên xóa mềm (`isDeleted = true`), khi khách tải lại Giỏ hàng hoặc vào trang Thanh toán, hệ thống tự động loại sách đó khỏi giỏ và tính lại tổng tiền.
  - **AC-01.3 (Đồng nhất giá khuyến mại):** Khi sách đang thuộc sự kiện giảm giá còn hiệu lực, hàm `syncCartPricing` và `getEffectiveBookPrice` phải trả về cùng một mức giá thống nhất ở cả trang Giỏ hàng, trang Thanh toán và khi tạo bản ghi `Order`.

---

#### US-02: Đặt hàng kiểm soát tồn kho tức thời và hỗ trợ 4 phương thức thanh toán
- **Mô tả:** Là khách hàng, tôi muốn đặt mua sách qua một trong 4 phương thức (COD, chuyển khoản VietQR, VNPay, ví MoMo) và được giữ hàng ngay khi đặt thành công để tránh tình trạng đặt xong mới báo hết sách.
- **Tiêu chí nghiệm thu:**
  - **AC-02.1 (Trừ tồn kho trong MongoDB Transaction):** Khi tất cả sách trong đơn đều đủ số lượng tồn (`quantity >= số lượng đặt`) và khách bấm **"Thanh toán ngay"**, hệ thống mở Transaction thực hiện đồng thời: trừ tồn kho từng sách, lưu `Order` và `OrderDetail`, tăng `usedCount` của mã giảm giá (nếu có), lưu địa chỉ nhận hàng mới vào sổ địa chỉ (nếu chưa có), sau đó xác nhận Transaction.
  - **AC-02.2 (Hủy giao dịch khi thiếu tồn kho):** Nếu bất kỳ cuốn sách nào trong đơn có tồn kho nhỏ hơn số lượng đặt tại thời điểm bấm **"Thanh toán ngay"**, hệ thống hủy toàn bộ Transaction (`abortTransaction`), không tạo đơn hàng, giữ nguyên tồn kho các sách còn lại và trả thông báo: `Sách "<tên sách>" không đủ hàng`.
  - **AC-02.3 (Điều hướng theo phương thức thanh toán):**
    - `COD`: Tạo đơn ở trạng thái `pending / unpaid` và chuyển tới trang chi tiết đơn `/orders/[id]`.
    - `PAYOS` (Chuyển khoản VietQR): Tạo đơn, sinh mã QR động qua `img.vietqr.io` kèm nội dung `SUPERBOOK-<mã>` và chuyển tới `/payment/transfer/[id]`.
    - `VNPAY`: Tạo đơn, ký chuỗi tham số bằng `HMAC-SHA512` (chuẩn v2.1.0, múi giờ `UTC+7`), chuyển hướng sang cổng `sandbox.vnpayment.vn` và đối soát chữ ký khi nhận phản hồi tại `/vnpay-return` và `/vnpay-ipn`.
    - `MOMO`: Tạo đơn, ký `HMAC-SHA256` gọi API MoMo Sandbox và chuyển hướng khách sang đường dẫn `payUrl`.

---

#### US-03: Xử lý khi cổng MoMo bảo trì và đổi phương thức thanh toán lại
- **Mô tả:** Là khách hàng, tôi muốn được hỏi ý kiến chuyển sang chuyển khoản VietQR khi cổng MoMo tạm bảo trì, hoặc có thể tự chọn lại cổng thanh toán khác trong trang chi tiết đơn hàng để hoàn tất đơn mà không phải đặt lại từ đầu.
- **Tiêu chí nghiệm thu:**
  - **AC-03.1 (Hộp thoại xác nhận khi MoMo lỗi kết nối):** Khi khách chọn MoMo nhưng cổng MoMo không phản hồi hoặc trả lỗi `403`, Backend trả mã `MOMO_UNAVAILABLE` (`fallbackAvailable: true`). Giao diện hiển thị hộp thoại hỏi khách có muốn chuyển sang Chuyển khoản ngân hàng (VietQR) hay không (không tự ý đổi ngầm):
    - Nếu khách đồng ý: gửi `POST /payment/create/:id` với `{ fallback: "vietqr" }`, cập nhật `paymentMethod = "PAYOS"` và mở trang `/payment/transfer/[id]`.
    - Nếu khách bấm để sau / đóng: giữ đơn ở trạng thái `pending / unpaid` và mở trang `/orders/[id]`.
  - **AC-03.2 (Chặn callback thanh toán muộn cho đơn đã hủy):** Nếu đơn hàng đã ở trạng thái `canceled` nhưng hệ thống nhận được callback/IPN báo thanh toán thành công muộn từ cổng thanh toán (`MoMo` hoặc `VNPay`), hệ thống không cập nhật đơn sang `paid`, giữ nguyên trạng thái hủy và trả mã lý do `ORDER_CANCELED`.
  - **AC-03.3 (Đổi cổng và thanh toán lại):** Với đơn hàng trực tuyến đang ở `unpaid` hoặc `failed` và chưa bị hủy, khách có thể chọn lại một trong 3 cổng (`VietQR`, `VNPay`, `MoMo`) ngay trên trang `/orders/[id]` và bấm thanh toán lại; Backend cập nhật `paymentMethod` mới, cấp mã giao dịch mới và chuyển tới cổng tương ứng.

---

### Nhóm 2: Sự kiện Giảm giá và Mã giảm giá (Coupon)

#### US-04: Quản lý sự kiện giảm giá theo 3 phạm vi và tự chọn mức giảm tốt nhất
- **Mô tả:** Là quản trị viên, tôi muốn tạo sự kiện giảm giá theo toàn cửa hàng, theo danh mục hoặc theo từng đầu sách cụ thể; khi một cuốn sách thuộc nhiều sự kiện cùng lúc thì hệ thống tự chọn mức giảm cao nhất cho khách.
- **Tiêu chí nghiệm thu:**
  - **AC-04.1 (Phạm vi áp dụng và chuẩn hóa thời gian):** Tên sự kiện là duy nhất (`unique`), mức giảm `discountPercent` từ `1` đến `100%`, ngày bắt đầu và kết thúc được chuẩn hóa theo múi giờ Việt Nam (`UTC+7`, từ `00:00:00` đến `23:59:59.999`). Khi chọn `applyType`:
    - `all`: xóa rỗng `bookIds` và `categoryIds`, áp dụng toàn sàn.
    - `categories`: lưu danh sách `categoryIds` được chọn và xóa rỗng `bookIds`.
    - `products`: lưu danh sách `bookIds` được chọn và xóa rỗng `categoryIds`.
  - **AC-04.2 (Xử lý trùng nhiều sự kiện đang hoạt động):** Nếu một cuốn sách đồng thời thỏa điều kiện của nhiều sự kiện `active` trong hạn hiệu lực (ví dụ một sự kiện toàn sàn giảm 10% và một sự kiện theo sách giảm 25%), hàm `getBestEventForBook` chỉ áp dụng mức giảm cao nhất (25%), giá sau giảm làm tròn xuống `Math.floor(price * (1 - 25/100))`.

---

#### US-05: Kiểm tra và áp dụng mã giảm giá (Coupon) khi thanh toán
- **Mô tả:** Là khách hàng, tôi muốn nhập mã giảm giá tại trang Thanh toán và biết ngay số tiền được khấu trừ hoặc lý do mã không hợp lệ trước khi chốt đơn.
- **Tiêu chí nghiệm thu:**
  - **AC-05.1 (Thứ tự kiểm tra điều kiện):** Mã nhập vào được cắt khoảng trắng và đổi sang chữ in hoa (`trim().toUpperCase()`), kiểm tra lần lượt:
    1. Mã có tồn tại và đang bật (`isActive === true`).
    2. Thời điểm hiện tại nằm trong khoảng `startDate <= now <= endDate`.
    3. Nếu có giới hạn lượt dùng (`usageLimit > 0`) thì `usedCount < usageLimit`.
    4. Tạm tính đơn hàng đạt mức tối thiểu (`subtotal >= minOrderValue`).
  - **AC-05.2 (Tính mức giảm và giới hạn trần):**
    - Loại phần trăm (`discountType === "percent"`): `discount = Math.floor(subtotal * discountValue / 100)`.
    - Loại số tiền cố định (`discountType === "fixed"`): `discount = Math.floor(discountValue)`.
    - Nếu có cấu hình trần giảm tối đa (`maxDiscount > 0`), số tiền giảm không vượt quá `maxDiscount` và không vượt quá `subtotal` (`totalAmount = Math.max(0, subtotal - discount)`).

---

### Nhóm 3: Nhập kho và Đánh giá Sản phẩm

#### US-06: Quản lý phiếu nhập hàng và khóa sửa sau khi hoàn tất
- **Mô tả:** Là quản trị viên, tôi muốn tạo, tra cứu và xác nhận phiếu nhập sách từ nhà cung cấp, đồng thời khóa chỉnh sửa các phiếu đã hoàn tất hoặc đã hủy để số liệu tồn kho không bị sai lệch.
- **Tiêu chí nghiệm thu:**
  - **AC-06.1 (Khởi tạo và kiểm tra dữ liệu):** Phiếu nhập mới luôn bắt đầu ở trạng thái `pending`; mỗi dòng sách nhập bắt buộc có `quantity > 0` và `importPrice > 0`. Khi chuyển phiếu sang `completed`, tồn kho của từng đầu sách được cộng tăng tương ứng.
  - **AC-06.2 (Khóa chỉnh sửa):** Chỉ cho phép sửa chi tiết phiếu khi `purchaseStatus === "pending"`. Phiếu đã ở trạng thái `completed` hoặc `canceled` chuyển sang chế độ chỉ xem ở cả giao diện lẫn tầng xử lý Backend.
  - **AC-06.3 (Tra cứu phiếu nhập):** Hỗ trợ tìm kiếm có độ trễ 500ms (debounce) theo tên nhà cung cấp (không phân biệt hoa thường) hoặc khớp chính xác theo mã phiếu `ObjectId` 24 ký tự; bảng danh sách hiển thị đầy đủ mã 24 ký tự để tiện sao chép đối chiếu.

---

#### US-07: Đánh giá sách sau khi mua và kiểm duyệt đánh giá
- **Mô tả:** Là khách hàng đã nhận hàng thành công, tôi muốn gửi đánh giá số sao kèm hình ảnh thực tế cho sách đã mua; là quản trị viên, tôi muốn duyệt hoặc ẩn các đánh giá vi phạm trước khi hiển thị công khai.
- **Tiêu chí nghiệm thu:**
  - **AC-07.1 (Ràng buộc khách đã mua hàng):** Chỉ tài khoản có đơn hàng chứa cuốn sách đó ở trạng thái `purchaseStatus === "completed"` mới được phép gửi đánh giá (`rating` từ `1` đến `5`, tải tối đa 6 ảnh lên Cloudinary).
  - **AC-07.2 (Kiểm duyệt của Quản trị viên):** Quản trị viên có thể lọc và chuyển trạng thái đánh giá giữa `pending`, `approved` (hiển thị ngoài trang chi tiết sách) và `hidden` (ẩn khỏi trang sách kèm ghi chú lý do `moderationNote`).

---

## 3. Tổng hợp Quy tắc Nghiệp vụ và Xử lý Ngoại lệ

| Mã quy tắc | Phân hệ | Tình huống / Ràng buộc nghiệp vụ | Cách xử lý trong hệ thống |
|---|---|---|---|
| **BR-01** | Đơn hàng | Chuyển trạng thái đơn hàng sai trình tự (ví dụ từ `completed` sang `canceled`, hoặc từ `pending` nhảy thẳng lên `completed`) | Kiểm tra qua bảng `validTransitions` trong `OrderService.js`; ẩn tùy chọn trên giao diện Admin và từ chối yêu cầu ở API. |
| **BR-02** | Tồn kho | Hủy đơn hàng (do Admin hủy thủ công, hoặc tiến trình `autoCancelOrders` quét mỗi 30 giây tự hủy đơn trực tuyến `VietQR / VNPay / MoMo` đang ở `pending` sau 20 phút nếu `failed`, sau 24 giờ nếu `unpaid` - không áp dụng cho đơn `COD`) | Gọi `updateOrderService` trong MongoDB Transaction để cộng hoàn lại (`$inc: { quantity: +item.quantity }`) số lượng từng đầu sách vào kho. |
| **BR-03** | Tồn kho | Hai khách hàng cùng bấm đặt mua những cuốn cuối cùng trong kho tại cùng một thời điểm | Điều kiện trừ kho nguyên tử `{ _id, quantity: { $gte: qty } }` trong Transaction chỉ cho phép đơn đến trước thành công, đơn còn lại được rollback và báo thiếu hàng. |
| **BR-04** | Khuyến mại | Một cuốn sách nằm trong nhiều sự kiện giảm giá đang `active` cùng lúc | Chỉ áp dụng một sự kiện có phần trăm giảm giá cao nhất, không cộng dồn nhiều sự kiện. |
| **BR-05** | Mã giảm giá | Mức giảm theo phần trăm vượt quá `maxDiscount` hoặc số tiền giảm lớn hơn tổng tiền sách | Giới hạn mức giảm theo `Math.min(discount, maxDiscount, subtotal)`, đảm bảo tổng thanh toán không âm. |
| **BR-06** | Thanh toán | Cổng MoMo Sandbox trả lỗi `403` trên môi trường deploy Render | Trả mã lỗi `MOMO_UNAVAILABLE`, hiển thị hộp thoại để khách chọn chuyển sang VietQR hoặc quay về chi tiết đơn đổi cổng khác. |
| **BR-07** | Thanh toán | Đơn hàng đã bị hủy (`canceled`) nhưng nhận được callback/IPN báo thanh toán thành công đến muộn | Giữ nguyên trạng thái `canceled`, không chuyển sang `paid`, ghi nhận log cảnh báo và trả mã `ORDER_CANCELED`. |
| **BR-08** | Giỏ hàng | Quản trị viên xóa mềm sách (`isDeleted = true`) khi sách đang nằm trong giỏ của khách | Tự động lọc bỏ sản phẩm đã xóa khỏi giỏ hàng và cập nhật lại tổng tiền. |
| **BR-09** | Phiếu nhập | Quản trị viên mở phiếu nhập đã `completed` hoặc `canceled` để sửa số lượng/giá nhập | Giao diện khóa toàn bộ ô nhập (chỉ xem) và Backend chặn thao tác cập nhật để giữ nguyên lịch sử nhập kho. |
| **BR-10** | Đánh giá | Tài khoản chưa mua sách hoặc đơn hàng chưa ở trạng thái `completed` gọi API tạo đánh giá | Backend kiểm tra điều kiện `ELIGIBLE_ORDER_STATUSES = ['completed']` và từ chối lưu đánh giá. |
