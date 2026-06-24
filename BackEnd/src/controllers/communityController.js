const Post = require("../models/Post");
const Comment = require("../models/Comment");
const httpStatus = require("http-status").status || require("http-status");

const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username profile.fullName profile.avatarUrl")
      .sort({ createdAt: -1 });

    const postIds = posts.map((p) => p._id);
    const commentCounts = await Comment.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]);

    const commentCountsMap = {};
    commentCounts.forEach((c) => {
      commentCountsMap[c._id.toString()] = c.count;
    });

    const currentUserId = req.user ? req.user.id : null;

    const formattedPosts = posts.map((post) => {
      const likesCount = post.likes ? post.likes.length : 0;
      const liked = currentUserId && post.likes ? post.likes.includes(currentUserId) : false;
      const commentsCount = commentCountsMap[post._id.toString()] || 0;

      return {
        id: post._id,
        author: {
          name: post.author?.profile?.fullName || post.author?.username || "Thành viên",
          avatar: post.author?.profile?.avatarUrl || "default-avatar.png",
        },
        authorId: post.author?._id,
        time: post.createdAt,
        category: post.category || "Discussion",
        title: post.title,
        content: post.content,
        likes: likesCount,
        comments: commentsCount,
        liked: liked,
      };
    });

    return res.status(httpStatus.OK).json(formattedPosts);
  } catch (error) {
    console.error("Error in getAllPosts:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi khi lấy danh sách bài viết." });
  }
};

const createPost = async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const authorId = req.user.id;

    const post = new Post({
      author: authorId,
      title,
      content,
      category: category || "Discussion",
      likes: [],
    });

    await post.save();

    await post.populate("author", "username profile.fullName profile.avatarUrl");

    const formattedPost = {
      id: post._id,
      author: {
        name: post.author?.profile?.fullName || post.author?.username || "Thành viên",
        avatar: post.author?.profile?.avatarUrl || "default-avatar.png",
      },
      authorId: post.author?._id,
      time: post.createdAt,
      category: post.category,
      title: post.title,
      content: post.content,
      likes: 0,
      comments: 0,
      liked: false,
    };

    return res.status(httpStatus.CREATED).json(formattedPost);
  } catch (error) {
    console.error("Error in createPost:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi khi đăng bài viết." });
  }
};

const toggleLikePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy bài viết." });
    }

    const userIndex = post.likes.indexOf(userId);
    let liked = false;

    if (userIndex === -1) {
      post.likes.push(userId);
      liked = true;
    } else {
      post.likes.splice(userIndex, 1);
      liked = false;
    }

    await post.save();

    return res.status(httpStatus.OK).json({
      likes: post.likes.length,
      liked: liked,
    });
  } catch (error) {
    console.error("Error in toggleLikePost:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi khi xử lý thích bài viết." });
  }
};

const getPostComments = async (req, res) => {
  try {
    const postId = req.params.id;
    const comments = await Comment.find({ post: postId })
      .populate("author", "username profile.fullName profile.avatarUrl")
      .sort({ createdAt: 1 });

    const formattedComments = comments.map((comment) => ({
      id: comment._id,
      content: comment.content,
      time: comment.createdAt,
      author: {
        name: comment.author?.profile?.fullName || comment.author?.username || "Thành viên",
        avatar: comment.author?.profile?.avatarUrl || "default-avatar.png",
      },
    }));

    return res.status(httpStatus.OK).json(formattedComments);
  } catch (error) {
    console.error("Error in getPostComments:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi khi lấy danh sách bình luận." });
  }
};

const createComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const { content } = req.body;
    const authorId = req.user.id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy bài viết." });
    }

    const comment = new Comment({
      post: postId,
      author: authorId,
      content,
    });

    await comment.save();

    await comment.populate("author", "username profile.fullName profile.avatarUrl");

    const formattedComment = {
      id: comment._id,
      content: comment.content,
      time: comment.createdAt,
      author: {
        name: comment.author?.profile?.fullName || comment.author?.username || "Thành viên",
        avatar: comment.author?.profile?.avatarUrl || "default-avatar.png",
      },
    };

    return res.status(httpStatus.CREATED).json(formattedComment);
  } catch (error) {
    console.error("Error in createComment:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi khi gửi bình luận." });
  }
};

const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const userRole = req.user.role;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(httpStatus.NOT_FOUND).json({ message: "Không tìm thấy bài viết." });
    }

    if (post.author.toString() !== userId && userRole !== "admin" && userRole !== "manager") {
      return res.status(httpStatus.FORBIDDEN).json({
        message: "Bạn không có quyền xóa bài viết này.",
      });
    }

    await Post.findByIdAndDelete(postId);
    await Comment.deleteMany({ post: postId });

    return res.status(httpStatus.OK).json({ message: "Xóa bài viết thành công." });
  } catch (error) {
    console.error("Error in deletePost:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Lỗi khi xóa bài viết." });
  }
};

module.exports = {
  getAllPosts,
  createPost,
  toggleLikePost,
  getPostComments,
  createComment,
  deletePost,
};
