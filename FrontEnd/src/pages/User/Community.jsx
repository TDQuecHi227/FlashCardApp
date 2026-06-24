import React, { useState, useEffect } from 'react';
import { 
  ThumbsUp, 
  MessageSquare, 
  Share2, 
  Image as ImageIcon, 
  Tag as TagIcon, 
  Smile, 
  Users,
  Award,
  Calendar,
  ShieldAlert,
  ChevronRight,
  Clock,
  Heart,
  Loader2,
  Trash2
} from 'lucide-react';
import { authService } from '../../services/auth.service';
import { communityService } from '../../services/community.service';

const Community = () => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const [user, setUser] = useState(null);
  const [composerTitle, setComposerTitle] = useState('');
  const [composerText, setComposerText] = useState('');
  const [composerCategory, setComposerCategory] = useState('Discussion');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postCommentsState, setPostCommentsState] = useState({});

  const getAvatarUrl = (avatar, name = 'User') => {
    if (!avatar || avatar === 'default-avatar.png') {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=064E3B&color=fff`;
    }
    return avatar;
  };

  const getCategoryStyle = (category) => {
    switch (category) {
      case 'Question':
        return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'Study Group':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Success Story':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      default: // Discussion
        return 'bg-orange-50 text-orange-600 border-orange-100';
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Vừa xong';
    const now = new Date();
    const date = new Date(dateString);
    const secondsAgo = Math.floor((now - date) / 1000);

    if (secondsAgo < 60) return 'Vừa xong';
    
    const minutesAgo = Math.floor(secondsAgo / 60);
    if (minutesAgo < 60) return `${minutesAgo} phút trước`;

    const hoursAgo = Math.floor(minutesAgo / 60);
    if (hoursAgo < 24) return `${hoursAgo} giờ trước`;

    const daysAgo = Math.floor(hoursAgo / 24);
    if (daysAgo === 1) return 'Hôm qua';
    if (daysAgo < 30) return `${daysAgo} ngày trước`;

    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  useEffect(() => {
    const fetchProfile = async () => {
      const isLoggedIn = localStorage.getItem('isLoggedIn');
      const role = localStorage.getItem('role');
      if (isLoggedIn === 'true' && role) {
        try {
          const res = await authService.getProfile(role);
          if (res && res.data) {
            setUser(res.data);
          }
        } catch (error) {
          console.error("Failed to fetch user profile for community", error);
        }
      }
    };
    fetchProfile();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await communityService.getPosts();
      setPosts(data);
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleLike = async (postId) => {
    if (!isLoggedIn) {
      alert("Vui lòng đăng nhập để thích bài viết.");
      return;
    }
    
    // Optimistic UI Update
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          likes: post.liked ? post.likes - 1 : post.likes + 1,
          liked: !post.liked
        };
      }
      return post;
    }));

    try {
      const res = await communityService.toggleLikePost(postId);
      setPosts(prevPosts => prevPosts.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            likes: res.likes,
            liked: res.liked
          };
        }
        return post;
      }));
    } catch (error) {
      console.error("Failed to toggle like:", error);
      // Rollback
      setPosts(prevPosts => prevPosts.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            likes: post.liked ? post.likes - 1 : post.likes + 1,
            liked: !post.liked
          };
        }
        return post;
      }));
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!composerTitle.trim() || !composerText.trim()) return;

    try {
      const newPost = await communityService.createPost({
        title: composerTitle,
        content: composerText,
        category: composerCategory
      });

      setPosts(prevPosts => [newPost, ...prevPosts]);
      setComposerTitle('');
      setComposerText('');
      setComposerCategory('Discussion');
    } catch (error) {
      console.error("Failed to submit post:", error);
      alert(error.message || "Không thể đăng bài viết");
    }
  };

  const toggleComments = async (postId) => {
    const currentState = postCommentsState[postId] || { open: false, comments: [], loading: false, text: '' };
    if (currentState.open) {
      setPostCommentsState(prev => ({
        ...prev,
        [postId]: { ...prev[postId], open: false }
      }));
    } else {
      setPostCommentsState(prev => ({
        ...prev,
        [postId]: { ...(prev[postId] || { comments: [], text: '' }), open: true, loading: true }
      }));

      try {
        const res = await communityService.getComments(postId);
        setPostCommentsState(prev => ({
          ...prev,
          [postId]: { ...prev[postId], comments: res, loading: false }
        }));
      } catch (error) {
        console.error("Failed to load comments:", error);
        setPostCommentsState(prev => ({
          ...prev,
          [postId]: { ...prev[postId], loading: false }
        }));
      }
    }
  };

  const handleCommentTextChange = (postId, text) => {
    setPostCommentsState(prev => ({
      ...prev,
      [postId]: {
        ...(prev[postId] || { comments: [], loading: false, open: true, text: '' }),
        text: text
      }
    }));
  };

  const handleCommentSubmit = async (e, postId) => {
    e.preventDefault();
    const commentText = postCommentsState[postId]?.text || '';
    if (!commentText.trim()) return;

    try {
      const newComment = await communityService.createComment(postId, { content: commentText });
      
      setPostCommentsState(prev => ({
        ...prev,
        [postId]: {
          ...prev[postId],
          comments: [...(prev[postId]?.comments || []), newComment],
          text: ''
        }
      }));

      setPosts(prevPosts => prevPosts.map(p => {
        if (p.id === postId) {
          return { ...p, comments: p.comments + 1 };
        }
        return p;
      }));
    } catch (error) {
      console.error("Failed to post comment:", error);
      alert(error.message || "Không thể gửi bình luận");
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bài viết này không?")) return;

    try {
      await communityService.deletePost(postId);
      setPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
    } catch (error) {
      console.error("Failed to delete post:", error);
      alert(error.message || "Không thể xóa bài viết");
    }
  };

  const displayName = user?.profile?.fullName || user?.username || 'Bạn';
  const displayAvatar = getAvatarUrl(user?.profile?.avatarUrl, displayName);

  return (
    <div className="min-h-screen bg-[#f4f9f6] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main 12-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column (8 cols): Composer and Posts Feed */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Post Composer Card */}
            {isLoggedIn && (
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                <form onSubmit={handlePostSubmit}>
                  <div className="flex gap-4">
                    {/* User avatar */}
                    <img 
                      src={displayAvatar} 
                      alt={displayName} 
                      className="w-10 h-10 rounded-full border border-gray-100 object-cover shrink-0"
                    />
                    
                    {/* Text Input area */}
                    <div className="flex-grow space-y-3">
                      <input
                        type="text"
                        value={composerTitle}
                        onChange={(e) => setComposerTitle(e.target.value)}
                        placeholder="Tiêu đề bài viết..."
                        className="w-full bg-[#f4f9f6]/80 text-sm font-bold text-gray-800 placeholder-gray-400 px-4 py-2.5 rounded-xl border-0 focus:ring-2 focus:ring-[#064E3B]/20 outline-none"
                      />
                      <textarea 
                        value={composerText}
                        onChange={(e) => setComposerText(e.target.value)}
                        placeholder="Bạn muốn chia sẻ điều gì hôm nay?"
                        rows="3"
                        className="w-full bg-[#f4f9f6]/80 text-sm text-gray-800 placeholder-gray-400 p-4 rounded-2xl border-0 focus:ring-2 focus:ring-[#064E3B]/20 outline-none resize-none"
                      ></textarea>
                    </div>
                  </div>

                  {/* Composer footer tools */}
                  <div className="flex items-center justify-between border-t border-gray-50 mt-4 pt-4">
                    <div className="flex gap-2 sm:gap-4 text-xs font-semibold text-gray-500">
                      <button 
                        type="button" 
                        className="flex items-center gap-1.5 px-3 py-2 hover:bg-gray-50 rounded-xl transition-all cursor-pointer"
                      >
                        <ImageIcon size={16} className="text-emerald-500" />
                        <span>Ảnh</span>
                      </button>
                      
                      <button 
                        type="button" 
                        className="flex items-center gap-1.5 px-3 py-2 hover:bg-gray-50 rounded-xl transition-all cursor-pointer"
                      >
                        <TagIcon size={16} className="text-blue-500" />
                        <span>Gắn thẻ</span>
                      </button>
                      
                      <button 
                        type="button" 
                        className="flex items-center gap-1.5 px-3 py-2 hover:bg-gray-50 rounded-xl transition-all cursor-pointer"
                      >
                        <Smile size={16} className="text-amber-500" />
                        <span>Cảm xúc</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={composerCategory}
                        onChange={(e) => setComposerCategory(e.target.value)}
                        className="bg-[#f4f9f6] text-xs font-semibold text-[#064E3B] border border-emerald-100 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#064E3B]/20 cursor-pointer"
                      >
                        <option value="Discussion">Discussion</option>
                        <option value="Question">Question</option>
                        <option value="Study Group">Study Group</option>
                        <option value="Success Story">Success Story</option>
                      </select>

                      <button 
                        type="submit" 
                        disabled={!composerTitle.trim() || !composerText.trim()}
                        className="px-6 py-2.5 bg-[#064E3B] hover:bg-[#043427] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                      >
                        Đăng bài
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Posts Feed */}
            <div className="space-y-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-4 bg-white rounded-3xl border border-gray-100 shadow-sm">
                  <Loader2 size={40} className="text-[#064E3B] animate-spin" />
                  <p className="text-sm font-semibold text-gray-500">Đang tải bảng tin cộng đồng...</p>
                </div>
              ) : posts.length === 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 text-center space-y-4">
                  <p className="text-gray-500 font-semibold">Chưa có bài đăng nào trong cộng đồng.</p>
                  <p className="text-xs text-gray-400">Hãy là người đầu tiên chia sẻ suy nghĩ hoặc câu hỏi của bạn!</p>
                </div>
              ) : (
                posts.map((post) => (
                  <div key={post.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4 hover:shadow-md transition-all">
                    
                    {/* Feed Item Header */}
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <img 
                          src={getAvatarUrl(post.author.avatar, post.author.name)} 
                          alt={post.author.name} 
                          className="w-10 h-10 rounded-full border border-gray-100 object-cover"
                        />
                        <div>
                          <h4 className="text-sm font-extrabold text-gray-900">{post.author.name}</h4>
                          <p className="text-[10px] text-gray-400 font-semibold mt-0.5">{formatTimeAgo(post.time)}</p>
                        </div>
                      </div>

                      <span className={`px-3 py-1 border text-[10px] font-black rounded-full uppercase tracking-wider ${getCategoryStyle(post.category)}`}>
                        {post.category}
                      </span>
                    </div>

                    {/* Title & Body */}
                    <div className="space-y-2">
                      <h3 className="text-base font-extrabold text-gray-900 leading-snug">{post.title}</h3>
                      <p className="text-xs text-gray-500 leading-relaxed font-medium whitespace-pre-wrap">{post.content}</p>
                    </div>

                    {/* Feed Item Footer Actions */}
                    <div className="flex items-center gap-6 pt-2 border-t border-gray-50 text-xs font-semibold text-gray-500">
                      <button 
                        onClick={() => handleLike(post.id)}
                        className={`flex items-center gap-1.5 py-1.5 hover:text-emerald-600 transition-colors cursor-pointer ${
                          post.liked ? 'text-emerald-600 font-bold' : ''
                        }`}
                      >
                        <ThumbsUp size={16} className={post.liked ? 'fill-emerald-600' : ''} />
                        <span>{post.likes}</span>
                      </button>

                      <button 
                        onClick={() => toggleComments(post.id)}
                        className={`flex items-center gap-1.5 py-1.5 hover:text-blue-600 transition-colors cursor-pointer ${
                          postCommentsState[post.id]?.open ? 'text-blue-600 font-bold' : ''
                        }`}
                      >
                        <MessageSquare size={16} />
                        <span>{post.comments}</span>
                      </button>

                      {isLoggedIn && (post.authorId === user?.userId || user?.role === 'admin' || user?.role === 'manager') && (
                        <button 
                          onClick={() => handleDeletePost(post.id)}
                          className="flex items-center gap-1.5 py-1.5 hover:text-red-600 text-red-500 font-bold transition-colors cursor-pointer ml-auto"
                        >
                          <Trash2 size={16} />
                          <span>Xóa</span>
                        </button>
                      )}
                    </div>

                    {/* Comments Section */}
                    {postCommentsState[post.id]?.open && (
                      <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                        {/* Comments List */}
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                          {postCommentsState[post.id]?.loading ? (
                            <div className="text-center py-4 text-xs text-gray-400 font-semibold flex justify-center items-center gap-2">
                              <Loader2 size={14} className="text-[#064E3B] animate-spin" />
                              <span>Đang tải bình luận...</span>
                            </div>
                          ) : !postCommentsState[post.id]?.comments || postCommentsState[post.id].comments.length === 0 ? (
                            <p className="text-center py-4 text-xs text-gray-400 font-medium">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
                          ) : (
                            postCommentsState[post.id].comments.map((comment) => (
                              <div key={comment.id} className="flex gap-3 text-xs bg-[#f4f9f6]/40 p-3 rounded-2xl border border-gray-50/50">
                                <img 
                                  src={getAvatarUrl(comment.author?.avatar, comment.author?.name)} 
                                  alt={comment.author?.name} 
                                  className="w-8 h-8 rounded-full border border-gray-100 object-cover shrink-0"
                                />
                                <div className="flex-grow space-y-1">
                                  <div className="flex justify-between items-center">
                                    <span className="font-extrabold text-gray-900">{comment.author?.name}</span>
                                    <span className="text-[9px] text-gray-400 font-semibold">{formatTimeAgo(comment.time)}</span>
                                  </div>
                                  <p className="text-gray-600 font-medium whitespace-pre-wrap leading-relaxed">{comment.content}</p>
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        {/* Post Comment Input */}
                        {isLoggedIn ? (
                          <form onSubmit={(e) => handleCommentSubmit(e, post.id)} className="flex gap-2">
                            <input 
                              type="text"
                              value={postCommentsState[post.id]?.text || ''}
                              onChange={(e) => handleCommentTextChange(post.id, e.target.value)}
                              placeholder="Viết bình luận của bạn..."
                              className="flex-grow bg-[#f4f9f6] text-xs text-gray-800 placeholder-gray-400 px-4 py-2.5 rounded-xl border-0 focus:ring-2 focus:ring-[#064E3B]/20 outline-none"
                            />
                            <button 
                              type="submit"
                              disabled={!(postCommentsState[post.id]?.text || '').trim()}
                              className="px-4 py-2.5 bg-[#064E3B] hover:bg-[#043427] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer shrink-0"
                            >
                              Gửi
                            </button>
                          </form>
                        ) : (
                          <p className="text-center text-[11px] text-[#064E3B] font-semibold bg-[#f4f9f6] py-2 rounded-xl border border-dashed border-emerald-200">
                            Bạn cần đăng nhập để bình luận.
                          </p>
                        )}
                      </div>
                    )}

                  </div>
                ))
              )}
            </div>

          </div>

          {/* Right Column (4 cols): Contributors, Events, Rules */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Top Contributors Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Award size={18} className="text-emerald-600" />
                  <h3 className="font-extrabold text-gray-900 text-sm sm:text-base tracking-tight">Top Đóng Góp</h3>
                </div>
              </div>

              {/* Contributors list */}
              <div className="space-y-4 mb-6">
                {/* Contributor 1 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-center text-sm font-extrabold text-yellow-500">1</span>
                    <img 
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150" 
                      alt="Trần Đại" 
                      className="w-9 h-9 rounded-full object-cover border border-gray-50"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-gray-900">Trần Đại</h4>
                      <p className="text-[10px] text-gray-400 font-semibold">2,450 điểm</p>
                    </div>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] border border-white shadow-sm mr-1"></span>
                </div>

                {/* Contributor 2 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-center text-sm font-extrabold text-gray-400">2</span>
                    <img 
                      src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150" 
                      alt="Ngọc Bích" 
                      className="w-9 h-9 rounded-full object-cover border border-gray-50"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-gray-900">Ngọc Bích</h4>
                      <p className="text-[10px] text-gray-400 font-semibold">2,120 điểm</p>
                    </div>
                  </div>
                </div>

                {/* Contributor 3 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-center text-sm font-extrabold text-amber-600">3</span>
                    <img 
                      src="https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=150" 
                      alt="Quốc Bảo" 
                      className="w-9 h-9 rounded-full object-cover border border-gray-50"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-gray-900">Quốc Bảo</h4>
                      <p className="text-[10px] text-gray-400 font-semibold">1,980 điểm</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* View all button */}
              <button className="w-full py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-bold rounded-2xl transition-all cursor-pointer">
                Xem toàn bộ
              </button>
            </div>

            {/* Upcoming Events Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-6">
              <h3 className="font-extrabold text-gray-900 text-sm sm:text-base tracking-tight">Sự Kiện Sắp Tới</h3>
              
              <div className="space-y-4">
                {/* Event 1 */}
                <div className="flex gap-4 items-start">
                  {/* Date badge */}
                  <div className="bg-[#f4f9f6] border border-emerald-50 rounded-2xl p-2.5 text-center w-12 shrink-0">
                    <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">TH11</p>
                    <p className="text-lg font-black text-gray-900 mt-0.5 leading-none">24</p>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <h4 className="text-xs font-extrabold text-gray-900 leading-snug">Workshop: Phá đảo Listening</h4>
                      <p className="text-[10px] text-gray-400 font-semibold mt-1">20:00 • Trực tuyến Zoom</p>
                    </div>
                    
                    <button className="text-[10px] font-extrabold text-emerald-600 hover:text-[#064E3B] flex items-center gap-0.5 cursor-pointer">
                      <span>Đăng ký ngay</span>
                      <ChevronRight size={10} />
                    </button>
                  </div>
                </div>

                {/* Event 2 */}
                <div className="flex gap-4 items-start">
                  {/* Date badge */}
                  <div className="bg-[#f4f9f6] border border-emerald-50 rounded-2xl p-2.5 text-center w-12 shrink-0">
                    <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">TH11</p>
                    <p className="text-lg font-black text-gray-900 mt-0.5 leading-none">28</p>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <h4 className="text-xs font-extrabold text-gray-900 leading-snug">Offline: Coffee & English Talk</h4>
                      <p className="text-[10px] text-gray-400 font-semibold mt-1">09:00 • Quận 1, TP.HCM</p>
                    </div>
                    
                    <button className="text-[10px] font-extrabold text-emerald-600 hover:text-[#064E3B] flex items-center gap-0.5 cursor-pointer">
                      <span>Tham gia nhóm</span>
                      <ChevronRight size={10} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Community Rules Card */}
            <div className="bg-[#064E3B] rounded-3xl p-6 text-white shadow-lg shadow-emerald-950/20 space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <ShieldAlert size={16} className="text-emerald-300" />
                </div>
                <h3 className="font-extrabold text-sm tracking-wide">Quy Tắc Cộng Đồng</h3>
              </div>

              <ul className="space-y-4 text-[11px] sm:text-xs text-emerald-100/90 font-medium">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0 mt-1.5"></span>
                  <span>Tôn trọng và giúp đỡ các thành viên khác.</span>
                </li>
                
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0 mt-1.5"></span>
                  <span>Không đăng nội dung quảng cáo hoặc rác.</span>
                </li>

                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0 mt-1.5"></span>
                  <span>Sử dụng ngôn từ văn minh, lịch sự.</span>
                </li>
              </ul>

              <button className="w-full py-3 bg-white hover:bg-emerald-50 text-[#064E3B] text-xs font-bold rounded-2xl transition-all cursor-pointer shadow-sm">
                Đọc toàn bộ quy tắc
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Community;
