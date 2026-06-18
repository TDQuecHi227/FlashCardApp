import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Flame, 
  Star, 
  Trophy, 
  Calendar, 
  Globe, 
  Award, 
  Download, 
  Flag, 
  ArrowRight,
  BookOpen,
  Lock,
  CheckCircle,
  Users
} from 'lucide-react';
import { authService } from '../../services/auth.service';

const Achievements = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [leaderboardType, setLeaderboardType] = useState('friends'); // 'friends' or 'global'
  const navigate = useNavigate();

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
          console.error("Failed to fetch user profile for achievements", error);
        }
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  // Format creation date: "Thành viên từ tháng 1, 2024"
  const getJoinedDateText = () => {
    if (user && user.createdAt) {
      const date = new Date(user.createdAt);
      return `Thành viên từ tháng ${date.getMonth() + 1}, ${date.getFullYear()}`;
    }
    return "Thành viên từ tháng 1, 2024";
  };

  // Helper values
  const displayName = user?.profile?.fullName || user?.username || 'Minh';
  const displayAvatar = user?.profile?.avatarUrl || `https://ui-avatars.com/api/?name=${displayName}&background=064E3B&color=fff&size=128`;
  const streakCount = user?.streak?.currentStreak !== undefined ? user.streak.currentStreak : 14;

  const defaultAvatar = `https://ui-avatars.com/api/?name=${displayName}&background=064E3B&color=fff`;

  // Leaderboard data
  const friendsLeaderboard = [
    { rank: 1, name: 'Linh Chi', xp: '6.2k XP', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', isUser: false, trophyColor: 'text-yellow-500' },
    { rank: 2, name: 'Tuấn Anh', xp: '5.9k XP', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', isUser: false, trophyColor: 'text-gray-400' },
    { rank: 3, name: 'Ngọc Ánh', xp: '5.1k XP', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', isUser: false, trophyColor: 'text-amber-600' },
    { rank: 4, name: `${displayName} (Bạn)`, xp: '4.8k XP', avatar: displayAvatar, isUser: true },
  ];

  const globalLeaderboard = [
    { rank: 1, name: 'Alex Nguyen', xp: '12.4k XP', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', isUser: false, trophyColor: 'text-yellow-500' },
    { rank: 2, name: 'Jessica Taylor', xp: '10.8k XP', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', isUser: false, trophyColor: 'text-gray-400' },
    { rank: 3, name: 'Linh Chi', xp: '6.2k XP', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', isUser: false, trophyColor: 'text-amber-600' },
    { rank: 18, name: `${displayName} (Bạn)`, xp: '4.8k XP', avatar: displayAvatar, isUser: true },
  ];

  const leaderboard = leaderboardType === 'friends' ? friendsLeaderboard : globalLeaderboard;

  return (
    <div className="min-h-screen bg-[#f4f9f6] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Card Header */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 mb-8 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto">
            {/* Avatar Section with badge overlay */}
            <div className="relative">
              <img 
                src={displayAvatar} 
                alt={displayName} 
                className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover bg-gray-50"
                onError={(e) => { e.target.src = defaultAvatar; }}
              />
              <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#10B981] border-2 border-white flex items-center justify-center shadow-sm">
                <Award size={14} className="text-white" />
              </span>
            </div>

            {/* Profile info & progress bar */}
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Chào mừng trở lại, {displayName}!</h1>
              <p className="text-sm text-gray-500 mb-4 font-semibold">
                Học giả cấp độ 12 • {getJoinedDateText()}
              </p>
              
              {/* Level XP Progress Bar */}
              <div className="w-full sm:w-80">
                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-700 rounded-full" style={{ width: '75%' }}></div>
                </div>
                <div className="text-xs text-gray-400 font-bold">
                  750 / 1000 XP để lên cấp 13
                </div>
              </div>
            </div>
          </div>

          {/* Stats boxes on the right */}
          <div className="grid grid-cols-3 gap-3 w-full lg:w-auto">
            {/* Streak stat */}
            <div className="bg-[#eefcf5] border border-emerald-50 rounded-2xl p-4 flex flex-col items-center justify-center text-center min-w-[100px] sm:min-w-[120px]">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center mb-2">
                <Flame className="text-emerald-600 fill-emerald-600 animate-pulse" size={20} />
              </div>
              <span className="text-xl font-bold text-gray-900">{streakCount}</span>
              <span className="text-[10px] sm:text-xs text-gray-500 font-semibold mt-0.5">Ngày liên tiếp</span>
            </div>

            {/* XP stat */}
            <div className="bg-[#f5f3ff] border border-violet-50 rounded-2xl p-4 flex flex-col items-center justify-center text-center min-w-[100px] sm:min-w-[120px]">
              <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center mb-2">
                <Star className="text-violet-600 fill-violet-600" size={20} />
              </div>
              <span className="text-xl font-bold text-gray-900">4.8k</span>
              <span className="text-[10px] sm:text-xs text-gray-500 font-semibold mt-0.5">Tổng XP</span>
            </div>

            {/* Rank stat */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex flex-col items-center justify-center text-center min-w-[100px] sm:min-w-[120px]">
              <div className="w-10 h-10 rounded-full bg-gray-200/60 flex items-center justify-center mb-2">
                <Trophy className="text-gray-700" size={20} />
              </div>
              <span className="text-xl font-bold text-gray-900">#4</span>
              <span className="text-[10px] sm:text-xs text-gray-500 font-semibold mt-0.5">Hạng tuần</span>
            </div>
          </div>
        </div>

        {/* Main Grid: Left and Right Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column (8 cols): Badges & Certificates */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Badges & Titles Section */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900">Huy hiệu & Danh hiệu</h2>
                <button className="text-xs font-bold text-emerald-600 hover:text-emerald-800 transition-colors">
                  Xem tất cả
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Early Bird Badge (Unlocked) */}
                <div className="bg-white border-2 border-emerald-500/10 rounded-2xl p-5 flex flex-col items-center text-center hover:shadow-md hover:border-emerald-500/20 transition-all">
                  <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center mb-3 text-white shadow-sm shadow-emerald-500/20">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1">Early Bird</h3>
                  <p className="text-xs text-gray-500 mb-4 max-w-[200px] leading-relaxed">
                    Hoàn thành 10 bài học trước 8 sáng
                  </p>
                  <span className="px-3 py-1 bg-[#eefcf5] text-emerald-600 text-[10px] font-black rounded-full tracking-wider uppercase">
                    ĐÃ MỞ KHÓA
                  </span>
                </div>

                {/* Grammar Master Badge (Unlocked) */}
                <div className="bg-white border-2 border-violet-500/10 rounded-2xl p-5 flex flex-col items-center text-center hover:shadow-md hover:border-violet-500/20 transition-all">
                  <div className="w-12 h-12 rounded-full bg-violet-500 flex items-center justify-center mb-3 text-white shadow-sm shadow-violet-500/20">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1">Grammar Master</h3>
                  <p className="text-xs text-gray-500 mb-4 max-w-[200px] leading-relaxed">
                    Đạt điểm tuyệt đối trong 5 bài kiểm tra ngữ pháp
                  </p>
                  <span className="px-3 py-1 bg-violet-50 text-violet-600 text-[10px] font-black rounded-full tracking-wider uppercase">
                    ĐÃ MỞ KHÓA
                  </span>
                </div>

                {/* 30-Day Streak Badge (Locked) */}
                <div className="bg-gray-50/60 border border-gray-100 rounded-2xl p-5 flex flex-col items-center text-center opacity-80 transition-all">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mb-3 text-gray-500">
                    <Calendar size={22} />
                  </div>
                  <h3 className="font-bold text-gray-400 text-sm mb-1">30-Day Streak</h3>
                  <p className="text-xs text-gray-400 mb-4 max-w-[200px] leading-relaxed">
                    Duy trì học tập liên tục trong 30 ngày
                  </p>
                  
                  {/* Progress bar for streak badge */}
                  <div className="w-32 mb-2">
                    <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-gray-400 rounded-full" style={{ width: '46%' }}></div>
                    </div>
                  </div>

                  <span className="px-3 py-1 bg-gray-100 text-gray-500 text-[10px] font-black rounded-full tracking-wider uppercase">
                    14/30 ngày
                  </span>
                </div>

                {/* Polyglot Badge (Locked) */}
                <div className="bg-gray-50/60 border border-gray-100 rounded-2xl p-5 flex flex-col items-center text-center opacity-80 transition-all">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mb-3 text-gray-500">
                    <Globe size={22} />
                  </div>
                  <h3 className="font-bold text-gray-400 text-sm mb-1">Polyglot</h3>
                  <p className="text-xs text-gray-400 mb-4 max-w-[200px] leading-relaxed">
                    Bắt đầu học 3 ngôn ngữ khác nhau
                  </p>
                  <span className="px-3 py-1 bg-gray-100 text-gray-400 text-[10px] font-black rounded-full tracking-wider uppercase flex items-center gap-1">
                    <Lock size={10} /> KHÓA
                  </span>
                </div>
              </div>
            </div>

            {/* Course Certificates Section */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Chứng chỉ khóa học</h2>
              
              <div className="space-y-4">
                {/* Certificate 1 */}
                <div className="border border-gray-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-500/20 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50/70 border border-emerald-100/50 flex items-center justify-center text-emerald-600 shrink-0">
                      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base">Tiếng Anh Giao Tiếp Cơ Bản (A1)</h3>
                      <p className="text-xs text-gray-400 mt-1 font-semibold">
                        Hoàn thành: 12/02/2024 • Điểm: 94%
                      </p>
                    </div>
                  </div>
                  
                  <button className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#064E3B] hover:bg-[#043427] text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-[#064E3B]/10 cursor-pointer self-start sm:self-auto">
                    <Download size={14} />
                    Tải xuống
                  </button>
                </div>

                {/* Certificate 2 */}
                <div className="border border-gray-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-500/20 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50/70 border border-emerald-100/50 flex items-center justify-center text-emerald-600 shrink-0">
                      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base">Ngữ pháp Nâng cao: Câu điều kiện</h3>
                      <p className="text-xs text-gray-400 mt-1 font-semibold">
                        Hoàn thành: 28/03/2024 • Điểm: 88%
                      </p>
                    </div>
                  </div>
                  
                  <button className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#064E3B] hover:bg-[#043427] text-white text-xs font-bold rounded-xl transition-all shadow-sm shadow-[#064E3B]/10 cursor-pointer self-start sm:self-auto">
                    <Download size={14} />
                    Tải xuống
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column (4 cols): Leaderboard & Weekly Goals */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Leaderboard Section */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-extrabold text-gray-900 tracking-tight">Bảng xếp hạng</h2>
                
                {/* Friends / Global Toggle */}
                <div className="bg-gray-100 rounded-full p-1 flex gap-1 text-[10px] font-bold">
                  <button 
                    onClick={() => setLeaderboardType('friends')}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      leaderboardType === 'friends' 
                        ? 'bg-white text-gray-800 shadow-sm' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Bạn bè
                  </button>
                  <button 
                    onClick={() => setLeaderboardType('global')}
                    className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                      leaderboardType === 'global' 
                        ? 'bg-white text-gray-800 shadow-sm' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Toàn cầu
                  </button>
                </div>
              </div>

              {/* Leaderboard List */}
              <div className="space-y-3 mb-6">
                {leaderboard.map((item, idx) => (
                  <div 
                    key={idx}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      item.isUser 
                        ? 'bg-[#eefcf5] border-[#10B981]/30 ring-1 ring-[#10B981]/10' 
                        : 'bg-white border-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Rank Number */}
                      <span className={`w-5 text-center text-sm font-extrabold ${
                        item.rank === 1 ? 'text-yellow-500' :
                        item.rank === 2 ? 'text-gray-400' :
                        item.rank === 3 ? 'text-amber-600' : 'text-gray-500'
                      }`}>
                        {item.rank}
                      </span>
                      
                      {/* Avatar */}
                      <img 
                        src={item.avatar} 
                        alt={item.name} 
                        className="w-9 h-9 rounded-full object-cover border border-gray-100"
                        onError={(e) => { e.target.src = defaultAvatar; }}
                      />

                      {/* Name & XP */}
                      <div>
                        <p className={`text-xs font-bold text-gray-900 truncate max-w-[110px] ${item.isUser ? 'text-[#064E3B]' : ''}`}>
                          {item.name}
                        </p>
                        <p className="text-[10px] text-gray-400 font-semibold">{item.xp}</p>
                      </div>
                    </div>

                    {/* Trophy Icon or BẠN badge */}
                    <div>
                      {item.isUser ? (
                        <span className="text-[9px] font-black tracking-wider text-emerald-700 bg-emerald-100/60 px-2.5 py-1 rounded-md uppercase">
                          BẠN
                        </span>
                      ) : (
                        item.rank <= 3 && (
                          <Trophy className={`${item.trophyColor} fill-current`} size={16} />
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Challenge Button */}
              <button className="w-full py-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                Thử thách bạn bè
              </button>
            </div>

            {/* Weekly Goal Section */}
            <div className="bg-[#064E3B] rounded-3xl p-6 text-white shadow-lg shadow-emerald-950/20 relative overflow-hidden">
              {/* Background accent glow */}
              <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-emerald-500/10 blur-xl"></div>
              
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Flag size={16} className="text-emerald-300 fill-emerald-300" />
                </div>
                <h3 className="font-extrabold text-sm tracking-wide">Mục tiêu tuần</h3>
              </div>

              <p className="text-xs text-emerald-100 mb-6 font-medium leading-relaxed">
                Hoàn thành 1000 XP để nhận Rương Vàng!
              </p>

              {/* Goal Progress bar */}
              <div className="space-y-2.5">
                <div className="w-full h-2 bg-emerald-950/50 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full" style={{ width: '80%' }}></div>
                </div>
                
                <div className="flex justify-between items-center text-[10px] font-black text-emerald-200/90 tracking-wider">
                  <span>800 XP</span>
                  <span>1000 XP</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Achievements;
