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
