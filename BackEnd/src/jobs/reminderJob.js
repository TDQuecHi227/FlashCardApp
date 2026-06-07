const cron = require("node-cron");
const CardProgress = require("../models/CardProgress");
const User = require("../models/User");
const emailService = require("../services/emailService");
const UserNotificationToken = require("../models/UserNotificationToken");
const admin = require("../config/firebase");

const startReminderJob = () => {
  // Chạy vào 8h00 sáng mỗi ngày
  cron.schedule("0 8 * * *", async () => {
    try {
      console.log("Running daily reminder job...");
      const now = new Date();
      
      // Tìm các user có từ vựng cần ôn hôm nay (nextReviewAt <= now)
      // Sử dụng aggregation để group theo userId và đếm số lượng
      const usersToRemind = await CardProgress.aggregate([
        { 
          $match: { 
            status: { $in: ["learning", "review"] },
            nextReviewAt: { $lte: now }
          }
        },
        { 
          $group: { 
            _id: "$userId", 
            count: { $sum: 1 } 
          }
        }
      ]);

      let sentCount = 0;
      let fcmTokensToNotify = [];
      for (const item of usersToRemind) {
        if (item.count > 0) {
          const user = await User.findById(item._id);
          if (user && user.email) {
            await emailService.sendReminderEmail(
              user.email, 
              user.profile?.fullName || user.username, 
              item.count
            );
            sentCount++;
          }

          // Lấy FCM token của user để gửi Push Notification
          const tokenDoc = await UserNotificationToken.findOne({ userId: item._id });
          if (tokenDoc && tokenDoc.fcmToken) {
            fcmTokensToNotify.push(tokenDoc.fcmToken);
          }
        }
      }

      // Gửi Push Notification (FCM) nếu có thiết bị
      const uniqueFcmTokens = [...new Set(fcmTokensToNotify)];
      if (uniqueFcmTokens.length > 0) {
        const message = {
          tokens: uniqueFcmTokens,
          notification: {
            title: "Nhắc nhở học tập",
            body: "Đến giờ ôn bài rồi! Bạn có một số từ vựng cần ôn tập hôm nay.",
          },
        };
        try {
          const response = await admin.messaging().sendEachForMulticast(message);
          console.log(`FCM reminder sent. Success: ${response.successCount}, Failure: ${response.failureCount}`);
        } catch (fcmError) {
          console.error("FCM Send Error:", fcmError);
        }
      }
      
      console.log(`Reminder job finished. Emails sent to ${sentCount} users.`);
    } catch (error) {
      console.error("Error in reminder job:", error);
    }
  });
};

module.exports = { startReminderJob };
