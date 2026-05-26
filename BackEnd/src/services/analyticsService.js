const UserStudyProgress = require("../models/UserStudyProgress");
const UserStreak = require("../models/UserStreak");
const { StudySession } = require("../models/StudySession");
const Course = require("../models/Course");
const Order = require("../models/Order");
const User = require("../models/User");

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

exports.getAdminAnalytics = async () => {
  const match = { status: "paid" };
  const [financials, growth, topCourses] = await Promise.all([
    aggregateFinancials(match),
    getGrowthStats(),
    aggregateTopCourses(match),
  ]);

  return {
    financials: {
      totalGrossRevenue: financials.totalGrossRevenue,
      totalPlatformFee: financials.totalPlatformFee,
      totalTeacherPayout: financials.totalTeacherRevenue,
      totalPaidOrders: financials.totalOrders,
    },
    growth,
    topCourses,
  };
};

exports.getTeacherAnalytics = async (teacherId) => {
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

  const match = { courseId: { $in: courseIds }, status: "paid" };
  const [financials, topCourses] = await Promise.all([
    aggregateFinancials(match),
    aggregateTopCourses(match),
  ]);

  return {
    financials,
    topCourses,
  };
};

exports.getPayoutReportData = async () => {
  const teachers = await aggregateTeachersFinancials();
  const summary = calculatePayoutSummary(teachers);

  return { summary, teachers };
};

/**
 * Helper: Aggregate teacher financial data using MongoDB pipeline
 */
const aggregateTeachersFinancials = async () => {
  return await User.aggregate([
    { $match: { role: "teacher" } },
    {
      $lookup: {
        from: "courses",
        localField: "_id",
        foreignField: "teacherId",
        as: "courses",
      },
    },
    {
      $lookup: {
        from: "orders",
        localField: "courses._id",
        foreignField: "courseId",
        as: "orders",
      },
    },
    {
      $addFields: {
        paidOrders: {
          $filter: {
            input: "$orders",
            as: "order",
            cond: { $eq: ["$$order.status", "paid"] },
          },
        },
      },
    },
    {
      $project: {
        teacherName: { $ifNull: ["$profile.fullName", "$username"] },
        teacherEmail: "$email",
        coursesCount: { $size: "$courses" },
        salesCount: { $size: "$paidOrders" },
        grossRevenue: { $sum: "$paidOrders.finalPrice" },
        platformFee: { $sum: "$paidOrders.platformFee" },
        netPayout: { $sum: "$paidOrders.teacherRevenue" },
      },
    },
  ]);
};

/**
 * Helper: Calculate total summary from teachers data
 */
const calculatePayoutSummary = (teachers) => {
  return teachers.reduce(
    (acc, t) => {
      acc.totalTeachers += 1;
      acc.totalSales += t.salesCount;
      acc.totalGrossRevenue += t.grossRevenue;
      acc.totalPlatformFee += t.platformFee;
      acc.totalNetPayout += t.netPayout;
      return acc;
    },
    {
      totalTeachers: 0,
      totalSales: 0,
      totalGrossRevenue: 0,
      totalPlatformFee: 0,
      totalNetPayout: 0,
    }
  );
};

/**
 * Helper: Aggregate financial stats from Orders
 */
const aggregateFinancials = async (matchCondition) => {
  const stats = await Order.aggregate([
    { $match: matchCondition },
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

  const result = stats[0] || {
    totalOrders: 0,
    totalGrossRevenue: 0,
    totalPlatformFee: 0,
    totalTeacherRevenue: 0,
  };
  delete result._id;
  return result;
};

/**
 * Helper: Aggregate top 5 courses based on sales
 */
const aggregateTopCourses = async (matchCondition, limit = 5) => {
  return await Order.aggregate([
    { $match: matchCondition },
    {
      $group: {
        _id: "$courseId",
        salesCount: { $sum: 1 },
        totalRevenue: { $sum: "$finalPrice" },
      },
    },
    { $sort: { salesCount: -1 } },
    { $limit: limit },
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
};

/**
 * Helper: Get user and course growth statistics
 */
const getGrowthStats = async () => {
  const [totalUsers, totalTeachers, totalCourses, publishedCourses] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "teacher" }),
    Course.countDocuments(),
    Course.countDocuments({ status: "published" }),
  ]);
  return {
    totalUsers,
    totalTeachers,
    totalCourses,
    publishedCourses,
  };
};

