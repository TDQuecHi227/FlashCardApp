const cron = require("node-cron");
const CardProgress = require("../models/CardProgress");
const User = require("../models/User");
const emailService = require("../services/emailService");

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
        }
      }
      
      console.log(`Reminder job finished. Sent to ${sentCount} users.`);
    } catch (error) {
      console.error("Error in reminder job:", error);
    }
  });
};

module.exports = { startReminderJob };
