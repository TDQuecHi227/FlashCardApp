import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import { Bell, ShoppingBag, BookOpen, BarChart2, Compass, Users } from 'lucide-react';

const TeacherLayout = () => {
  const [user, setUser] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchUser = async () => {
      const isLoggedIn = localStorage.getItem('isLoggedIn');
      const role = localStorage.getItem('role');
      if (isLoggedIn === 'true' && role === 'teacher') {
        try {
          const res = await authService.getProfile('teacher');
          setUser(res.data);
        } catch (error) {
          console.error('Failed to fetch teacher profile', error);
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('role');
          navigate('/login');
        }
      } else if (isLoggedIn !== 'true') {
        navigate('/login');
      } else {
        // Wrong role — send to appropriate page
        navigate('/');
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try { await authService.logout(); } catch {}
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('role');
    setUser(null);
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Trang chủ' },
    { to: '/teacher/dashboard', label: 'Dashboard' },
    { to: '/teacher/courses', label: 'Khóa học' },
    { to: '#', label: 'Khám phá' },
    { to: '#', label: 'Cộng đồng' },
  ];

  const getLinkClass = (path) => {
    if (path === '#') return 'text-sm font-semibold text-gray-500 hover:text-[#064E3B] px-4 py-2 rounded-full hover:bg-gray-50 transition-all';
    const isActive = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
    return isActive
      ? 'text-sm font-bold text-white bg-[#064E3B] px-4 py-2 rounded-full transition-all'
      : 'text-sm font-semibold text-gray-500 hover:text-[#064E3B] px-4 py-2 rounded-full hover:bg-gray-50 transition-all';
  };

  return (
    <div className="min-h-screen bg-[#f5f7f5] font-sans text-gray-900 flex flex-col">
      {/* Teacher Header */}
      <nav className="fixed w-full top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/teacher/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#1f3f2d] rounded-lg flex items-center justify-center">
                <BookOpen size={18} className="text-white" />
              </div>
              <span className="text-lg font-bold text-[#1f3f2d] tracking-tight">EduLingo</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link key={link.label} to={link.to} className={getLinkClass(link.to)}>
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/teacher/courses"
                className="flex items-center gap-2 px-4 py-2 bg-[#1f3f2d] hover:bg-[#152a1e] text-white text-sm font-bold rounded-full transition-all shadow-md shadow-green-900/20"
              >
                <span>+ Tạo khóa học mới</span>
              </Link>

              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative transition-colors">
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
              </button>

              <div className="h-6 w-px bg-gray-200"></div>

              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2 hover:opacity-85 transition-opacity cursor-pointer"
                  >
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900 leading-tight">{user.profile?.fullName || user.username}</p>
                      <p className="text-[10px] text-[#10B981] font-bold uppercase tracking-wide">Teacher</p>
                    </div>
                    <img
                      src={user.profile?.avatarUrl || `https://ui-avatars.com/api/?name=${user.username}&background=10B981&color=fff`}
                      className="w-9 h-9 rounded-full border-2 border-[#10B981] object-cover"
                      alt="Avatar"
                    />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-50">
                        <p className="text-sm font-bold text-gray-900 truncate">{user.profile?.fullName || user.username}</p>
                        <p className="text-xs text-[#10B981] font-semibold">Giảng viên</p>
                      </div>
                      <Link
                        to="/teacher/dashboard"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors font-semibold"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        <BarChart2 size={15} /> Dashboard
                      </Link>
                      <Link
                        to="/teacher/courses"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors font-semibold"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        <BookOpen size={15} /> Quản lý khóa học
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50 mt-1 font-bold cursor-pointer"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-9 h-9 bg-gray-100 rounded-full animate-pulse" />
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 pt-16">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#1a2e21] text-white mt-12">
        <div className="max-w-7xl mx-auto px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center">
                <BookOpen size={15} className="text-[#10B981]" />
              </div>
              <span className="font-bold text-base">EduLingo</span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed">Học tiếng Anh thông minh và hiệu quả cùng lộ trình cá nhân hóa tại EduLingo.</p>
          </div>
          {[
            { title: 'HỌC TẬP', links: ['Tất cả khóa học', 'Lộ trình học tập', 'Kỳ thi thử IELTS', 'Thư viện tài liệu'] },
            { title: 'CÔNG TY', links: ['Về chúng tôi', 'Tuyển dụng', 'Blog giáo dục', 'Liên hệ'] },
            { title: 'PHÁP LÝ', links: ['Điều khoản dịch vụ', 'Chính sách bảo mật', 'Chính sách hoàn tiền', 'Câu hỏi thường gặp'] },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="font-bold text-xs tracking-wider text-gray-400 mb-4">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l}><a href="#" className="text-gray-300 hover:text-white text-xs transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 text-center py-4 text-xs text-gray-500">
          © 2024 EduLingo. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default TeacherLayout;
