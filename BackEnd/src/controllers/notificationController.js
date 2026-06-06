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
    // 1. Lấy tất cả FCM token trong hệ thống
    const tokenRecords = await UserNotificationToken.find({});
    const fcmTokens = tokenRecords.map(record => record.fcmToken).filter(token => !!token);

    if (fcmTokens.length === 0) {
      return res.status(httpStatus.NOT_FOUND).json({
        message: "Không tìm thấy FCM Token nào trong hệ thống.",
      });
    }

    // 2. Lấy một từ ngẫu nhiên từ database
    const randomCards = await Card.aggregate([{ $sample: { size: 1 } }]);
    
    if (randomCards.length === 0) {
      return res.status(httpStatus.NOT_FOUND).json({
        message: "Không tìm thấy card nào trong hệ thống để gửi.",
      });
    }

    const randomCard = randomCards[0];

    // 3. Chuẩn bị thông báo
    const message = {
      tokens: fcmTokens,
      data: {
        word: randomCard.term,
        ipa: randomCard.pronunciation || "",
        meaning: randomCard.definitionVi || randomCard.definition,
      },
    };

    // 4. Gửi thông báo đến tất cả các token (Multicast)
    const response = await admin.messaging().sendEachForMulticast(message);

    return res.status(httpStatus.OK).json({
      success: true,
      message: `Đã gửi thông báo thành công tới ${response.successCount} thiết bị. Thất bại: ${response.failureCount}`,
      data: {
        word: randomCard.term,
        ipa: randomCard.pronunciation,
        meaning: randomCard.definitionVi || randomCard.definition,
      }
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
