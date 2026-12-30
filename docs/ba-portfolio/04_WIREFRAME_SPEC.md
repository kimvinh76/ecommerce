# 04. Đặc tả Giao diện và Ghi chú Nghiệp vụ

- **Dự án:** Super Book - Hệ thống bán sách trực tuyến
- **Bản thiết kế giao diện trên Figma:** [Super Book - Giao diện Hệ thống (BA)](https://www.figma.com/design/grfy1Y07sX8PgbgrUKVeDz/Super-Book---Giao-di%E1%BB%87n-H%E1%BB%87-th%E1%BB%91ng--BA-?node-id=0-1&t=QtWAzR0PztmWu0CZ-1)
- **Nội dung:** Mô tả bố cục và quy tắc xử lý trên 4 màn hình nghiệp vụ trọng tâm.
- **Điều hướng:** [Hồ sơ BA](../README_BA.md) | [01. Đặc tả SRS](./01_SRS_USER_STORIES_AC.md) | [02. Sơ đồ nghiệp vụ](./02_DIAGRAMS.md) | [03. Kịch bản kiểm thử UAT](./03_UAT_TEST_CASES.md)

---

## Màn hình 1: Trang Thanh toán Đơn hàng (`/orders`)

### Bố cục hiển thị (2 cột: cột trái 65%, cột phải 35%)
- **Cột trái:**
  - **Khối Địa chỉ nhận hàng:** Cho phép chọn từ sổ địa chỉ đã lưu hoặc thêm địa chỉ mới (Họ tên, Số điện thoại, Địa chỉ chi tiết).
  - **Khối Chi tiết đơn hàng:** Hiển thị ảnh bìa, tên sách, số lượng, đơn giá đã áp mức giảm sự kiện cao nhất và thành tiền từng dòng.
- **Cột phải:**
  - **Khối Phương thức thanh toán (4 lựa chọn):**
    - Thanh toán khi nhận hàng (COD)
    - Chuyển khoản ngân hàng (VietQR)
    - Cổng thanh toán VNPay
    - Ví điện tử MoMo
  - **Khối Mã khuyến mãi và Tổng cộng:** Ô nhập mã giảm giá kèm nút `Áp dụng` / `Bỏ mã`, dòng Tạm tính, Vận chuyển, Giảm giá, **Tổng thanh toán** và nút chốt đơn **`Thanh toán ngay`**.

### Ghi chú quy tắc nghiệp vụ
1. **Kiểm tra địa chỉ:** Bắt buộc có đủ người nhận, số điện thoại và địa chỉ trước khi gửi form. Nếu khách nhập địa chỉ mới chưa có trong sổ, hệ thống tự lưu vào danh sách địa chỉ sau khi tạo đơn.
2. **Điều phối cổng thanh toán:** Mặc định chọn `COD`. Khi chọn `VNPAY`, hệ thống sinh URL thanh toán ký `HMAC-SHA512`. Khi chọn `MOMO` nhưng cổng không kết nối được (`MOMO_UNAVAILABLE`), giao diện mở **Hộp thoại 1B** để hỏi ý kiến khách thay vì tự chuyển trang.
3. **Kiểm tra mã giảm giá:** Chuẩn hóa chữ in hoa, đối chiếu thời hạn hiệu lực, số lượt dùng còn lại, giá trị đơn tối thiểu (`minOrderValue`) và giới hạn giảm tối đa (`maxDiscount`).
4. **Trừ tồn kho tức thời:** Khi bấm `Thanh toán ngay`, Backend mở MongoDB Transaction kiểm tra và trừ kho; nếu thiếu hàng thì hủy Transaction và báo rõ tên cuốn sách bị thiếu.

---

## Màn hình 1B: Hộp thoại Xác nhận khi Cổng MoMo Bảo trì

### Bố cục hiển thị (Cửa sổ thông báo giữa màn hình)
- **Tiêu đề:** `Cổng MoMo đang tạm bảo trì`
- **Nội dung:** *"Hiện không thể kết nối cổng thanh toán MoMo. Bạn có muốn chuyển đơn hàng này sang Chuyển khoản ngân hàng (VietQR) để thanh toán ngay không?"*
- **Nút thao tác:**
  - Nút xác nhận (xanh): **`Chuyển sang VietQR`**
  - Nút hủy (xám): **`Để sau (Xem đơn hàng)`** *(tại trang `/orders`)* hoặc **`Đóng`** *(khi thanh toán lại tại `/orders/[id]`)*

### Ghi chú quy tắc nghiệp vụ
1. **Khi bấm `Chuyển sang VietQR`:** Gọi `POST /api/v1/payment/create/:id` kèm `{ fallback: "vietqr" }`, cập nhật `paymentMethod` của đơn sang `PAYOS` và chuyển sang **Màn hình 2**.
2. **Khi bấm `Để sau (Xem đơn hàng)` / `Đóng`:** Giữ đơn hàng ở trạng thái `pending / unpaid` tại `/orders/[id]`; tại đây khách có thể chọn lại sang `VietQR` hoặc `VNPay` trong danh sách phương thức thanh toán để thanh toán sau.

---

## Màn hình 2: Trang Quét mã Chuyển khoản VietQR (`/payment/transfer/[id]`)

### Bố cục hiển thị (2 cột cân đối)
- **Cột trái:** Khung hiển thị ảnh **Mã QR chuyển khoản VietQR** (`320x320`) và lưu ý giữ đúng nội dung chuyển khoản.
- **Cột phải:**
  - Thông tin tài khoản thụ hưởng kèm nút sao chép từng dòng: Mã ngân hàng (`970422`), Số tài khoản, Chủ tài khoản, Số tiền thanh toán, Nội dung chuyển khoản (`SUPERBOOK-xxxxxx`).
  - Nút xác nhận (xanh): **`Tôi đã chuyển khoản`**
  - Nút hủy (viền đỏ): **`Hủy thanh toán`**

### Ghi chú quy tắc nghiệp vụ
1. **Tự động kiểm tra trạng thái đơn (10 giây/lần):** Định kỳ kiểm tra xem đơn có bị hủy quá hạn (`canceled`) hay không; nếu đơn đã hủy thì hiện cảnh báo đỏ và khóa cả hai nút thao tác.
2. **Nút `Tôi đã chuyển khoản`:** Gọi `PUT /api/v1/payment/confirm/:id`, chuyển đơn sang `paymentStatus = paid`, `purchaseStatus = processing` và điều hướng tới `/payment/return` hiển thị xác nhận thanh toán.
3. **Nút `Hủy thanh toán`:** Gọi `PUT /api/v1/payment/cancel/:id`, đánh dấu `paymentStatus = failed` và điều hướng tới `/payment/cancel` kèm nút **Thanh toán lại**.

---

## Màn hình 3: Quản trị Sự kiện Giảm giá (`/admin/events`)

### Bố cục hiển thị (Cửa sổ Tạo / Sửa Sự kiện)
- Các trường thông tin: Tên sự kiện (bắt buộc, không trùng), Mô tả, Phần trăm giảm giá (`1 - 100%`), Ngày bắt đầu, Ngày kết thúc.
- Ô chọn **Phạm vi áp dụng (`applyType`)**:
  - `all` (Toàn bộ cửa hàng): ẩn ô chọn danh sách con.
  - `categories` (Theo danh mục): hiển thị ô chọn nhiều Danh mục (`categoryIds`).
  - `products` (Theo sách cụ thể): hiển thị ô chọn nhiều Đầu sách (`bookIds`).

### Ghi chú quy tắc nghiệp vụ
1. **Làm sạch dữ liệu khi đổi phạm vi:** Khi sửa sự kiện từ phạm vi `products` sang `categories` (hoặc `all`), hệ thống tự xóa rỗng mảng không còn dùng (`bookIds = []`) để tránh áp nhầm khuyến mại cũ.
2. **Quy tắc chọn mức giảm cao nhất:** Nếu một cuốn sách nằm trong nhiều sự kiện đang `active`, hệ thống tự động lấy mức phần trăm giảm lớn nhất.

---

## Màn hình 4: Quản trị Phiếu nhập hàng (`/admin/supply-receipts`)

### Bố cục hiển thị
- Thanh công cụ phía trên: Bộ lọc trạng thái (`Tất cả / Chờ xử lý / Hoàn thành / Đã hủy`), ô tìm kiếm (*Tìm theo ID phiếu nhập hoặc tên nhà cung cấp*) và nút **`+ Thêm phiếu nhập`**.
- Bảng dữ liệu: Mã phiếu nhập (hiển thị đầy đủ 24 ký tự), Nhà cung cấp, Ngày nhập, Tổng tiền, Trạng thái và cột Thao tác (`Xem / Sửa / Duyệt / Hủy`).
- Thanh phân trang cuối bảng (5 phiếu mỗi trang).

### Ghi chú quy tắc nghiệp vụ
1. **Tìm kiếm có độ trễ 500ms:** Giảm số lần gọi API liên tục khi gõ phím; nếu chuỗi nhập vào khớp định dạng 24 ký tự Hex thì tìm chính xác theo `_id`, ngược lại tìm gần đúng theo tên Nhà cung cấp.
2. **Khóa sửa phiếu đã xử lý:** Khi phiếu đã chuyển sang `completed` hoặc `canceled`, cửa sổ chi tiết tự chuyển sang chế độ chỉ xem (`Xem thông tin phiếu nhập`), khóa toàn bộ ô số lượng/đơn giá nhập và ẩn nút Lưu.
