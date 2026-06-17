const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");
const Course = require("../models/Course");
const FlashcardSet = require("../models/FlashcardSet");
const Card = require("../models/Card");
const Lesson = require("../models/Lesson");
const Enrollment = require("../models/Enrollment");
const Order = require("../models/Order");
const Revenue = require("../models/Revenue");
const { StudySession, SessionAnswer } = require("../models/StudySession");
const CardProgress = require("../models/CardProgress");
const UserStreak = require("../models/UserStreak");
const UserStudyProgress = require("../models/UserStudyProgress");
const connectDB = require("../config/configdb");

// IMPORT DỮ LIỆU TỪ FILE FLASHCARD_SEED_DATA.JS
const { allSets } = require("./flashcard_seed_data");

const seedAll = async () => {
  try {
    console.log("⏳ Bắt đầu kết nối Database...");
    await connectDB();

    // Xóa index cũ bị lỗi (nếu có)
    try { await Course.collection.dropIndex("slug_1"); } catch (e) { }

    console.log("🗑️ Đang xóa toàn bộ dữ liệu cũ...");
    await Promise.all([
      User.deleteMany(), Course.deleteMany(), FlashcardSet.deleteMany(),
      Card.deleteMany(), Lesson.deleteMany(), Enrollment.deleteMany(),
      Order.deleteMany(), Revenue.deleteMany(), StudySession.deleteMany(),
      SessionAnswer.deleteMany(), CardProgress.deleteMany(),
      UserStreak.deleteMany(), UserStudyProgress.deleteMany(),
    ]);

    // ═══════════════ 1. USERS ═══════════════
    const hashedPassword = await bcrypt.hash("123456", 10);
    const users = await User.insertMany([
      {
        username: "admin_system", email: "admin@flashlearn.vn", password: hashedPassword,
        role: "admin", isVerified: true,
        profile: { fullName: "Quản Trị Viên", bio: "Admin hệ thống FlashLearn" },
      },
      {
        username: "nguyenvanan", email: "an.nguyen@flashlearn.vn", password: hashedPassword,
        role: "teacher", isVerified: true,
        profile: { fullName: "Nguyễn Văn An", bio: "Giảng viên IELTS 8.0" },
        teacherProfile: { bio: "10 năm kinh nghiệm giảng dạy IELTS", expertise: ["IELTS", "Giao tiếp"], bankAccount: "1234567890", bankName: "Vietcombank", revenueShare: 0.7, isApproved: true },
      },
      {
        username: "tranthibich", email: "bich.tran@flashlearn.vn", password: hashedPassword,
        role: "teacher", isVerified: true,
        profile: { fullName: "Trần Thị Bích", bio: "Chuyên gia TOEIC 990" },
        teacherProfile: { bio: "Chuyên gia luyện thi TOEIC", expertise: ["TOEIC", "Ngữ pháp"], bankAccount: "0987654321", bankName: "Techcombank", revenueShare: 0.7, isApproved: true },
      },
      {
        username: "levanminh", email: "minh.le@gmail.com", password: hashedPassword,
        role: "user", isVerified: true,
        profile: { fullName: "Lê Văn Minh", bio: "Sinh viên năm 3 CNTT", phoneNumber: "0901234567", learningGoal: "TOEIC", level: "A2" },
      },
      {
        username: "phamthilan", email: "lan.pham@gmail.com", password: hashedPassword,
        role: "user", isVerified: true,
        profile: { fullName: "Phạm Thị Lan", bio: "Nhân viên văn phòng", phoneNumber: "0912345678", learningGoal: "Giao tiếp", level: "B1" },
      },
      {
        username: "hoangducnam", email: "nam.hoang@gmail.com", password: hashedPassword,
        role: "user", isVerified: true,
        profile: { fullName: "Hoàng Đức Nam", bio: "Kỹ sư phần mềm", phoneNumber: "0923456789", learningGoal: "Công việc", level: "B2" },
      },
    ]);
    const teachers = users.filter(u => u.role === "teacher");
    console.log(`✅ Seeded ${users.length} Users (1 admin, 2 teachers, 3 students)`);

    // ═══════════════ 2. COURSES (15 khóa) ═══════════════
    const now = new Date();
    const courses = await Course.insertMany([
      // --- Nhóm KHUYẾN MÃI (5 khóa) ---
      {
        teacherId: teachers[0]._id, title: "IELTS Speaking – Chinh phục Band 7.0",
        description: "Khóa học luyện Speaking IELTS từ cơ bản đến nâng cao, cam kết đầu ra Band 7.0.",
        category: "IELTS", level: "intermediate", tags: ["ielts", "speaking"],
        price: 1200000, discountPrice: 599000, status: "published",
        totalEnrollments: 25, averageRating: 4.8, totalRatings: 12, views: 240,
        publishedAt: new Date(now.getTime() - 30 * 86400000),
        createdAt: new Date(now.getTime() - 30 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[1]._id, title: "TOEIC Listening – Từ 400 lên 700+",
        description: "Phương pháp nghe hiểu TOEIC hiệu quả, tăng 300 điểm chỉ trong 2 tháng.",
        category: "TOEIC", level: "beginner", tags: ["toeic", "listening"],
        price: 800000, discountPrice: 399000, status: "published",
        totalEnrollments: 40, averageRating: 4.6, totalRatings: 18, views: 310,
        publishedAt: new Date(now.getTime() - 25 * 86400000),
        createdAt: new Date(now.getTime() - 25 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[0]._id, title: "Tiếng Anh Giao Tiếp Cho Người Đi Làm",
        description: "Học giao tiếp thực tế qua các tình huống công sở chuyên nghiệp.",
        category: "Giao tiếp", level: "intermediate", tags: ["giao-tiep", "work"],
        price: 1500000, discountPrice: 799000, status: "published",
        totalEnrollments: 18, averageRating: 4.7, totalRatings: 9, views: 185,
        publishedAt: new Date(now.getTime() - 22 * 86400000),
        createdAt: new Date(now.getTime() - 22 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[1]._id, title: "Luyện Viết IELTS Writing Task 1 & 2",
        description: "Phân tích đề bài, lập dàn ý và phát triển ý tưởng đạt band 6.5+.",
        category: "IELTS", level: "intermediate", tags: ["ielts", "writing"],
        price: 1350000, discountPrice: 699000, status: "published",
        totalEnrollments: 32, averageRating: 4.9, totalRatings: 15, views: 290,
        publishedAt: new Date(now.getTime() - 20 * 86400000),
        createdAt: new Date(now.getTime() - 20 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[0]._id, title: "Từ Vựng Tiếng Anh Giao Tiếp Cơ Bản",
        description: "Học 500 từ vựng thông dụng nhất dùng trong đời sống hàng ngày.",
        category: "Từ vựng", level: "beginner", tags: ["vocabulary", "communication"],
        price: 600000, discountPrice: 299000, status: "published",
        totalEnrollments: 55, averageRating: 4.5, totalRatings: 20, views: 450,
        publishedAt: new Date(now.getTime() - 18 * 86400000),
        createdAt: new Date(now.getTime() - 18 * 86400000),
        images: [],
      },

      // --- Nhóm BÁN CHẠY (5 khóa) ---
      {
        teacherId: teachers[0]._id, title: "Hack Não 1500 Từ Vựng Tiếng Anh",
        description: "Phương pháp ghi nhớ từ vựng bằng hình ảnh và âm thanh, nhớ lâu gấp 5 lần.",
        category: "Từ vựng", level: "beginner", tags: ["vocabulary", "hack-nao"],
        price: 650000, discountPrice: null, status: "published",
        totalEnrollments: 1200, averageRating: 4.9, totalRatings: 350, views: 8900,
        publishedAt: new Date(now.getTime() - 15 * 86400000),
        createdAt: new Date(now.getTime() - 15 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[1]._id, title: "Ngữ Pháp Tiếng Anh Trọn Đời",
        description: "Hệ thống ngữ pháp từ A-Z, dễ hiểu cho mọi trình độ.",
        category: "Ngữ pháp", level: "intermediate", tags: ["grammar", "foundation"],
        price: 450000, discountPrice: null, status: "published",
        totalEnrollments: 980, averageRating: 4.7, totalRatings: 280, views: 6500,
        publishedAt: new Date(now.getTime() - 10 * 86400000),
        createdAt: new Date(now.getTime() - 10 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[0]._id, title: "Bí Quyết Đạt Điểm Tuyệt Đối TOEIC 990",
        description: "Mẹo làm bài, tránh bẫy đề thi và quản lý thời gian thi hiệu quả.",
        category: "TOEIC", level: "advanced", tags: ["toeic", "990"],
        price: 1100000, discountPrice: null, status: "published",
        totalEnrollments: 850, averageRating: 4.8, totalRatings: 190, views: 5200,
        publishedAt: new Date(now.getTime() - 12 * 86400000),
        createdAt: new Date(now.getTime() - 12 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[1]._id, title: "English For Daily Life – Đời Sống Mỹ",
        description: "Giao tiếp tự nhiên như người bản xứ trong mọi bối cảnh thường ngày.",
        category: "Giao tiếp", level: "beginner", tags: ["giao-tiep", "daily"],
        price: 500000, discountPrice: null, status: "published",
        totalEnrollments: 720, averageRating: 4.6, totalRatings: 145, views: 4800,
        publishedAt: new Date(now.getTime() - 9 * 86400000),
        createdAt: new Date(now.getTime() - 9 * 86400000),
        images: [],
      },
      {
        teacherId: teachers[0]._id, title: "IELTS Reading & Listening Masterclass",
        description: "Phương pháp nâng band đọc và nghe hiệu quả nhất được đúc kết từ cựu giám khảo.",
        category: "IELTS", level: "advanced", tags: ["ielts", "reading", "listening"],
        price: 1600000, discountPrice: null, status: "published",
        totalEnrollments: 650, averageRating: 4.9, totalRatings: 210, views: 4100,
        publishedAt: new Date(now.getTime() - 14 * 86400000),
        createdAt: new Date(now.getTime() - 14 * 86400000),
        images: [],
      },

      // --- Nhóm MỚI NHẤT (5 khóa) ---
      {
        teacherId: teachers[0]._id, title: "Phát Âm Chuẩn Bản Xứ Trong 30 Ngày",
        description: "Luyện phát âm IPA chuẩn Anh-Mỹ với giáo viên bản ngữ.",
        category: "Phát âm", level: "beginner", tags: ["pronunciation", "ipa"],
        price: 550000, discountPrice: null, status: "published",
        totalEnrollments: 8, averageRating: 5.0, totalRatings: 3, views: 120,
        publishedAt: new Date(now.getTime() - 2 * 3600000),
        createdAt: new Date(now.getTime() - 2 * 3600000),
        images: [],
      },
      {
        teacherId: teachers[1]._id, title: "Tiếng Anh Chuyên Ngành CNTT",
        description: "Từ vựng và giao tiếp tiếng Anh dành riêng cho dân IT.",
        category: "Chuyên ngành", level: "advanced", tags: ["it-english", "technical"],
        price: 900000, discountPrice: null, status: "published",
        totalEnrollments: 3, averageRating: 0, totalRatings: 0, views: 65,
        publishedAt: now, createdAt: now,
        images: [],
      },
      {
        teacherId: teachers[0]._id, title: "Tiếng Anh Cho Người Mất Gốc Từ Đầu",
        description: "Xây dựng lại nền tảng phát âm, ngữ pháp và từ vựng cốt lõi cực kỳ đơn giản.",
        category: "Ngữ pháp", level: "beginner", tags: ["mat-goc", "foundation"],
        price: 490000, discountPrice: null, status: "published",
        totalEnrollments: 5, averageRating: 5.0, totalRatings: 1, views: 95,
        publishedAt: new Date(now.getTime() - 12 * 3600000),
        createdAt: new Date(now.getTime() - 12 * 3600000),
        images: [],
      },
      {
        teacherId: teachers[1]._id, title: "Luyện Thi TOEIC Speaking & Writing",
        description: "Khóa học định hướng 2 kỹ năng thi nói viết theo cấu trúc đề thi mới nhất.",
        category: "TOEIC", level: "intermediate", tags: ["toeic", "speaking", "writing"],
        price: 1250000, discountPrice: null, status: "published",
        totalEnrollments: 2, averageRating: 0, totalRatings: 0, views: 50,
        publishedAt: new Date(now.getTime() - 5 * 3600000),
        createdAt: new Date(now.getTime() - 5 * 3600000),
        images: [],
      },
      {
        teacherId: teachers[0]._id, title: "English for Travel – Tiếng Anh Du Lịch",
        description: "Bộ câu hỏi và từ vựng thông dụng giúp bạn tự tin du lịch khắp năm châu.",
        category: "Giao tiếp", level: "beginner", tags: ["travel", "communication"],
        price: 400000, discountPrice: null, status: "published",
        totalEnrollments: 1, averageRating: 0, totalRatings: 0, views: 75,
        publishedAt: new Date(now.getTime() - 1 * 3600000),
        createdAt: new Date(now.getTime() - 1 * 3600000),
        images: [],
      },
    ]);
    console.log(`✅ Seeded ${courses.length} Courses (5 promo, 5 bestseller, 5 newest)`);

    // ═══════════════ 3 & 4. FLASHCARD SETS & CARDS (DỮ LIỆU THAY THẾ TỪ FILE) ═══════════════
    let seededSets = [];
    let cardDocsToInsert = [];

    for (let i = 0; i < allSets.length; i++) {
      const setData = allSets[i];
      const { cards: rawCards, ...setMeta } = setData;

      // Phân chia giáo viên tạo bộ thẻ xen kẽ tương tự logic cũ
      const creatorId = i % 2 === 0 ? teachers[0]._id : teachers[1]._id;

      // Tạo FlashcardSet Document
      const newSet = await FlashcardSet.create({
        ...setMeta,
        createdBy: creatorId,
        totalCards: rawCards.length,
        enrollCount: Math.floor(Math.random() * 150) + 50 // Giả lập lượt tham gia ngẫu nhiên
      });

      seededSets.push(newSet);

      // Chuẩn bị danh sách Card cho bộ thẻ này
      rawCards.forEach((card, index) => {
        cardDocsToInsert.push({
          setId: newSet._id,
          ...card,
          orderIndex: index
        });
      });
    }

    const cards = await Card.insertMany(cardDocsToInsert);
    console.log(`✅ Seeded ${seededSets.length} FlashcardSets và ${cards.length} Cards từ file dữ liệu mẫu.`);

    // ═══════════════ 5. LESSONS (3 bài/khóa) ═══════════════
    let lessonsData = [];
    courses.forEach((course, ci) => {
      for (let i = 0; i < 3; i++) {
        lessonsData.push({
          courseId: course._id,
          title: `Bài ${i + 1}: ${["Giới thiệu tổng quan", "Luyện tập chuyên sâu", "Kiểm tra & Đánh giá"][i]}`,
          description: `Nội dung bài ${i + 1} của khóa "${course.title}"`,
          orderIndex: i,
          type: i === 0 ? "video" : i === 1 ? "flashcard" : "quiz",
          // Liên kết khóa học với vòng lặp tuần hoàn các bộ thẻ vừa tạo (tối đa index của seededSets là 4)
          flashcardSetId: i === 1 ? seededSets[ci % seededSets.length]._id : null,
          videoDuration: i === 0 ? 1800 : 0,
          isFree: i === 0,
        });
      }
    });
    const lessons = await Lesson.insertMany(lessonsData);
    console.log(`✅ Seeded ${lessons.length} Lessons`);

    console.log("\n🎉 MASTER SEED HOÀN TẤT! Tất cả dữ liệu hiển thị đã được tạo thành công.");
    mongoose.connection.close();
    process.exit();
  } catch (error) {
    console.error("❌ Lỗi khi Master Seed:", error);
    process.exit(1);
  }
};

seedAll();