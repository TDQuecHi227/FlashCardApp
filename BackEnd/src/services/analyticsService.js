const UserStudyProgress = require("../models/UserStudyProgress");
const UserStreak = require("../models/UserStreak");
const { StudySession } = require("../models/StudySession");
const Course = require("../models/Course");
const Order = require("../models/Order");

exports.getUserAnalytics = async (userId) => {
  // Tổng hợp từ UserStudyProgress
  const progresses = await UserStudyProgress.find({ userId });
  let totalLearned = 0;
  let totalMemorized = 0;
  progresses.forEach(p => {
    totalLearned += p.totalLearned || 0;
    totalMemorized += p.totalMemorized || 0;
  });

  // Streak và Heatmap
  const streak = await UserStreak.findOne({ userId });
  const currentStreak = streak ? streak.currentStreak : 0;
  const longestStreak = streak ? streak.longestStreak : 0;
  const totalDaysStudied = streak ? streak.totalDaysStudied : 0;
  const studyHistory = streak ? streak.studyHistory : [];

  // Tỷ lệ chính xác
  const sessions = await StudySession.find({ userId, isCompleted: true });
  let totalCardsStudied = 0;
  let totalCorrectAnswers = 0;
  sessions.forEach(s => {
    totalCardsStudied += s.cardsStudied || 0;
    totalCorrectAnswers += s.correctAnswers || 0;
  });
  
  const accuracy = totalCardsStudied > 0 ? ((totalCorrectAnswers / totalCardsStudied) * 100).toFixed(2) : 0;

  // Dự đoán trình độ đơn giản
  let estimatedLevel = "A1";
  if (totalLearned > 2000) estimatedLevel = "C1";
  else if (totalLearned > 1000) estimatedLevel = "B2";
  else if (totalLearned > 500) estimatedLevel = "B1";
  else if (totalLearned > 200) estimatedLevel = "A2";

  return {
    overview: {
      totalLearned,
      totalMemorized,
      currentStreak,
      longestStreak,
      totalDaysStudied,
      accuracy: parseFloat(accuracy),
      estimatedLevel
    },
    studyHistory
  };
};

exports.getTeacherAnalytics = async (teacherId) => {
  // 1. Lấy danh sách _id của các khóa học thuộc về giáo viên này
  const courseIds = await Course.find({ teacherId }).distinct("_id");

  if (!courseIds || courseIds.length === 0) {
    return {
      financials: {
        totalOrders: 0,
        totalGrossRevenue: 0,
        totalPlatformFee: 0,
        totalTeacherRevenue: 0,
      },
      topCourses: [],
    };
  }

  // 2. Tổng hợp doanh thu từ các đơn hàng thành công (status: 'paid')
  const financialStats = await Order.aggregate([
    {
      $match: {
        courseId: { $in: courseIds },
        status: "paid",
      },
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalGrossRevenue: { $sum: "$finalPrice" },
        totalPlatformFee: { $sum: "$platformFee" },
        totalTeacherRevenue: { $sum: "$teacherRevenue" },
      },
    },
  ]);

  const financials = financialStats[0] || {
    totalOrders: 0,
    totalGrossRevenue: 0,
    totalPlatformFee: 0,
    totalTeacherRevenue: 0,
  };
  delete financials._id;

  // 3. Top 5 khóa học bán chạy nhất của giáo viên
  const topCourses = await Order.aggregate([
    {
      $match: {
        courseId: { $in: courseIds },
        status: "paid",
      },
    },
    {
      $group: {
        _id: "$courseId",
        salesCount: { $sum: 1 },
        totalRevenue: { $sum: "$finalPrice" },
      },
    },
    { $sort: { salesCount: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: "courses",
        localField: "_id",
        foreignField: "_id",
        as: "courseInfo",
      },
    },
    { $unwind: "$courseInfo" },
    {
      $project: {
        _id: 1,
        salesCount: 1,
        totalRevenue: 1,
        title: "$courseInfo.title",
        price: "$courseInfo.price",
        thumbnailUrl: "$courseInfo.thumbnailUrl",
      },
    },
  ]);

  return {
    financials,
    topCourses,
  };
};

