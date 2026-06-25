const httpStatus = require("http-status").status;
const courseService = require("../services/courseService.js");
const getAllCourses = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 9;
        const filters = {
            search: req.query.search || "",
            category: req.query.category || "All",
            priceType: req.query.priceType || "all",
            level: req.query.level || "All",
            sortBy: req.query.sortBy || "newest"
        };

        const courses = await courseService.getAllCourses(page, limit, filters);

        let coursesResult = courses.courses.map(c => c.toObject());
        
        if (req.user && req.user.id) {
            const Enrollment = require("../models/Enrollment");
            const userEnrollments = await Enrollment.find({
                userId: req.user.id,
                status: "active"
            });
            const enrolledCourseIds = new Set(userEnrollments.map(e => e.courseId.toString()));
            
            coursesResult = coursesResult.map(c => ({
                ...c,
                isEnrolled: enrolledCourseIds.has(c._id.toString())
            }));
        }

        return res.status(httpStatus.OK).json({
            courses: coursesResult,
            pagination: courses.pagination
        });
    }
    catch (error) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Error in fetching courses",
            error: error.message
        })
    }
}
const getCourseDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const course = await courseService.getCourseById(id);
        if (!course) {
            return res.status(httpStatus.NOT_FOUND).json({
                message: "Course not found"
            });
        }

        let isEnrolled = false;
        let enrollment = null;
        if (req.user && req.user.id) {
            const Enrollment = require("../models/Enrollment");
            enrollment = await Enrollment.findOne({
                userId: req.user.id,
                courseId: id,
                status: "active"
            });
            if (enrollment) {
                isEnrolled = true;
            }
        }

        return res.status(httpStatus.OK).json({
            ...course.toObject(),
            isEnrolled,
            enrollment
        });
    } catch (error) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Error in fetching course detail",
            error: error.message
        });
    }
};

const createCourse = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const newCourse = await courseService.createCourse(req.body, teacherId);
        return res.status(httpStatus.CREATED).json(newCourse);
    } catch (error) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Lỗi khi tạo khóa học.",
            error: error.message,
        });
    }
};

const submitCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const course = await courseService.submitCourseForApproval(id, userId);
        return res.status(httpStatus.OK).json({
            message: "Gửi yêu cầu phê duyệt thành công. Khóa học đang chờ admin xét duyệt.",
            course,
        });
    } catch (error) {
        if (error.message === "COURSE_NOT_FOUND") {
            return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy khóa học." });
        }
        if (error.message === "FORBIDDEN") {
            return res.status(httpStatus.FORBIDDEN).json({ message: "Bạn không có quyền gửi duyệt khóa học này." });
        }
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Lỗi khi gửi yêu cầu phê duyệt.",
            error: error.message,
        });
    }
};

const getPendingCourses = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const result = await courseService.getPendingCourses(page, limit);
        return res.status(httpStatus.OK).json(result);
    } catch (error) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Lỗi khi lấy danh sách khóa học chờ duyệt.",
            error: error.message,
        });
    }
};

const moderateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, reviewNote } = req.body;
        const course = await courseService.moderateCourse(id, { status, reviewNote });

        const message = status === "published"
            ? "Khóa học đã được phê duyệt và đăng bán thành công."
            : "Khóa học đã bị từ chối. Giáo viên sẽ nhận được phản hồi để chỉnh sửa.";

        return res.status(httpStatus.OK).json({ message, course });
    } catch (error) {
        if (error.message === "COURSE_NOT_FOUND") {
            return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy khóa học." });
        }
        if (error.message === "COURSE_NOT_PENDING") {
            return res.status(httpStatus.BAD_REQUEST).json({ message: "Chỉ có thể phê duyệt khóa học đang ở trạng thái 'pending'." });
        }
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Lỗi khi phê duyệt khóa học.",
            error: error.message,
        });
    }
};

const getMyCourses = async (req, res) => {
    try {
        const userId = req.user.id;
        const result = await courseService.getMyCourses(userId);
        return res.status(httpStatus.OK).json(result);
    } catch (error) {
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Lỗi khi lấy danh sách khóa học của bạn.",
            error: error.message,
        });
    }
};

const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const updatedCourse = await courseService.updateCourse(id, req.body, userId);
        return res.status(httpStatus.OK).json(updatedCourse);
    } catch (error) {
        if (error.message === "COURSE_NOT_FOUND") {
            return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy khóa học." });
        }
        if (error.message === "FORBIDDEN") {
            return res.status(httpStatus.FORBIDDEN).json({ message: "Bạn không có quyền chỉnh sửa khóa học này." });
        }
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Lỗi khi cập nhật khóa học.",
            error: error.message,
        });
    }
};

const completeLesson = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const enrollment = await courseService.completeLesson(id, userId);
        return res.status(httpStatus.OK).json({ 
            message: "Đã đánh dấu hoàn thành bài học", 
            progressPercent: enrollment.progressPercent 
        });
    } catch (error) {
        if (error.message === "ENROLLMENT_NOT_FOUND") {
            return res.status(httpStatus.NOT_FOUND).json({ message: "Bạn chưa đăng ký khóa học này." });
        }
        return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
            message: "Lỗi khi cập nhật tiến độ.",
            error: error.message,
        });
    }
};

const submitQuizAttempt = async (req, res) => {
    try {
        const { courseId, lessonId } = req.params;
        const { answers, score, passed } = req.body;
        
        const QuizAttempt = require("../models/QuizAttempt");
        const attempt = new QuizAttempt({
            userId: req.user.id,
            courseId,
            lessonId,
            answers,
            score,
            passed
        });
        await attempt.save();

        if (passed) {
            const Enrollment = require("../models/Enrollment");
            await Enrollment.updateOne(
                { userId: req.user.id, courseId, status: "active" },
                { $addToSet: { completedQuizzes: lessonId } }
            );
        }

        return res.status(200).json({ message: "Attempt submitted successfully", attempt });
    } catch (error) {
        return res.status(500).json({ message: "Error submitting attempt", error: error.message });
    }
}

const getQuizAttempts = async (req, res) => {
    try {
        const { courseId, lessonId } = req.params;
        const QuizAttempt = require("../models/QuizAttempt");
        
        const attempts = await QuizAttempt.find({
            userId: req.user.id,
            courseId,
            lessonId
        }).sort({ createdAt: -1 });

        return res.status(200).json({ attempts });
    } catch (error) {
        return res.status(500).json({ message: "Error fetching attempts", error: error.message });
    }
}

module.exports = {
    getAllCourses,
    getCourseDetail,
    createCourse,
    submitCourse,
    getPendingCourses,
    moderateCourse,
    getMyCourses,
    updateCourse,
    completeLesson,
    submitQuizAttempt,
    getQuizAttempts
}