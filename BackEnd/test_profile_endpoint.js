const mongoose = require("mongoose");
const User = require("./src/models/User");
const authService = require("./src/services/authService");
const profileService = require("./src/services/profileService");
const { StudySession } = require("./src/models/StudySession");
const UserStreak = require("./src/models/UserStreak");
const CardProgress = require("./src/models/CardProgress");

const run = async () => {
  try {
    const mongoUri = "mongodb://nhom:123456HH@ac-asps0ef-shard-00-00.azhcist.mongodb.net:27017,ac-asps0ef-shard-00-01.azhcist.mongodb.net:27017,ac-asps0ef-shard-00-02.azhcist.mongodb.net:27017/learning_english?ssl=true&replicaSet=atlas-fm07rj-shard-0&authSource=admin&appName=FlashCard";
    await mongoose.connect(mongoUri);
    console.log("Connected successfully");

    const userObj = await User.findOne({ email: "minh.le@gmail.com" });
    const reqUser = { id: userObj._id, role: userObj.role };

    // Simulating profileController.getProfile:
    let user = await profileService.getUserProfile(reqUser.id);
    const streak = await UserStreak.findOne({ userId: reqUser.id });
    const totalLearned = await CardProgress.countDocuments({
      userId: reqUser.id,
      status: { $in: ["review", "memorized"] }
    });
    const totalMemorized = await CardProgress.countDocuments({
      userId: reqUser.id,
      status: "memorized"
    });
    const studyProgress = { totalLearned, totalMemorized };

    const buildProfileResponse = (user, streak, studyProgress) => ({
      userId: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      xp: user.xp || 0,
      profile: user.profile,
      streak: streak || {
        currentStreak: 0,
        longestStreak: 0,
        totalDaysStudied: 0,
        totalCardsAllTime: 0,
        studyHistory: []
      },
      studyProgress: studyProgress || {
        totalLearned: 0,
        totalMemorized: 0
      },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });

    const resp = buildProfileResponse(user, streak, studyProgress);
    console.log("SIMULATED RESPONSE:", JSON.stringify(resp, null, 2));

    mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
  }
};

run();
