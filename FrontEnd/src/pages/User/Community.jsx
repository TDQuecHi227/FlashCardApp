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
  Heart
} from 'lucide-react';
import { authService } from '../../services/auth.service';

const Community = () => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const [user, setUser] = useState(null);
  const [composerText, setComposerText] = useState('');
  const [posts, setPosts] = useState([
    {
      id: 1,
      author: {
        name: 'Minh Anh Lê',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      },
      time: '2 giờ trước',
      category: 'Question',
      categoryColor: 'bg-purple-50 text-purple-600 border-purple-100',
      title: 'Làm sao để phân biệt "In time" và "On time" một cách chính xác nhất?',
      content: 'Chào mọi người, mình hay bị nhầm lẫn giữa hai cụm từ này khi làm bài viết luận. Ai có mẹo nào dễ nhớ hay ví dụ cụ thể không ạ? Cảm ơn cả nhà!',
      hasImage: true,
      likes: 124,
      comments: 45,
      liked: false,
    },
    {
      id: 2,
      author: {
        name: 'Hoàng Nam',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      },
      time: '5 giờ trước',
      category: 'Study Group',
      categoryColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      title: 'Tìm đồng đội ôn luyện IELTS Speaking 7.0+',
      content: 'Mình dự định thi vào cuối tháng tới. Đang tìm 1-2 bạn có cùng target để luyện tập qua Zoom vào mỗi tối thứ 3 và thứ 5. Ai quan tâm thì comment mình add vào nhóm nhé!',
      hasImage: false,
      likes: 56,
      comments: 89,
      liked: false,
    },
    {
      id: 3,
      author: {
        name: 'Thu Thảo',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      },
      time: 'Hôm qua',
      category: 'Success Story',
      categoryColor: 'bg-blue-50 text-blue-600 border-blue-100',
      title: 'Hành trình từ mất gốc đến 6.5 IELTS chỉ trong 6 tháng!',
      content: 'Mình vừa nhận được kết quả sáng nay và thực sự không tin nổi vào mắt mình. Bí quyết của mình không có gì cao siêu, chỉ là sự kiên trì với lộ trình của EduLingo mỗi ngày...',
      hasImage: false,
      likes: 842,
      comments: 152,
      liked: false,
    }
  ]);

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

  const handleLike = (id) => {
    setPosts(posts.map(post => {
      if (post.id === id) {
        return {
          ...post,
          likes: post.liked ? post.likes - 1 : post.likes + 1,
          liked: !post.liked
        };
      }
      return post;
    }));
  };

  const handlePostSubmit = (e) => {
    e.preventDefault();
    if (!composerText.trim()) return;

    const newPost = {
      id: posts.length + 1,
      author: {
        name: user?.profile?.fullName || user?.username || 'Minh (Bạn)',
        avatar: user?.profile?.avatarUrl || `https://ui-avatars.com/api/?name=${user?.username || 'Minh'}&background=064E3B&color=fff`,
      },
      time: 'Vừa xong',
      category: 'Discussion',
      categoryColor: 'bg-orange-50 text-orange-600 border-orange-100',
      title: composerText.split('\n')[0].substring(0, 80) || 'Chia sẻ mới',
      content: composerText,
      hasImage: false,
      likes: 0,
      comments: 0,
      liked: false,
    };

    setPosts([newPost, ...posts]);
    setComposerText('');
  };

  const displayName = user?.profile?.fullName || user?.username || 'Minh';
  const displayAvatar = user?.profile?.avatarUrl || `https://ui-avatars.com/api/?name=${displayName}&background=064E3B&color=fff`;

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
                    <div className="flex-grow">
                      <textarea 
                        value={composerText}
                        onChange={(e) => setComposerText(e.target.value)}
                        placeholder="Bạn muốn chia sẻ điều gì hôm nay?"
                        rows="2"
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

                    <button 
                      type="submit" 
                      disabled={!composerText.trim()}
                      className="px-6 py-2.5 bg-[#064E3B] hover:bg-[#043427] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      Đăng bài
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Posts Feed */}
            <div className="space-y-6">
              {posts.map((post) => (
                <div key={post.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4 hover:shadow-md transition-all">
                  
                  {/* Feed Item Header */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <img 
                        src={post.author.avatar} 
                        alt={post.author.name} 
                        className="w-10 h-10 rounded-full border border-gray-100 object-cover"
                      />
                      <div>
                        <h4 className="text-sm font-extrabold text-gray-900">{post.author.name}</h4>
                        <p className="text-[10px] text-gray-400 font-semibold mt-0.5">{post.time}</p>
                      </div>
                    </div>

                    <span className={`px-3 py-1 border text-[10px] font-black rounded-full uppercase tracking-wider ${post.categoryColor}`}>
                      {post.category}
                    </span>
                  </div>

                  {/* Title & Body */}
                  <div className="space-y-2">
                    <h3 className="text-base font-extrabold text-gray-900 leading-snug">{post.title}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed font-medium whitespace-pre-wrap">{post.content}</p>
                  </div>

                  {/* Conditional image graphic (exactly matches post 1) */}
                  {post.hasImage && (
                    <div className="bg-[#0f2f1d] rounded-2xl p-6 flex items-center justify-between overflow-hidden relative shadow-inner">
                      {/* Background decorations */}
                      <div className="absolute -left-12 -bottom-12 w-28 h-28 rounded-full bg-emerald-500/10 blur-xl"></div>
                      
                      <div className="w-1/2 pr-4 space-y-3 z-10">
                        {/* Clock visuals mockup */}
                        <div className="flex gap-4">
                          <div className="w-12 h-12 rounded-full border-2 border-emerald-500/30 flex items-center justify-center bg-[#071c11]">
                            <Clock size={20} className="text-emerald-400" />
                          </div>
                          <div className="w-10 h-10 rounded-full border border-emerald-500/20 flex items-center justify-center bg-[#071c11] mt-3">
                            <Clock size={14} className="text-emerald-500/70" />
                          </div>
                        </div>
                        <h3 className="text-2xl font-black text-emerald-400 tracking-wider">IN TIME</h3>
                      </div>

                      <div className="w-1/2 pl-4 border-l border-emerald-500/10 z-10">
                        <p className="text-[8px] sm:text-[10px] text-emerald-200/60 font-mono tracking-widest uppercase leading-normal">
                          Lesson Tip:<br/>
                          "In time" means early enough, with time to spare.<br/>
                          Example:<br/>
                          "We arrived in time to catch the train."
                        </p>
                      </div>
                    </div>
                  )}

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

                    <button className="flex items-center gap-1.5 py-1.5 hover:text-blue-600 transition-colors cursor-pointer">
                      <MessageSquare size={16} />
                      <span>{post.comments}</span>
                    </button>

                    <button className="flex items-center gap-1.5 py-1.5 hover:text-orange-600 transition-colors cursor-pointer ml-auto">
                      <Share2 size={16} />
                      <span>Chia sẻ</span>
                    </button>
                  </div>

                </div>
              ))}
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
