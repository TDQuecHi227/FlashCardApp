const mongoose = require("mongoose");
const User = require("../models/User");
const UserStreak = require("../models/UserStreak");
const UserStudyProgress = require("../models/UserStudyProgress");

const profileFields = ["fullName", "avatarUrl", "bio", "phoneNumber", "learningGoal", "level"];

const normalizeProfilePayload = (payload) => {
  return profileFields.reduce((accumulator, field) => {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      const value = payload[field];
      accumulator[field] = typeof value === "string" ? value.trim() : value;
    }

    return accumulator;
  }, {});
};

const getUserProfile = async (userId) => {
  const [user, streak, progressSummary] = await Promise.all([
    User.findById(userId).select("username email role profile createdAt updatedAt"),
    UserStreak.findOne({ userId }),
    UserStudyProgress.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalLearned: { $sum: "$totalLearned" },
          totalMemorized: { $sum: "$totalMemorized" },
        },
      },
    ]),
  ]);

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const userObj = user.toObject();
  userObj.streak = streak || {
    currentStreak: 0,
    longestStreak: 0,
    totalDaysStudied: 0,
    totalCardsAllTime: 0,
  };

  userObj.studyProgress = progressSummary[0] || {
    totalLearned: 0,
    totalMemorized: 0,
  };

  return userObj;
};

const updateUserProfile = async (userId, payload) => {
  const profileData = normalizeProfilePayload(payload);

  if (Object.keys(profileData).length === 0) {
    throw new Error("NO_PROFILE_DATA");
  }

  // Chuyển đổi sang dot notation để tránh ghi đè toàn bộ object profile
  const updatePayload = {};
  for (const key in profileData) {
    updatePayload[`profile.${key}`] = profileData[key];
  }

  const user = await User.findByIdAndUpdate(userId, { $set: updatePayload }, { runValidators: true });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  return getUserProfile(userId);
};

module.exports = {
  getUserProfile,
  updateUserProfile,
};
