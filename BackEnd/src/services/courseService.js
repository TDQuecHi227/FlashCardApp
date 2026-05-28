const Course = require("../models/Course.js");
const getAllCourses = async (page = 1, limit = 9, filters = {}) => {
  try {
    const skip = (page - 1) * limit;
    const query = { status: "published" };

    // Lọc theo từ khóa tìm kiếm (title)
    if (filters.search) {
      query.title = { $regex: filters.search, $options: "i" };
    }

    // Lọc theo danh mục
    if (filters.category && filters.category !== "All") {
      query.category = filters.category;
    }

    // Lọc theo cấp độ
    if (filters.level && filters.level !== "All") {
      query.level = filters.level;
    }

    // Lọc theo giá (Miễn phí/Có phí)
    if (filters.priceType === "free") {
      query.price = 0;
    } else if (filters.priceType === "paid") {
      query.price = { $gt: 0 };
    }

    // Sắp xếp
    let sortOption = { createdAt: -1 }; // Mặc định mới nhất
    if (filters.sortBy === "priceAsc") {
      sortOption = { price: 1 };
    } else if (filters.sortBy === "priceDesc") {
      sortOption = { price: -1 };
    } else if (filters.sortBy === "popular") {
      sortOption = { totalEnrollments: -1 };
    } else if (filters.sortBy === "rating") {
      sortOption = { averageRating: -1 };
    }

    const [courses, totalCourses] = await Promise.all([
      Course.find(query)
        .populate("teacherId", "username email")
        .skip(skip)
        .limit(limit)
        .sort(sortOption),
      Course.countDocuments(query),
    ]);

    return {
      courses,
      pagination: {
        totalItems: totalCourses,
        totalPages: Math.ceil(totalCourses / limit),
        currentPage: parseInt(page),
        limit: parseInt(limit),
      },
    };
  } catch (error) {
    console.log("Error in courseService.getAllCourses: ", error);
    throw error;
  }
};

const getCourseById = async (id) => {
  try {
    const course = await Course.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { returnDocument: "after" },
    ).populate("teacherId", "username email");
    return course;
  } catch (error) {
    console.log("Error in courseService.getCourseById: ", error);
    throw error;
  }
};

const createCourse = async (courseData, teacherId) => {
  try {
    const newCourse = new Course({
      ...courseData,
      teacherId,
      status: "draft",
    });
    await newCourse.save();
    return newCourse;
  } catch (error) {
    console.log("Error in courseService.createCourse: ", error);
    throw error;
  }
};

const submitCourseForApproval = async (courseId, userId) => {
  try {
    const course = await Course.findById(courseId);
    if (!course) {
      const err = new Error("COURSE_NOT_FOUND");
      err.statusCode = 404;
      throw err;
    }

    if (course.teacherId.toString() !== userId) {
      const err = new Error("FORBIDDEN");
      err.statusCode = 403;
      throw err;
    }

    course.status = "pending";
    await course.save();
    return course;
  } catch (error) {
    console.log("Error in courseService.submitCourseForApproval: ", error);
    throw error;
  }
};

const getPendingCourses = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;

    const [courses, totalItems] = await Promise.all([
      Course.find({ status: "pending" })
        .populate("teacherId", "username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Course.countDocuments({ status: "pending" }),
    ]);

    return {
      courses,
      pagination: {
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: parseInt(page),
        limit: parseInt(limit),
      },
    };
  } catch (error) {
    console.log("Error in courseService.getPendingCourses: ", error);
    throw error;
  }
};

const moderateCourse = async (courseId, moderationData) => {
  try {
    const course = await Course.findById(courseId);
    if (!course) {
      const err = new Error("COURSE_NOT_FOUND");
      err.statusCode = 404;
      throw err;
    }

    // Chỉ xử lý khóa học đang ở trạng thái pending
    if (course.status !== "pending") {
      const err = new Error("COURSE_NOT_PENDING");
      err.statusCode = 400;
      throw err;
    }

    course.status = moderationData.status;

    if (moderationData.status === "published") {
      course.publishedAt = new Date();
      course.reviewNote = ""; // xóa ghi chú từ chối cũ (nếu có)
    } else {
      // rejected
      course.reviewNote = moderationData.reviewNote || "";
    }

    await course.save();
    return course;
  } catch (error) {
    console.log("Error in courseService.moderateCourse: ", error);
    throw error;
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  submitCourseForApproval,
  getPendingCourses,
  moderateCourse,
};
