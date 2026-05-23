const FlashcardSet = require("../models/FlashcardSet");
const Card = require("../models/Card");

/**
 * Tạo bộ thẻ mới
 */
const createFlashcardSet = async (setData, userId) => {
  const flashcardSet = new FlashcardSet({
    ...setData,
    createdBy: userId,
  });
  return await flashcardSet.save();
};

/**
 * Lấy danh sách bộ thẻ kèm phân quyền hiển thị, phân trang và tìm kiếm
 */
const getFlashcardSets = async (queryFilters = {}, userId, userRole) => {
  const page = parseInt(queryFilters.page) || 1;
  const limit = parseInt(queryFilters.limit) || 10;
  const skip = (page - 1) * limit;

  let query = {};

  // 1. Phân quyền hiển thị (isPublic)
  if (userRole === "admin" || userRole === "manager") {
    // Truy vấn tất cả bộ thẻ
    query = {};
  } else if (userId) {
    // Truy vấn các bộ thẻ thỏa mãn: public HOẶC do chính user đó tạo
    query.$or = [
      { isPublic: true },
      { createdBy: userId }
    ];
  } else {
    // Khách vãng lai (không có userId): Chỉ xem các bộ thẻ public
    query.isPublic = true;
  }

  // 2. Tìm kiếm theo từ khóa (title hoặc tags)
  if (queryFilters.search) {
    const searchRegex = { $regex: queryFilters.search, $options: "i" };
    const searchCondition = {
      $or: [
        { title: searchRegex },
        { tags: searchRegex }
      ]
    };

    if (query.$or) {
      // Kết hợp điều kiện $or phân quyền và $or tìm kiếm bằng $and
      query = {
        $and: [
          { $or: query.$or },
          searchCondition
        ]
      };
    } else {
      query = {
        ...query,
        ...searchCondition
      };
    }
  }

  const [sets, totalSets] = await Promise.all([
    FlashcardSet.find(query)
      .populate("createdBy", "username email profile")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    FlashcardSet.countDocuments(query),
  ]);

  return {
    sets,
    pagination: {
      totalItems: totalSets,
      totalPages: Math.ceil(totalSets / limit),
      currentPage: page,
      limit: limit,
    },
  };
};

/**
 * Lấy chi tiết bộ thẻ và kiểm tra bảo mật
 */
const getFlashcardSetById = async (setId, userId, userRole) => {
  const set = await FlashcardSet.findById(setId).populate("createdBy", "username email profile");
  if (!set) {
    throw new Error("FLASHCARD_SET_NOT_FOUND");
  }

  // Kiểm tra bảo mật
  if (set.isPublic === false) {
    const isOwner = userId && set.createdBy._id.toString() === userId;
    const isAdminOrManager = userRole === "admin" || userRole === "manager";
    if (!isOwner && !isAdminOrManager) {
      throw new Error("FORBIDDEN");
    }
  }

  return set;
};

/**
 * Cập nhật thông tin bộ thẻ
 */
const updateFlashcardSet = async (setId, updateData, userId, userRole) => {
  const set = await FlashcardSet.findById(setId);
  if (!set) {
    throw new Error("FLASHCARD_SET_NOT_FOUND");
  }

  // Kiểm tra quyền chỉnh sửa
  const isOwner = userId && set.createdBy.toString() === userId;
  const isAdminOrManager = userRole === "admin" || userRole === "manager";
  if (!isOwner && !isAdminOrManager) {
    throw new Error("FORBIDDEN");
  }

  // Cập nhật dữ liệu
  const allowedFields = ["title", "description", "thumbnailUrl", "tags", "isPublic"];
  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      set[field] = updateData[field];
    }
  });

  return await set.save();
};

/**
 * Xóa bộ thẻ và cascade delete các card con thuộc bộ thẻ
 */
const deleteFlashcardSet = async (setId, userId, userRole) => {
  const set = await FlashcardSet.findById(setId);
  if (!set) {
    throw new Error("FLASHCARD_SET_NOT_FOUND");
  }

  // Kiểm tra quyền xóa
  const isOwner = userId && set.createdBy.toString() === userId;
  const isAdminOrManager = userRole === "admin" || userRole === "manager";
  if (!isOwner && !isAdminOrManager) {
    throw new Error("FORBIDDEN");
  }

  // Xóa bộ thẻ khỏi DB
  await FlashcardSet.deleteOne({ _id: setId });

  // Cascade Delete: Xóa toàn bộ các thẻ con thuộc bộ thẻ này
  await Card.deleteMany({ setId });

  return { success: true };
};

module.exports = {
  createFlashcardSet,
  getFlashcardSets,
  getFlashcardSetById,
  updateFlashcardSet,
  deleteFlashcardSet,
};
