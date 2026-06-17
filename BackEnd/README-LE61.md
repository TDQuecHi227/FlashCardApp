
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
