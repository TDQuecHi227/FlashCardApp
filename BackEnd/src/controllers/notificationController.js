const notificationService = require("../services/notificationService");
const UserNotificationToken = require("../models/UserNotificationToken");
const Card = require("../models/Card");
const admin = require("../config/firebase");
const httpStatus = require("http-status").status || require("http-status");

/**
 * Handle saving FCM token
 */
const saveFcmToken = async (req, res) => {
  try {
    const { userId, token } = req.body;
    await notificationService.saveFcmToken(userId, token);
    return res.status(httpStatus.OK).json({ 
      message: "Lưu FCM token thành công." 
    });
  } catch (error) {
    console.error("Save FCM Token Error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: "Lỗi khi lưu FCM token.",
      error: error.message,
    });
  }
};

/**
 * Send a test notification to all users who have a UserNotificationToken in the system
 */
const sendTestNotification = async (req, res) => {
  try {
    // 1. Lấy tất cả FCM token trong hệ thống (lọc trùng lặp)
    const tokenRecords = await UserNotificationToken.find({});
    const fcmTokens = [...new Set(tokenRecords.map(record => record.fcmToken).filter(token => !!token))];

    if (fcmTokens.length === 0) {
      return res.status(httpStatus.NOT_FOUND).json({
        message: "Không tìm thấy FCM Token nào trong hệ thống.",
      });
    }

    // 2. Chuẩn bị thông báo nhắc nhở học tập
    const message = {
      tokens: fcmTokens,
      notification: {
        title: "Nhắc nhở học tập",
        body: "Đến giờ ôn bài rồi! Bạn có một số từ vựng cần ôn tập hôm nay.",
      },
    };

    // 3. Gửi thông báo đến tất cả các token (Multicast)
    const response = await admin.messaging().sendEachForMulticast(message);

    return res.status(httpStatus.OK).json({
      success: true,
      message: `Đã gửi thông báo nhắc học thành công tới ${response.successCount} thiết bị. Thất bại: ${response.failureCount}`,
      data: message.notification
    });
  } catch (error) {
    console.error("Send Test Notification Error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: "Lỗi khi gửi thông báo test.",
      error: error.message,
    });
  }
};

module.exports = {
  saveFcmToken,
  sendTestNotification,
};
