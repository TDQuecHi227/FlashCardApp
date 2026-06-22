import React, { useState, useEffect } from 'react';
import { Download, Calendar, Filter, Eye, Flag, CheckCircle, AlertCircle, X, Check, XCircle, ChevronDown, DollarSign, TrendingUp, BookOpen } from 'lucide-react';
import { getPendingCourses, moderateCourse } from '../../services/api';
import { toast } from '../../components/common/Toast';

const CourseMonitor = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ isOpen: false, courseId: null, note: '' });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await getPendingCourses();
      // Assume res.courses contains the array of courses
      setCourses(res.courses || []);
    } catch (error) {
      console.error("Failed to fetch pending courses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleApprove = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn duyệt khóa học này? Khóa học sẽ được đăng bán ngay lập tức.")) return;
    try {
      await moderateCourse(id, { status: 'published' });
      toast.success("Đã duyệt khóa học thành công!");
      fetchCourses();
    } catch (error) {
      toast.error(error.message || "Lỗi khi duyệt khóa học.");
    }
  };

  const handleReject = async () => {
    if (!rejectModal.note.trim()) return toast.error("Vui lòng nhập lý do từ chối!");
    try {
      await moderateCourse(rejectModal.courseId, { status: 'rejected', reviewNote: rejectModal.note });
      toast.error("Đã từ chối khóa học!");
      setRejectModal({ isOpen: false, courseId: null, note: '' });
      fetchCourses();
    } catch (error) {
      toast.error(error.message || "Lỗi khi từ chối khóa học.");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Reject Modal */}
      {rejectModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-[450px] shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Từ chối khóa học</h3>
            <p className="text-sm text-gray-500 mb-4">Vui lòng cung cấp lý do để giáo viên có thể chỉnh sửa lại.</p>
            <textarea 
              autoFocus
              className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-red-500 resize-none text-sm mb-4"
              rows={4}
              placeholder="Nhập lý do chi tiết..."
              value={rejectModal.note}
              onChange={e => setRejectModal({...rejectModal, note: e.target.value})}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setRejectModal({isOpen: false, courseId: null, note: ''})} className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg">Hủy</button>
              <button onClick={handleReject} className="px-5 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg">Xác nhận Từ chối</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Giám sát Sản phẩm & Đơn hàng</h1>
          <p className="text-sm text-gray-500">Quản lý kho nội dung và theo dõi hiệu suất giao dịch.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-lg shadow-sm hover:bg-gray-50">
            <Calendar size={16} /> Tháng này <ChevronDown size={14}/>
          </button>
          <button className="flex items-center gap-2 px-5 py-2 bg-[#045e3f] text-white text-sm font-bold rounded-lg shadow-sm hover:bg-[#06734d]">
            <Download size={16} /> Xuất báo cáo
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-yellow-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-5 opacity-20"><BookOpen size={60} className="text-yellow-600"/></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="text-sm font-bold text-gray-600">Khóa học chờ duyệt</p>
            <div className="w-8 h-8 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center"><AlertCircle size={18}/></div>
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-2 relative z-10">{courses.length}</h2>
          <p className="text-xs font-bold text-yellow-600 flex items-center gap-1 relative z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span> 12 bị gắn cờ ưu tiên cao
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-green-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-5 opacity-10"><BookOpen size={60} className="text-green-600"/></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="text-sm font-bold text-gray-600">Khóa học đang hoạt động</p>
            <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center"><CheckCircle size={18}/></div>
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-2 relative z-10">1,284</h2>
          <p className="text-xs font-bold text-green-600 flex items-center gap-1 relative z-10">
            <TrendingUp size={14}/> +5.2% tăng so với tháng trước
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-5 opacity-10"><DollarSign size={60} className="text-blue-600"/></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="text-sm font-bold text-gray-600">Tổng doanh số (Tháng)</p>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><DollarSign size={18}/></div>
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-2 relative z-10">$24,580</h2>
          <p className="text-xs font-bold text-blue-600 flex items-center gap-1 relative z-10">
            Theo đúng lộ trình vượt mục tiêu 8%
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-red-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-5 opacity-10"><XCircle size={60} className="text-red-600"/></div>
          <div className="flex justify-between items-start mb-4 relative z-10">
            <p className="text-sm font-bold text-gray-600">Yêu cầu hoàn tiền</p>
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"><XCircle size={18}/></div>
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-2 relative z-10">18</h2>
          <p className="text-xs font-bold text-red-600 flex items-center gap-1 relative z-10">
            <AlertCircle size={14}/> 3 sắp hết hạn (Cần xử lý)
          </p>
        </div>
      </div>

      {/* Main Table Area */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm mb-8">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex gap-6">
            <button className="text-[#045e3f] font-bold text-sm border-b-2 border-[#045e3f] pb-4 -mb-4 px-1">
              [Khóa học] <span className="ml-1 text-xs bg-green-100 text-green-800 py-0.5 px-1.5 rounded-full">{courses.length}</span>
            </button>
            <button className="text-gray-500 font-bold text-sm hover:text-gray-700 pb-4 -mb-4 px-1 transition-colors">
              [Đơn hàng]
            </button>
          </div>
          <button className="flex items-center gap-2 text-sm font-bold text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50">
            <Filter size={16}/> Lọc: Tất cả danh mục
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tên khóa học</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Giáo viên</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Giá</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Danh mục</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Trạng thái</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-gray-500">Đang tải dữ liệu...</td>
                </tr>
              ) : courses.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-gray-500">Không có khóa học nào đang chờ duyệt.</td>
                </tr>
              ) : (
                courses.map(course => (
                  <tr key={course._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-500">#{course._id.slice(-4).toUpperCase()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                          <BookOpen size={18}/>
                        </div>
                        <span className="font-bold text-gray-900">{course.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{course.teacherId?.username || 'Unknown'}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{course.originalPrice ? `$${course.originalPrice}` : 'Miễn phí'}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700 uppercase tracking-wide">
                        {course.category || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-orange-600">
                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                        <span className="text-sm font-bold">Chờ duyệt</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleApprove(course._id)} className="px-4 py-1.5 bg-[#045e3f] text-white text-xs font-bold rounded-lg hover:bg-[#06734d] transition-colors shadow-sm flex items-center gap-1"><Check size={14}/> Duyệt</button>
                        <button onClick={() => setRejectModal({isOpen: true, courseId: course._id, note: ''})} className="px-4 py-1.5 bg-gray-100 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1"><X size={14}/> Từ chối</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
              
              {/* Hardcoded sample approved and flagged rows for UI completeness as requested */}
              {!loading && (
                <>
                  <tr className="hover:bg-gray-50/50 transition-colors opacity-60">
                    <td className="px-6 py-4 text-sm text-gray-500">#C-8402</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                          <BookOpen size={18}/>
                        </div>
                        <span className="font-bold text-gray-900">Mastering Business Idioms</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">Dr. Sarah Jenkins</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">$89.00</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 uppercase tracking-wide">Business</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-green-600">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-bold">Đã xuất bản</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3 text-gray-400">
                        <button className="hover:text-green-600"><Eye size={18}/></button>
                        <button className="hover:text-red-500"><Flag size={18}/></button>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50/50 transition-colors opacity-60">
                    <td className="px-6 py-4 text-sm text-gray-500">#C-8551</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                          <AlertCircle size={18}/>
                        </div>
                        <span className="font-bold text-gray-900">Basic English Speaking</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">Unknown Author</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">$25.00</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600 uppercase tracking-wide">General</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-red-600">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <span className="text-sm font-bold">Bị gắn cờ</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-1 text-gray-400 hover:text-gray-900 rounded">⋮⋮</button>
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
          <span>Hiển thị 1 đến {Math.max(10, courses.length + 2)} trong tổng số 1,284 kết quả</span>
          <div className="flex gap-1">
            <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">‹</button>
            <button className="w-8 h-8 flex items-center justify-center bg-[#045e3f] text-white font-bold rounded-lg shadow-sm">1</button>
            <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">2</button>
            <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">3</button>
            <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50">›</button>
          </div>
        </div>
      </div>

      {/* Bottom Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-extrabold text-gray-900 text-lg">Giảng viên tiêu biểu</h3>
            <button className="text-sm font-bold text-[#045e3f] hover:underline">Xem tất cả</button>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-4">
                <img src="https://i.pravatar.cc/150?img=68" alt="Prof" className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />
                <div>
                  <h4 className="font-bold text-gray-900">Prof. James Wilson</h4>
                  <p className="text-xs text-gray-500">12 Khóa học • 1,450 Học sinh</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-[#045e3f] text-lg">$12,400</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">THU NHẬP (THÁNG)</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-4">
                <img src="https://i.pravatar.cc/150?img=47" alt="Emma" className="w-12 h-12 rounded-full border-2 border-white shadow-sm" />
                <div>
                  <h4 className="font-bold text-gray-900">Emma Richardson</h4>
                  <p className="text-xs text-gray-500">8 Khóa học • 890 Học sinh</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-[#045e3f] text-lg">$8,200</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">THU NHẬP (THÁNG)</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#045e3f] rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>
          <h3 className="font-extrabold text-lg mb-2 relative z-10">Sức khỏe nền tảng</h3>
          <p className="text-xs text-green-200 mb-8 leading-relaxed relative z-10">Độ ổn định của hệ thống và tỷ lệ giao dịch thành công.</p>
          
          <div className="space-y-6 relative z-10">
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-white">Tỷ lệ thành công</span>
                <span className="text-green-300">99.2%</span>
              </div>
              <div className="w-full bg-black/20 rounded-full h-1.5">
                <div className="bg-green-400 h-1.5 rounded-full shadow-[0_0_10px_rgba(74,222,128,0.5)]" style={{width: '99.2%'}}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-white">Yêu cầu hỗ trợ</span>
                <span className="text-orange-300">4 Đang chờ</span>
              </div>
              <div className="w-full bg-black/20 rounded-full h-1.5">
                <div className="bg-orange-400 h-1.5 rounded-full" style={{width: '30%'}}></div>
              </div>
            </div>
            
            <button className="w-full mt-4 py-3 bg-white text-[#045e3f] rounded-xl text-sm font-bold shadow-md hover:bg-green-50 transition-colors">
              Kiểm tra hệ thống
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseMonitor;
