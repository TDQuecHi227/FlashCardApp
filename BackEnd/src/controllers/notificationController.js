const notificationService = require("../services/notificationService");
const UserNotificationToken = require("../models/UserNotificationToken");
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
 * Send a test notification to a specific user
 */
const sendTestNotification = async (req, res) => {
  try {
    const { userId } = req.params;

    const tokenRecord = await UserNotificationToken.findOne({ userId });

    if (!tokenRecord) {
      return res.status(httpStatus.NOT_FOUND).json({
        message: "Không tìm thấy Token cho người dùng này.",
      });
    }

    const message = {
      token: tokenRecord.fcmToken,
      data: {
        word: "Persistent",
        ipa: "/pəˈsɪs.tənt/",
        meaning: "Kiên trì",
      },
    };

    await admin.messaging().send(message);

    return res.status(httpStatus.OK).json({
      success: true,
      message: "Thông báo test đã được gửi thành công.",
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
