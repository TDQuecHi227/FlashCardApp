const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Order = require("../models/Order");

const createOrder = async (userId, { courseId, paymentMethod }) => {
  try {
    // 1. Tìm khóa học (Course). Đảm bảo tồn tại và trạng thái phải là 'published'.
    const course = await Course.findById(courseId);
    if (!course) {
      const error = new Error("COURSE_NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }

    if (course.status !== "published") {
      const error = new Error("COURSE_NOT_PUBLISHED");
      error.statusCode = 400;
      throw error;
    }

    // 2. Kiểm tra xem học viên đã mua/sở hữu khóa học này chưa
    const existingEnrollment = await Enrollment.findOne({
      userId,
      courseId,
      status: "active",
    });

    if (existingEnrollment) {
      const error = new Error("Bạn đã sở hữu khóa học này rồi!");
      error.statusCode = 400;
      throw error;
    }

    // 3. Tính toán giá & Ăn chia doanh thu
    const originalPrice = course.price;
    const discountPrice = course.discountPrice;

    // finalPrice là discountPrice (nếu có), ngược lại là originalPrice
    const finalPrice = (discountPrice !== null && discountPrice !== undefined) ? discountPrice : originalPrice;

    const platformFee = finalPrice * 0.2; // 20% phí sàn giữ lại
    const teacherRevenue = finalPrice * 0.8; // 80% giáo viên sở hữu nhận được

    // 4. Tạo bản ghi Order với trạng thái ban đầu là 'pending'
    const newOrder = new Order({
      userId,
      courseId,
      originalPrice,
      discountPrice,
      finalPrice,
      platformFee,
      teacherRevenue,
      status: "pending",
      paymentMethod: paymentMethod || "vnpay",
    });

    await newOrder.save();

    // 5. Trả về bản ghi đơn hàng mới tạo
    return newOrder;
  } catch (error) {
    console.log("Error in orderService.createOrder: ", error);
    throw error;
  }
};
const processPayment = async (
  orderId,
  paymentStatus,
  transactionId = ""
) => {
  const order = await Order.findById(orderId);

  if (!order) {
    const error = new Error("ORDER_NOT_FOUND");
    error.statusCode = 404;
    throw error;
  }

  if (order.status === "paid") {
    return order;
  }

  if (paymentStatus !== "success") {
    if (order.status === "pending") {
      order.status = "failed";
      await order.save();
    }

    return order;
  }

  order.status = "paid";
  order.paidAt = new Date();
  order.paymentGatewayId = transactionId;

  await order.save();

  const existingEnrollment = await Enrollment.findOne({
    userId: order.userId,
    courseId: order.courseId,
    status: "active",
  });

  if (!existingEnrollment) {
    await Enrollment.create({
      userId: order.userId,
      courseId: order.courseId,
      orderId: order._id,
      status: "active",
    });

    await Course.findByIdAndUpdate(order.courseId, {
      $inc: {
        totalEnrollments: 1,
        totalRevenue: order.finalPrice,
      },
    });
  }

  return order;
};

const cancelPendingOrder = async (orderId, userId) => {
  try {
    const order = await Order.findOne({ _id: orderId, userId, status: "pending" });
    if (!order) {
      const error = new Error("ORDER_NOT_FOUND_OR_NOT_PENDING");
      error.statusCode = 404;
      throw error;
    }
    await Order.deleteOne({ _id: orderId });
    return { message: "Hủy đơn hàng thành công." };
  } catch (error) {
    console.log("Error in orderService.cancelPendingOrder: ", error);
    throw error;
  }
};

module.exports = {
  createOrder,
  processPayment,
  cancelPendingOrder,
};
