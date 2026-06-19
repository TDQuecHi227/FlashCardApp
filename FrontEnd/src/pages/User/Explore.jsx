import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Star, 
  ShoppingCart, 
  Award, 
  Flame, 
  Calendar, 
  Clock, 
  Users, 
  ChevronRight, 
  MessageSquare,
  Sparkles,
  BookOpen,
  Briefcase
} from 'lucide-react';

const Explore = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInstructorFilter, setSelectedInstructorFilter] = useState('all'); // 'all', 'native', 'ielts'

  // Featured Courses Mock Data
  const featuredCourses = [
    {
      id: 1,
      tag: "IELTS Intensive",
      tagColor: "bg-emerald-50 text-emerald-700 border-emerald-100",
      title: "IELTS Speaking 7.5+",
      rating: "4.9",
      students: "1.2k",
      progress: 80,
      price: "1.200.000đ",
      thumbnail: "https://images.unsplash.com/photo-1513258496099-481620d4ce8d?w=400"
    },
    {
      id: 2,
      tag: "Business",
      tagColor: "bg-blue-50 text-blue-700 border-blue-100",
      title: "Tiếng Anh Thương Mại",
      rating: "4.8",
      students: "850",
      progress: 65,
      price: "950.000đ",
      thumbnail: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400"
    },
    {
      id: 3,
      tag: "Grammar",
      tagColor: "bg-purple-50 text-purple-700 border-purple-100",
      title: "Ngữ pháp cốt lõi",
      rating: "4.7",
      students: "2.1k",
      progress: 90,
      price: "500.000đ",
      thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400"
    },
    {
      id: 4,
      tag: "Advanced",
      tagColor: "bg-orange-50 text-orange-700 border-orange-100",
      title: "Advanced Communication",
      rating: "4.8",
      students: "940",
      progress: 70,
      price: "1.500.000đ",
      thumbnail: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400"
    }
  ];

  // Top Instructors Mock Data
  const instructors = [
    {
      id: 1,
      name: "Ms. Sarah J.",
      role: "IELTS Specialist (8.5)",
      rating: "4.9",
      hours: "2k+",
      tags: ["IELTS", "Oxford CE"],
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      isNative: false,
      isIelts: true
    },
    {
      id: 2,
      name: "Mr. David M.",
      role: "Business English Coach",
      rating: "5.0",
      hours: "1.5k+",
      tags: ["Business", "Native"],
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      isNative: true,
      isIelts: false
    },
    {
      id: 3,
      name: "Ms. Elena V.",
      role: "Conversation Guru",
      rating: "4.8",
      hours: "2.2k+",
      tags: ["Speaking", "Beginner"],
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
      isNative: true,
      isIelts: false
    },
    {
      id: 4,
      name: "Mr. Thomas K.",
      role: "Academic Writing",
      rating: "4.9",
      hours: "4k+",
      tags: ["Writing", "Advanced"],
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      isNative: false,
      isIelts: true
    }
  ];

  // Filtered Instructors logic
  const filteredInstructors = instructors.filter(inst => {
    if (selectedInstructorFilter === 'native') return inst.isNative;
    if (selectedInstructorFilter === 'ielts') return inst.isIelts;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f4f9f6] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section Banner */}
        <div className="bg-[#064E3B] rounded-3xl p-8 md:p-12 text-white relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8 mb-12 shadow-xl shadow-green-950/15">
          {/* Background Ambient Glow */}
          <div className="absolute -right-24 -top-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-xl space-y-6 z-10 text-center lg:text-left">
            <h1 className="text-3xl md:text-5xl font-black leading-tight text-white tracking-tight">
              Khóa học IELTS 8.0<br/>chuyên sâu
            </h1>
            <p className="text-emerald-100 text-sm md:text-base leading-relaxed font-medium">
              Lộ trình cá nhân hóa giúp bạn bứt phá điểm số trong thời gian ngắn nhất.
            </p>
            <button className="px-7 py-3 bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-bold rounded-full transition-all shadow-lg shadow-emerald-950/20 cursor-pointer inline-block transform hover:-translate-y-0.5">
              Tìm hiểu ngay
            </button>
          </div>

          {/* Laptop Mockup */}
          <div className="hidden lg:block relative w-[420px] h-[260px] shrink-0 z-10">
            {/* Screen shell */}
            <div className="absolute top-0 left-4 right-4 bottom-4 bg-[#0a0f0d] rounded-t-2xl border-4 border-[#2b3531] shadow-2xl overflow-hidden flex flex-col">
              {/* Inner Screen Dashboard Mockup */}
              <div className="flex-grow p-4 bg-gradient-to-br from-[#064E3B]/80 to-[#022018]/95 text-white font-sans flex flex-col justify-between">
                {/* Top Header Mockup */}
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[8px] opacity-80">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span className="font-mono text-white/50 ml-1">ielts-study-path.json</span>
                  </div>
                  <div className="bg-white/10 px-1.5 py-0.5 rounded text-[6px] tracking-wider uppercase">Active</div>
                </div>
                
                {/* Center content mockup */}
                <div className="flex-grow flex items-center justify-between gap-3 py-3">
                  <div className="flex-1 space-y-2.5">
                    <div className="bg-[#10B981]/15 border border-[#10B981]/25 rounded-lg p-2">
                      <h4 className="text-[10px] font-black text-emerald-400 leading-none">IELTS Target 8.0</h4>
                      <p className="text-[6px] text-gray-300 mt-1 leading-normal font-medium">Lộ trình 90 ngày bứt phá kỹ năng Nghe - Nói - Đọc - Viết</p>
                    </div>
                    <div className="flex gap-2">
                      <div className="bg-white/5 flex-1 rounded-lg p-1.5 text-center border border-white/5">
                        <span className="text-[9px] font-extrabold block text-emerald-300">45</span>
                        <span className="text-[5px] text-gray-400 block leading-none mt-0.5">Bài học</span>
                      </div>
                      <div className="bg-white/5 flex-1 rounded-lg p-1.5 text-center border border-white/5">
                        <span className="text-[9px] font-extrabold block text-emerald-300">12k+</span>
                        <span className="text-[5px] text-gray-400 block leading-none mt-0.5">Học viên</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Mock Chart */}
                  <div className="w-28 h-full bg-black/40 rounded-lg border border-white/5 p-2 flex flex-col justify-between">
                    <span className="text-[6px] text-gray-400 block font-mono font-bold">Performance</span>
                    <div className="flex-grow flex items-end gap-1.5 justify-center py-1.5">
                      <div className="w-2.5 bg-emerald-500/20 rounded-t h-[40%] transition-all" />
                      <div className="w-2.5 bg-emerald-500/40 rounded-t h-[60%] transition-all" />
                      <div className="w-2.5 bg-emerald-500/70 rounded-t h-[75%] transition-all" />
                      <div className="w-2.5 bg-[#10B981] rounded-t h-[95%] transition-all" />
                    </div>
                    <span className="text-[5px] text-emerald-400 text-center font-black font-mono">Band 8.0 Achieved</span>
                  </div>
                </div>
                
                {/* Screen bottom footer mockup */}
                <div className="flex items-center justify-between text-[7px] text-gray-400 pt-1.5 border-t border-white/5 font-semibold">
                  <span>EduLingo Academic Board</span>
                  <span className="text-emerald-400 font-bold">System Online</span>
                </div>
              </div>
            </div>
            
            {/* Keyboard / Laptop Base base */}
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-[#1f2723] rounded-b-2xl border-t border-[#3d4b45] shadow-lg flex items-center justify-center">
              {/* Trackpad notch */}
              <div className="w-16 h-1 bg-[#151c19] rounded-b" />
            </div>
          </div>
        </div>

        {/* Search Bar Block (Overlapping) */}
        <div className="relative max-w-3xl mx-auto -mt-20 z-20 mb-16 px-4">
          <div className="bg-white p-2 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-2">
            <Search className="w-5 h-5 text-gray-400 ml-3 shrink-0" />
            <input 
              type="text" 
              placeholder="Bạn muốn học gì hôm nay?" 
              className="flex-grow px-3 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="px-6 py-3 bg-[#064E3B] hover:bg-[#043427] text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer shrink-0">
              Tìm kiếm
            </button>
          </div>
          
          {/* Popular pills */}
          <div className="flex justify-center items-center flex-wrap gap-2.5 mt-4 text-xs">
            <span className="text-gray-400 font-bold">Phổ biến:</span>
            <button 
              onClick={() => setSearchQuery('IELTS')} 
              className="px-4 py-1.5 bg-white hover:bg-emerald-50 border border-gray-100 hover:border-emerald-100 text-gray-600 hover:text-[#064E3B] rounded-full font-bold transition-all shadow-sm cursor-pointer"
            >
              IELTS
            </button>
            <button 
              onClick={() => setSearchQuery('Business')} 
              className="px-4 py-1.5 bg-white hover:bg-emerald-50 border border-gray-100 hover:border-emerald-100 text-gray-600 hover:text-[#064E3B] rounded-full font-bold transition-all shadow-sm cursor-pointer"
            >
              Business
            </button>
            <button 
              onClick={() => setSearchQuery('Grammar')} 
              className="px-4 py-1.5 bg-white hover:bg-emerald-50 border border-gray-100 hover:border-emerald-100 text-gray-600 hover:text-[#064E3B] rounded-full font-bold transition-all shadow-sm cursor-pointer"
            >
              Grammar
            </button>
          </div>
        </div>

        {/* Featured Courses Section */}
        <section className="mb-16">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">Khóa học nổi bật</h2>
              <p className="text-xs text-gray-400 font-semibold mt-1">Lộ trình học tập chuyên sâu được thiết kế bởi hội đồng học thuật</p>
            </div>
            <Link to="/courses" className="text-xs font-bold text-emerald-600 hover:text-emerald-800 transition-colors flex items-center gap-1 group">
              Xem tất cả <span className="transform group-hover:translate-x-0.5 transition-transform">→</span>
            </Link>
          </div>

          {/* Grid Layout 4 cols */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCourses.map((course) => (
              <div 
                key={course.id} 
                className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col group"
              >
                {/* Course Thumbnail */}
                <div className="relative h-40 bg-gray-100 overflow-hidden">
                  <img 
                    src={course.thumbnail} 
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className={`absolute top-3.5 left-3.5 px-3 py-1 rounded-md text-[10px] font-black border uppercase tracking-wider ${course.tagColor}`}>
                    {course.tag}
                  </span>
                </div>

                {/* Course Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-sm group-hover:text-[#064E3B] transition-colors line-clamp-2 leading-snug mb-1">
                      {course.title}
                    </h3>
                    
                    {/* Rating info */}
                    <div className="flex items-center gap-1 text-[11px] text-gray-500 font-bold mb-3">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span>{course.rating}</span>
                      <span className="text-gray-300 font-normal">|</span>
                      <span>({course.students} học viên)</span>
                    </div>

                    {/* Green thick progress line */}
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-4">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${course.progress}%` }}></div>
                    </div>
                  </div>

                  {/* Pricing and Cart */}
                  <div className="flex items-center justify-between border-t border-gray-50 pt-3.5 mt-auto">
                    <span className="text-sm font-black text-[#064E3B]">
                      {course.price}
                    </span>
                    
                    <button className="p-2 bg-[#f4f9f6] text-[#064E3B] hover:bg-[#064E3B] hover:text-white rounded-full transition-all cursor-pointer">
                      <ShoppingCart size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Top Instructors Section */}
        <section className="mb-16">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">Giảng viên hàng đầu</h2>
              <p className="text-xs text-gray-400 font-semibold mt-1">Đội ngũ giảng viên quốc tế giàu kinh nghiệm thực chiến</p>
            </div>

            {/* Native / IELTS Filter buttons */}
            <div className="bg-white rounded-full p-1.5 border border-gray-100 flex gap-1 text-[11px] font-bold self-start sm:self-auto shadow-sm">
              <button 
                onClick={() => setSelectedInstructorFilter('all')}
                className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                  selectedInstructorFilter === 'all' 
                    ? 'bg-[#064E3B] text-white shadow-sm' 
                    : 'text-gray-500 hover:text-[#064E3B]'
                }`}
              >
                Tất cả
              </button>
              <button 
                onClick={() => setSelectedInstructorFilter('native')}
                className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                  selectedInstructorFilter === 'native' 
                    ? 'bg-[#064E3B] text-white shadow-sm' 
                    : 'text-gray-500 hover:text-[#064E3B]'
                }`}
              >
                Bản xứ
              </button>
              <button 
                onClick={() => setSelectedInstructorFilter('ielts')}
                className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                  selectedInstructorFilter === 'ielts' 
                    ? 'bg-[#064E3B] text-white shadow-sm' 
                    : 'text-gray-500 hover:text-[#064E3B]'
                }`}
              >
                IELTS Examiner
              </button>
            </div>
          </div>

          {/* Grid Layout 4 cols */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredInstructors.map((inst) => (
              <div 
                key={inst.id} 
                className="bg-white rounded-3xl border border-gray-100 p-6 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-all duration-300"
              >
                {/* Avatar with active green dot */}
                <div className="relative mb-4">
                  <img 
                    src={inst.avatar} 
                    alt={inst.name}
                    className="w-18 h-18 rounded-full border-2 border-emerald-500 object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#10B981] border-2 border-white shadow-sm"></span>
                </div>

                {/* Info */}
                <h3 className="font-extrabold text-gray-900 text-sm">{inst.name}</h3>
                <p className="text-[11px] text-emerald-600 font-bold mt-0.5">{inst.role}</p>
                
                {/* Rating Info */}
                <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold mt-2 mb-4 bg-gray-50 px-2.5 py-1 rounded-full">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-gray-700">{inst.rating}</span>
                  <span className="text-gray-300 font-normal">|</span>
                  <span>({inst.hours} giờ dạy)</span>
                </div>

                {/* Skill Pills */}
                <div className="flex gap-2 mb-6">
                  {inst.tags.map((tag, idx) => (
                    <span 
                      key={idx} 
                      className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[9px] font-black rounded-md uppercase tracking-wider"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Booking Button */}
                <button className="w-full py-2.5 border border-emerald-600 text-emerald-600 hover:bg-emerald-50 text-xs font-black rounded-xl transition-all cursor-pointer">
                  Đặt lịch hẹn
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Section: Trending & Workshops */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column (5 cols) - Trending Topics */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="text-lg md:text-xl font-black text-gray-900 tracking-tight">Chủ đề thịnh hành</h2>
              <p className="text-xs text-gray-400 font-semibold mt-1">Xu hướng học tập phổ biến của cộng đồng tuần này</p>
            </div>

            {/* List items */}
            <div className="space-y-4">
              {/* Item 1 */}
              <div className="bg-white p-4.5 rounded-2xl border border-gray-100 hover:border-emerald-100 hover:shadow-sm transition-all duration-300 flex items-center justify-between group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-emerald-50/70 border border-emerald-100/50 flex items-center justify-center rounded-xl text-emerald-600 shrink-0">
                    <MessageSquare size={18} className="fill-emerald-50" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900">Slang & Idioms</h4>
                    <p className="text-[10px] text-gray-400 font-bold mt-0.5">250 khóa học mới</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </div>

              {/* Item 2 */}
              <div className="bg-white p-4.5 rounded-2xl border border-gray-100 hover:border-purple-100 hover:shadow-sm transition-all duration-300 flex items-center justify-between group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-purple-50/70 border border-purple-100/50 flex items-center justify-center rounded-xl text-purple-600 shrink-0">
                    <Flame size={18} className="fill-purple-50" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900">Grammar Hacks</h4>
                    <p className="text-[10px] text-gray-400 font-bold mt-0.5">120 bài giảng mới</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
              </div>

              {/* Item 3 */}
              <div className="bg-white p-4.5 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-sm transition-all duration-300 flex items-center justify-between group cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-blue-50/70 border border-blue-100/50 flex items-center justify-center rounded-xl text-blue-600 shrink-0">
                    <Briefcase size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900">Job Interviews</h4>
                    <p className="text-[10px] text-gray-400 font-bold mt-0.5">85 khóa đào tạo</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          </div>

          {/* Right Column (7 cols) - Live Workshops */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-lg md:text-xl font-black text-gray-900 tracking-tight">Live Workshops</h2>
                <p className="text-xs text-gray-400 font-semibold mt-1 font-sans">Tương tác trực tiếp với các chuyên gia học thuật hàng tuần</p>
              </div>
              <button className="text-[11px] font-black text-emerald-600 hover:underline cursor-pointer">
                Xem lịch tuần
              </button>
            </div>

            {/* Grid for two workshops */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Workshop 1 (Live) */}
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-all">
                {/* Visual Cover image */}
                <div className="relative h-28 bg-[#152a1e] overflow-hidden flex items-center justify-between p-4.5">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 to-emerald-900 opacity-90" />
                  <div className="absolute -left-6 -bottom-6 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
                  
                  <div className="z-10 flex flex-col justify-between h-full w-full">
                    <div className="flex justify-between items-start">
                      <span className="px-2.5 py-0.5 bg-red-600 text-white text-[9px] font-black rounded-md uppercase tracking-wider animate-pulse">
                        Trực tiếp
                      </span>
                      <span className="text-[10px] text-emerald-300 font-bold">20:00 - Hôm nay</span>
                    </div>
                    {/* Mock Graph or stats visual */}
                    <div className="flex gap-2 items-center">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/5">
                        <Sparkles size={14} className="text-emerald-300" />
                      </div>
                      <span className="text-[10px] font-mono text-emerald-200 uppercase font-black tracking-widest">IELTS Special</span>
                    </div>
                  </div>
                </div>

                {/* Content info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-sm leading-snug line-clamp-1">
                      Bí quyết đạt IELTS 8.0
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-1 font-semibold leading-relaxed line-clamp-2">
                      Chia sẻ từ Mr. David với 10 năm kinh nghiệm luyện thi tại BC.
                    </p>
                  </div>

                  {/* Attendees and action */}
                  <div className="flex items-center justify-between border-t border-gray-50 pt-3.5 mt-auto">
                    {/* Avatars group */}
                    <div className="flex -space-x-2.5 overflow-hidden">
                      <img 
                        className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white object-cover" 
                        src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=50" 
                        alt="User" 
                      />
                      <img 
                        className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white object-cover" 
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50" 
                        alt="User" 
                      />
                      <div className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white bg-[#064E3B] text-[7px] text-white flex items-center justify-center font-extrabold">
                        +45
                      </div>
                    </div>

                    <button className="px-4 py-2 bg-[#064E3B] hover:bg-[#043427] text-white text-[10px] font-black rounded-lg shadow-sm transition-all cursor-pointer">
                      Tham gia ngay
                    </button>
                  </div>
                </div>
              </div>

              {/* Workshop 2 (Upcoming) */}
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-all">
                {/* Visual Cover image */}
                <div className="relative h-28 bg-[#1f2937] overflow-hidden flex items-center justify-between p-4.5">
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-gray-800 opacity-95" />
                  <div className="absolute -left-6 -bottom-6 w-20 h-20 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />
                  
                  <div className="z-10 flex flex-col justify-between h-full w-full">
                    <div className="flex justify-between items-start">
                      <span className="px-2.5 py-0.5 bg-blue-600 text-white text-[9px] font-black rounded-md uppercase tracking-wider">
                        SẮP DIỄN RA
                      </span>
                      <span className="text-[10px] text-blue-300 font-bold">09:00 - Mai</span>
                    </div>
                    {/* Mock icon/symbol */}
                    <div className="flex gap-2 items-center">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/5">
                        <BookOpen size={14} className="text-blue-300" />
                      </div>
                      <span className="text-[10px] font-mono text-blue-200 uppercase font-black tracking-widest">Phát âm</span>
                    </div>
                  </div>
                </div>

                {/* Content info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-extrabold text-gray-900 text-sm leading-snug line-clamp-1">
                      Phát âm chuẩn Mỹ
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-1 font-semibold leading-relaxed line-clamp-2">
                      Luyện các âm tiết khó trong tiếng Anh giao tiếp chuyên nghiệp.
                    </p>
                  </div>

                  {/* Attendees and action */}
                  <div className="flex items-center justify-between border-t border-gray-50 pt-3.5 mt-auto">
                    {/* Avatars group */}
                    <div className="flex -space-x-2.5 overflow-hidden">
                      <img 
                        className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white object-cover" 
                        src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=50" 
                        alt="User" 
                      />
                      <img 
                        className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white object-cover" 
                        src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=50" 
                        alt="User" 
                      />
                      <div className="inline-block h-6.5 w-6.5 rounded-full ring-2 ring-white bg-gray-500 text-[7px] text-white flex items-center justify-center font-extrabold">
                        +28
                      </div>
                    </div>

                    <button className="px-4 py-2 border border-gray-200 text-gray-700 hover:bg-gray-50 text-[10px] font-black rounded-lg transition-all cursor-pointer">
                      Đặt lịch nhắc
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Explore;
