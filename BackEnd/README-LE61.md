
# Logic Nghiệp Vụ - Tạo Đơn Hàng & Xử Lý Thanh Toán

Tài liệu này giải thích chi tiết về quy trình logic khi một học viên tạo đơn hàng mua khóa học và xử lý phản hồi kết quả thanh toán từ cổng thanh toán VNPay.

---

## 1. Xác thực dữ liệu đầu vào (Validation)
Sử dụng Joi Schema (`orderCreateSchema` trong file `src/validations/validator.js`) để đảm bảo tính hợp lệ của dữ liệu:
- `courseId`: Bắt buộc, phải là định dạng ObjectId của MongoDB (kiểm tra bằng regex `^[0-9a-fA-F]{24}$`).
- `paymentMethod`: Tùy chọn, chỉ nhận giá trị `vnpay` (mặc định nếu không truyền là `vnpay`).

---

## 2. Quy trình Tạo Đơn Hàng (`orderService.createOrder`)

Quy trình `createOrder(userId, { courseId, paymentMethod })` trải qua các bước sau:

### Bước 2.1: Kiểm tra khóa học
- Dùng `Course.findById(courseId)` để kiểm tra khóa học có tồn tại hay không.
- Nếu không tồn tại -> Lỗi 404 (`COURSE_NOT_FOUND`).
- Nếu trạng thái khóa học khác `published` -> Lỗi 400 (`COURSE_NOT_PUBLISHED`). (Chỉ có thể mua các khóa đã được admin phê duyệt và publish).

### Bước 2.2: Kiểm tra quyền sở hữu khóa học
- Truy vấn bảng `Enrollment` xem đã tồn tại cặp (`userId`, `courseId`) với trạng thái `active` chưa.
- Nếu có -> Ném ra lỗi 400 Bad Request với thông báo: *"Bạn đã sở hữu khóa học này rồi!"*. Mục đích để tránh việc học viên mua nhầm lại khóa học mình đã mua và đang có quyền truy cập.

### Bước 2.3: Tính toán giá trị & Ăn chia doanh thu
Lấy giá snapshot tại thời điểm mua để đưa vào `Order` (điều này đảm bảo nếu khóa học tăng giá sau này, đơn hàng cũ vẫn giữ đúng giá trị đã mua):
- `originalPrice` = `course.price`
- `discountPrice` = `course.discountPrice`
- `finalPrice` = `discountPrice` nếu có (khác null/undefined), ngược lại bằng `originalPrice`
- `platformFee` = `finalPrice * 0.2` (Nền tảng thu 20% phí giao dịch)
- `teacherRevenue` = `finalPrice * 0.8` (Giáo viên nhận 80% phần còn lại)

### Bước 2.4: Tạo và lưu trữ bản ghi Order
- Khởi tạo 1 đối tượng `Order` mới dựa trên các thông số đã tính toán bên trên.
- Đặt trạng thái ban đầu của hóa đơn là `pending` (Chờ thanh toán).
- Thiết lập phương thức thanh toán `paymentMethod` tương ứng.
- Lưu trữ vào cơ sở dữ liệu (`newOrder.save()`).

### Bước 2.5: Phản hồi
- Trả về bản ghi `Order` mới tạo với đầy đủ thông tin về chi phí. Sau đó phía Controller sẽ dựa vào thông tin của order này (như `_id`, `finalPrice`) để gọi sang dịch vụ thanh toán VNPay tạo link thanh toán, trả về cho Frontend.

---

## 3. Quy trình Xử Lý Thanh Toán (`orderService.processPayment`)

Khi nhận phản hồi kết quả giao dịch từ cổng thanh toán (IPN hoặc Return URL), hệ thống chạy hàm `processPayment(orderId, paymentStatus, transactionId)` để cập nhật trạng thái hóa đơn:

### Bước 3.1: Kiểm tra đơn hàng
- Hệ thống thực hiện tìm kiếm đơn hàng bằng `Order.findById(orderId)`.
- Nếu không tìm thấy đơn hàng -> Trả về lỗi 404 (`ORDER_NOT_FOUND`).
- Nếu trạng thái của đơn hàng đã là `paid` -> Trả về lỗi 400 thông báo đơn hàng đã được xử lý từ trước để tránh cập nhật lặp lại.

### Bước 3.2: Trường hợp thanh toán THÀNH CÔNG (`paymentStatus === "success"`)
- Cập nhật trạng thái đơn hàng:
  - `order.status` = `"paid"` (Đã thanh toán)
  - `order.paidAt` = `new Date()` (Thời gian thanh toán)
  - `order.paymentGatewayId` = `transactionId` (Mã giao dịch từ VNPay)
- Tiến hành lưu trạng thái mới (`order.save()`).

### Bước 3.3: Trường hợp thanh toán THẤT BẠI (`paymentStatus !== "success"`)
- Cập nhật trạng thái đơn hàng:
  - `order.status` = `"failed"` (Thanh toán thất bại)
- Lưu trạng thái đơn hàng (`order.save()`).
- Ném ra lỗi 400 thông báo thanh toán không thành công.
# Logic Nghiệp Vụ - Tự động ghi danh (Auto Enrollment) sau thanh toán

Tài liệu này giải thích chi tiết về quy trình tự động ghi danh (Enrollment) cho học viên ngay sau khi thanh toán thành công khóa học.

## 1. Mục tiêu
Sau khi cổng thanh toán xác nhận giao dịch thành công và đơn hàng chuyển sang trạng thái đã thanh toán (`paid`), hệ thống tự động thực hiện ghi danh cho học viên:
- Tạo mới bản ghi ghi danh (`Enrollment`) ở trạng thái `active` để cấp quyền truy cập khóa học cho học viên.
- Cập nhật thống kê số lượng học viên (`totalEnrollments`) và doanh thu (`totalRevenue`) cho khóa học (`Course`).

---

## 2. Quy trình xử lý ghi danh (`orderService.processPayment`)

Khi trạng thái thanh toán là thành công (`paymentStatus === "success"`):

### Bước 2.1: Tự động ghi danh (`Enrollment`)
- Hệ thống thực hiện kiểm tra xem học viên đã được ghi danh khóa học này hay chưa bằng cách truy vấn bảng `Enrollment` với cặp giá trị (`userId`, `courseId`) ở trạng thái `"active"`:
  ```javascript
  const existingEnrollment = await Enrollment.findOne({
    userId: order.userId,
    courseId: order.courseId,
    status: "active",
  });
  ```
- Nếu **chưa tồn tại** bản ghi ghi danh `active`, hệ thống sẽ khởi tạo một bản ghi `Enrollment` mới:
  - `userId`: ID học viên mua khóa học (lấy từ đơn hàng).
  - `courseId`: ID khóa học được mua (lấy từ đơn hàng).
  - `orderId`: ID đơn hàng tương ứng.
  - `status`: `"active"` (cấp quyền truy cập học tập ngay lập tức).
- Thực hiện lưu bản ghi ghi danh mới vào cơ sở dữ liệu (`newEnrollment.save()`).

### Bước 2.2: Cập nhật thống kê Khóa học (`Course`)
- Tăng số lượng ghi danh của khóa học lên **1** (`totalEnrollments`).
- Cộng dồn giá thực tế của đơn hàng (`finalPrice`) vào tổng doanh thu của khóa học (`totalRevenue`).
- Sử dụng toán tử `$inc` của MongoDB để cập nhật atomic (nguyên tử) tránh tranh chấp dữ liệu:
  ```javascript
  await Course.findByIdAndUpdate(order.courseId, {
    $inc: {
      totalEnrollments: 1,
      totalRevenue: order.finalPrice,
    },
  });
  ```



POST /orders
      |
      v
Tạo Order (pending)
      |
      v
Trả về payUrl
      |
      v
Khách thanh toán

      +-------------------+
      |                   |
      v                   v
VNPay IPN          VNPay Return
      |                   |
      v                   v
Update DB          Redirect Frontend



### Thông tin test với VNPAY (Sandbox):
- Ngân hàng: NCB
- Số thẻ: 9704198526191432198
- Tên chủ thẻ: NGUYEN VAN A
- Ngày phát hành: 07/15
- Mật khẩu OTP: 123456


### Luồng xử lý logic:
Pha 1: Học viên tạo đơn hàng (Create Order)
Frontend gửi yêu cầu: Khi học viên nhấn nút "Mua khóa học", Frontend gửi request POST /api/v1/orders chứa courseId và paymentMethod: "vnpay" lên Backend.
Backend kiểm tra nghiệp vụ và lưu trữ:
Endpoint /orders định tuyến tới hàm createOrder trong 

orderController.js
.
Hệ thống kiểm tra khóa học có hợp lệ để bán không (trạng thái của Course phải là "published").
Kiểm tra học viên đã sở hữu khóa học này từ trước chưa bằng cách tìm kiếm bản ghi status: "active" trong bảng Enrollment. Nếu có sẽ báo lỗi ngay.
Lấy giá trị của khóa học tại thời điểm mua (finalPrice = discountPrice || originalPrice).
Phân chia doanh thu trên sổ sách: Tính toán platformFee (20%) và teacherRevenue (80%).
Tạo bản ghi đơn hàng mới trong Model 

Order
 với trạng thái mặc định là "pending".
Tạo link thanh toán:
Controller gọi hàm createVNPayUrl trong 

paymentService.js
 để ký mã hóa thông tin hóa đơn và tạo liên kết chuyển hướng thanh toán (payUrl).
Trả về thông tin đơn hàng và payUrl cho Frontend.
Pha 2: Thanh toán trên cổng VNPay
Frontend nhận phản hồi, ngay lập tức điều hướng (redirect) trình duyệt của học viên sang trang cổng thanh toán của VNPay (payUrl).
Học viên tiến hành quét mã QR ứng dụng ngân hàng hoặc nhập thông tin thẻ để thực hiện thanh toán số tiền đơn hàng.
Pha 3: Xử lý kết quả thanh toán & Tự động ghi danh (Auto Enrollment)
Sau khi học viên thao tác xong, VNPay sẽ chuyển hướng trình duyệt của người dùng quay trở lại đường dẫn callback của hệ thống: GET /api/v1/orders/vnpay_return.

Xác thực giao dịch:
Hàm handleVNPayReturn trong 

orderController.js
 nhận yêu cầu và gọi verifyVNPayReturn trong 

paymentService.js
 để so khớp chữ ký bảo mật (Secure Hash) chống chỉnh sửa dữ liệu.
Cập nhật trạng thái và Phân quyền:
Nếu kiểm tra thành công và mã phản hồi từ VNPay là "00" (Thành công):
Gọi processPayment trong 

orderService.js
 để chuyển trạng thái Order sang "paid".
Tự động tạo bản ghi ghi danh 

Enrollment
 mới ở trạng thái "active", chính thức cấp quyền cho học viên vào học.
Cập nhật số lượng học viên (totalEnrollments) và tổng doanh thu bán lẻ (totalRevenue) cho khóa học.
Cập nhật/tích lũy doanh thu của nền tảng (totalPlatformFee) và giáo viên (totalTeacherPayout) vào bảng thống kê 

Revenue
.
Nếu thanh toán thất bại hoặc hủy:
Cập nhật trạng thái Order sang "failed".
Pha 4: Trả kết quả về giao diện người dùng
Backend thực hiện chuyển hướng trình duyệt (redirect) về địa chỉ Frontend tương ứng cấu hình trong biến môi trường FRONTEND_URL (mặc định là http://localhost:5173):
Thành công: Redirect về /payment-success kèm theo các thông số giao dịch để hiển thị màn hình chúc mừng.
Thất bại: Redirect về /payment-failed để hiển thị thông báo lỗi và hướng dẫn thanh toán lại.


### Luồng xử lý code:
Pha 1: Tạo đơn hàng & Lấy Link thanh toán VNPay
1. API Route nhận yêu cầu:
Route: POST /api/v1/orders (được định nghĩa trong 

api.js
)
Controller: createOrder trong 

orderController.js
Lấy userId từ token (req.user.id).
Gọi orderService.createOrder(userId, { courseId, paymentMethod }) để xử lý logic tạo đơn.
2. Xử lý nghiệp vụ tại Service:
Hàm: createOrder trong 

orderService.js
Tìm kiếm khóa học qua Course.findById(courseId). Nếu không tồn tại hoặc chưa publish thì ném lỗi.
Kiểm tra xem học viên đã sở hữu chưa qua Enrollment.findOne({ userId, courseId, status: "active" }). Nếu đã sở hữu thì ném lỗi.
Tính toán giá bán (finalPrice = discountPrice || originalPrice), tính platformFee (20%) và teacherRevenue (80%).
Khởi tạo và lưu đơn hàng với trạng thái status: "pending" vào MongoDB.
3. Sinh URL thanh toán:
Quay lại 

orderController.js
:
Nếu paymentMethod === "vnpay", gọi paymentService.createVNPayUrl(order, req).
Hàm: createVNPayUrl trong 

paymentService.js
Tạo các tham số cần thiết theo quy chuẩn VNPay (như vnp_TxnRef là ID đơn hàng, vnp_Amount bằng finalPrice * 100 để quy ra đơn vị đồng, vnp_ReturnUrl, v.v.).
Sắp xếp các tham số theo bảng chữ cái.
Tạo chữ ký bảo mật HMAC-SHA512 bằng vnp_HashSecret.
Nối chữ ký bảo mật vào URL cơ sở để tạo link thanh toán đầy đủ (vnpUrl) và trả về cho Frontend.
Pha 2: Nhận kết quả thanh toán từ VNPay (Callback/Return)
Khi giao dịch trên cổng thanh toán kết thúc, VNPay sẽ chuyển hướng trình duyệt của học viên quay lại Backend.

1. Nhận yêu cầu phản hồi:
Route: GET /api/v1/orders/vnpay_return (được định nghĩa trong 

api.js
)
Controller: handleVNPayReturn trong 

orderController.js
Gọi paymentService.verifyVNPayReturn(vnpParams) để kiểm tra tính toàn vẹn của chữ ký bảo mật được gửi kèm trong URL (vnp_SecureHash).
Trích xuất các tham số: orderId (vnp_TxnRef), transactionId (vnp_TransactionNo), và mã trạng thái giao dịch (vnp_ResponseCode).
2. Cập nhật dữ liệu & Ghi danh học tập:
Nếu vnp_ResponseCode === "00" (Thanh toán thành công):
Gọi orderService.processPayment(orderId, "success", transactionId).
Nếu vnp_ResponseCode !== "00" (Thanh toán thất bại):
Gọi orderService.processPayment(orderId, "failed", transactionId).
Pha 3: Hàm cốt lõi xử lý trạng thái & doanh thu (orderService.processPayment)
Mọi logic ghi nhận thanh toán và phân quyền được xử lý trong hàm processPayment tại 

orderService.js
:

Kiểm tra trạng thái đơn hàng:
Tìm đơn hàng trong DB qua Order.findById(orderId).
Nếu trạng thái đơn hàng đã là "paid", bỏ qua để tránh xử lý trùng lặp.
Trường hợp thanh toán thất bại:
Cập nhật order.status = "failed", lưu lại đơn hàng và kết thúc.
Trường hợp thanh toán thành công:
Cập nhật order.status = "paid", order.paidAt = new Date(), order.paymentGatewayId = transactionId.
Lưu thay đổi đơn hàng: await order.save().
Cấp quyền ghi danh (Auto Enrollment):
Tìm kiếm bản ghi ghi danh hiện tại: Enrollment.findOne({ userId, courseId, status: "active" }).
Nếu chưa có, tạo bản ghi mới bằng Enrollment.create({ userId, courseId, orderId, status: "active" }).
Cập nhật số liệu khóa học:
Tăng số học viên ghi danh course.totalEnrollments += 1.
Cộng dồn doanh thu course.totalRevenue += order.finalPrice.
Cập nhật thống kê doanh thu hệ thống:
Gọi hàm updateRevenueStats(order, course) để cộng dồn doanh thu tích lũy ngày/tháng cho nền tảng (platform) và cho giáo viên (teacher) vào bảng Revenue.
Pha 4: Điều hướng người dùng về Client
Tại cuối hàm handleVNPayReturn trong 

orderController.js
:
Chuyển hướng trình duyệt của người dùng về giao diện Frontend (cấu hình trong FRONTEND_URL ở .env):
Thành công: Redirect về FRONTEND_URL/payment-success?courseId=...
Thất bại: Redirect về FRONTEND_URL/payment-failed?courseId=..