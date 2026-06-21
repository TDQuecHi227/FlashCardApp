import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, Settings, Bell, HelpCircle, Search, Plus } from 'lucide-react';

const AdminLayout = () => {
  const location = useLocation();

  const navigation = [
    { name: 'Tổng quan hệ thống', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Quản lý người dùng', href: '/admin/users', icon: Users },
    { name: 'Giám sát khóa học', href: '/admin/courses', icon: BookOpen },
    { name: 'Cài đặt', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7f5] flex">
      {/* Sidebar */}
      <div className="w-64 bg-[#045e3f] text-white flex flex-col fixed h-full z-10">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-[#045e3f] font-black text-xl">E</span>
            </div>
            <span className="font-bold text-xl tracking-wide">EduLingo</span>
          </div>
          <p className="text-green-200 text-xs font-semibold px-1">Bảng điều khiển quản trị</p>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {navigation.map((item) => {
            const isActive = location.pathname.includes(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                  isActive 
                    ? 'bg-[#0f7652] text-white' 
                    : 'text-green-100 hover:bg-[#066a48] hover:text-white'
                }`}
              >
                <item.icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4">
          <button className="w-full flex items-center justify-center gap-2 py-3 bg-[#0f7652] hover:bg-[#158f64] text-white rounded-xl text-sm font-bold transition-colors">
            <Plus size={16} /> Khóa học mới
          </button>
        </div>
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="bg-white h-20 border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm đơn hàng, khóa học, học viên..." 
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:bg-white focus:border-green-300 transition-all"
            />
          </div>

          <div className="flex items-center gap-5">
            <button className="text-gray-400 hover:text-gray-600 relative">
              <Bell size={20} />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button className="text-gray-400 hover:text-gray-600">
              <HelpCircle size={20} />
            </button>
            <div className="h-8 w-px bg-gray-200 mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900">Bảng điều khiển Admin</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">QUẢN TRỊ VIÊN CẤP CAO</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-100 overflow-hidden border-2 border-white shadow-sm">
                <img src="https://i.pravatar.cc/150?img=11" alt="Admin" className="w-full h-full object-cover"/>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
