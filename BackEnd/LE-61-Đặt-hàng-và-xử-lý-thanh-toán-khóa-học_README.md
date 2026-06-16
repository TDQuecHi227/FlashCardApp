# Logic Nghiệp Vụ - Tạo Đơn Hàng (Create Order)

Tài liệu này giải thích chi tiết về quy trình logic khi một học viên mua khóa học.

## 1. Xác thực dữ liệu đầu vào (Validation)
Sử dụng Joi Schema (`orderCreateSchema` trong file `src/validations/validator.js`) để đảm bảo tính hợp lệ của dữ liệu:
- `courseId`: Bắt buộc, phải là định dạng ObjectId của MongoDB (kiểm tra bằng regex `^[0-9a-fA-F]{24}$`).
- `paymentMethod`: Tùy chọn, chỉ nhận giá trị `momo` hoặc `vnpay`. Mặc định nếu không truyền là `momo`.

## 2. Xử lý nghiệp vụ (Service Layer - `src/services/orderService.js`)

Quy trình `createOrder(userId, { courseId, paymentMethod })` trải qua các bước sau:

### Bước 2.1: Kiểm tra khóa học
- Dùng `Course.findById(courseId)` để kiểm tra khóa học có tồn tại hay không.
- Nếu không tồn tại -> Lỗi 404 (COURSE_NOT_FOUND).
- Nếu trạng thái khóa học khác `published` -> Lỗi 400 (COURSE_NOT_PUBLISHED). (Chỉ có thể mua các khóa đã được admin phê duyệt và publish).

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
- Trả về bản ghi `Order` mới tạo với đầy đủ thông tin về chi phí. Sau đó phía Controller có thể dựa vào thông tin của order này (như `_id`, `finalPrice`) để gọi sang API của Cổng Thanh Toán (MoMo/VNPay) tạo link thanh toán, trả về cho Frontend.
