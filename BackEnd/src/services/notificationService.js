const UserNotificationToken = require("../models/UserNotificationToken");

/**
 * Save or update FCM token for a user
 * @param {string} userId 
 * @param {string} token 
 * @returns {Promise}
 */
const saveFcmToken = async (userId, token) => {
  return await UserNotificationToken.findOneAndUpdate(
    { userId },
    { fcmToken: token },
    { upsert: true, new: true }
  );
};

module.exports = {
  saveFcmToken,
};
