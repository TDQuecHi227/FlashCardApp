const orderService = require("../services/orderService");
const paymentService = require("../services/paymentService");
const httpStatus = require("http-status").status || require("http-status");

const createOrder = async (req, res) => {
  try {
    const userId = req.user.id; // Lấy từ authMiddleware (verifyToken)
    const { courseId, paymentMethod } = req.body;

    const order = await orderService.createOrder(userId, { courseId, paymentMethod });

    let payUrl = "";
    if (paymentMethod === "momo") {
      payUrl = await paymentService.createMoMoUrl(order, req);
    } else if (paymentMethod === "vnpay") {
      payUrl = paymentService.createVNPayUrl(order, req);
    }

    return res.status(httpStatus.CREATED || 201).json({
      message: "Tạo đơn hàng thành công",
      order,
      payUrl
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

const handleVNPayReturn = async (req, res) => {
  try {
    const orderId = req.query.vnp_TxnRef;
    const responseCode = req.query.vnp_ResponseCode;
    const transactionId = req.query.vnp_TransactionNo;

    // Trong thực tế cần verify chữ ký (vnp_SecureHash) ở đây trước
    
    if (responseCode === "00") {
      await orderService.processPayment(orderId, "success", transactionId);
      // Chuyển hướng về Frontend báo thành công
      return res.redirect((process.env.FRONTEND_URL || "http://localhost:3000") + "/payment-success");
    } else {
      await orderService.processPayment(orderId, "failed", transactionId);
      return res.redirect((process.env.FRONTEND_URL || "http://localhost:3000") + "/payment-failed");
    }
  } catch (error) {
    console.error("Lỗi VNPay Return:", error);
    return res.redirect((process.env.FRONTEND_URL || "http://localhost:3000") + "/payment-failed");
  }
};

const handleMoMoIPN = async (req, res) => {
  try {
    // Trong thực tế cần verify chữ ký signature của MoMo
    const { orderId, resultCode, transId } = req.body;
    
    if (resultCode === 0) {
      await orderService.processPayment(orderId, "success", transId);
    } else {
      await orderService.processPayment(orderId, "failed", transId);
    }
    
    return res.status(200).json({ message: "Received IPN" });
  } catch (error) {
    console.error("Lỗi MoMo IPN:", error);
    return res.status(500).json({ message: "Error processing IPN" });
  }
};

module.exports = {
  createOrder,
  handleVNPayReturn,
  handleMoMoIPN
};
