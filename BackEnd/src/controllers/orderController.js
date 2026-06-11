const orderService = require("../services/orderService");
const httpStatus = require("http-status").status || require("http-status");

const createOrder = async (req, res) => {
  try {
    const userId = req.user.id; // Lấy từ authMiddleware (verifyToken)
    const { courseId, paymentMethod } = req.body;

    const order = await orderService.createOrder(userId, { courseId, paymentMethod });

    return res.status(httpStatus.CREATED || 201).json({
      message: "Tạo đơn hàng thành công",
      order,
    });
  } catch (error) {
    console.error("Error in orderController.createOrder:", error);

    // Map các lỗi từ Service thành thông báo tiếng Việt
    if (error.message === "COURSE_NOT_FOUND") {
      return res.status(httpStatus.NOT_FOUND || 404).json({ message: "Không tìm thấy khóa học." });
    }
    if (error.message === "COURSE_NOT_PUBLISHED") {
      return res.status(httpStatus.BAD_REQUEST || 400).json({ message: "Khóa học chưa được xuất bản." });
    }

    // Nếu là lỗi nghiệp vụ khác do mình tự throw (có kèm statusCode, vd: "Bạn đã sở hữu khóa học này rồi!")
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    // Mặc định lỗi 500
    return res.status(httpStatus.INTERNAL_SERVER_ERROR || 500).json({
      message: "Lỗi hệ thống khi tạo đơn hàng.",
      error: error.message,
    });
  }
};

module.exports = {
  createOrder,
};
