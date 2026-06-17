import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyCourses, createOrder, deleteOrder } from '../../services/api';

const MyCourses = () => {
  const [courses, setCourses] = useState({ paid: [], pending: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('paid'); // 'paid' or 'pending'
  const [paymentModal, setPaymentModal] = useState({ isOpen: false, courseId: null, courseTitle: '', price: 0 });
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  const fetchMyCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyCourses();
      if (res) {
        setCourses(res);
      }
    } catch (err) {
      console.error("Lỗi lấy danh sách khóa học cá nhân:", err);
      setError(err.message || "Không thể tải danh sách khóa học. Vui lòng đăng nhập lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const handleOpenPayment = (courseId, courseTitle, price) => {
    setPaymentModal({
      isOpen: true,
      courseId,
      courseTitle,
      price
    });
  };

  const handleClosePayment = () => {
    setPaymentModal({ isOpen: false, courseId: null, courseTitle: '', price: 0 });
  };

  const handlePayNow = async (paymentMethod) => {
    if (!paymentModal.courseId) return;
    setPaying(true);
    try {
      const res = await createOrder(paymentModal.courseId, paymentMethod);
      if (res && res.payUrl) {
        // Redirect to payment gateway URL (VNPay or MoMo)
        window.location.href = res.payUrl;
      } else {
        alert("Không thể khởi tạo đường dẫn thanh toán. Vui lòng thử lại sau.");
      }
    } catch (err) {
      console.error("Lỗi tạo đơn thanh toán:", err);
      alert(err.message || "Đã xảy ra lỗi khi tạo đơn hàng.");
    } finally {
      setPaying(false);
      handleClosePayment();
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đăng ký khóa học này không?")) return;
    try {
      await deleteOrder(orderId);
      alert("Hủy đăng ký khóa học thành công.");
      // Tải lại danh sách
      fetchMyCourses();
    } catch (err) {
      console.error("Lỗi xóa đơn hàng:", err);
      alert(err.message || "Đã xảy ra lỗi khi hủy đơn hàng.");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center pt-20">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-[#1f3f2d] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 mt-4 font-semibold">Đang tải khóa học của bạn...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center pt-20">
        <div className="bg-white rounded-3xl border border-red-100 shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Đã xảy ra lỗi</h3>
          <p className="text-sm text-gray-500 mb-6">{error}</p>
          <Link to="/login" className="px-6 py-2.5 bg-[#1f3f2d] hover:bg-[#152a1e] text-white font-bold rounded-xl shadow-lg transition-all inline-block">
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="bg-gradient-to-tr from-[#1f3f2d] to-[#3a7551] rounded-3xl p-8 md:p-12 shadow-xl shadow-green-950/10 mb-12 relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-2xl relative z-10">
            <span className="px-3.5 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-md border border-white/5">
              Hành trình học tập của bạn
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mt-4 mb-4">
              Khóa Học Của Tôi
            </h1>
            <p className="text-green-100 text-sm md:text-base">
              Theo dõi lộ trình, tiếp tục các bài học còn dang dở hoặc hoàn tất thanh toán để nhận quyền truy cập vào các bài giảng chất lượng cao.
            </p>
          </div>
        </div>

        {/* Tab Selection Controls */}
        <div className="border-b border-gray-200 flex space-x-8 mb-10 overflow-x-auto pb-1">
          <button 
            onClick={() => setActiveTab('paid')}
            className={`pb-4 text-base font-bold transition-all relative whitespace-nowrap flex items-center gap-2.5 ${
              activeTab === 'paid' ? 'text-[#1f3f2d]' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Khóa học đang học ({courses.paid.length})
            {activeTab === 'paid' && (
              <span className="absolute bottom-0 left-0 w-full h-1 bg-[#2f6345] rounded-full" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab('pending')}
            className={`pb-4 text-base font-bold transition-all relative whitespace-nowrap flex items-center gap-2.5 ${
              activeTab === 'pending' ? 'text-[#1f3f2d]' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Chờ thanh toán ({courses.pending.length})
            {activeTab === 'pending' && (
              <span className="absolute bottom-0 left-0 w-full h-1 bg-[#2f6345] rounded-full" />
            )}
          </button>
        </div>

        {/* Tab contents */}
        {activeTab === 'paid' ? (
          /* ========================================================================= */
          /* PAID COURSES TAB                                                          */
          /* ========================================================================= */
          courses.paid.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-16 text-center max-w-xl mx-auto mt-8">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 text-[#1f3f2d]">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Bạn chưa tham gia khóa học nào</h3>
              <p className="text-sm text-gray-500 mb-8 leading-relaxed">
                Hãy lựa chọn những khóa học phù hợp tại EduLingo để bắt đầu cải thiện trình độ tiếng Anh của mình ngay hôm nay.
              </p>
              <Link
                to="/courses"
                className="px-8 py-3.5 bg-[#1f3f2d] hover:bg-[#152a1e] text-white font-bold rounded-2xl shadow-lg transition-all inline-block hover:scale-[1.02] active:scale-[0.98]"
              >
                Khám phá khóa học ngay
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.paid.map((course) => {
                const completed = course.lessonsCompleted || 0;
                const total = course.totalLessons || 12;
                const progress = course.progressPercent !== undefined ? Math.round(course.progressPercent) : Math.round((completed / total) * 100);

                return (
                  <div key={course._id || course.enrollmentId} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full group">
                    {/* Thumbnail */}
                    <Link to={`/courses/${course._id}`} className="relative h-48 overflow-hidden bg-gray-900 block">
                      <img 
                        src={course.thumbnailUrl || "https://images.unsplash.com/photo-1513258496099-481620d4ce8d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"} 
                        alt={course.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80" 
                      />
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-blue-700 bg-blue-50/90 backdrop-blur-sm rounded-full border border-blue-100">
                          {course.category || 'Ngoại ngữ'}
                        </span>
                      </div>
                      <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-md">
                        Cấp độ: {course.level === 'beginner' ? 'Cơ bản' : course.level === 'intermediate' ? 'Trung cấp' : course.level === 'advanced' ? 'Nâng cao' : 'Mọi cấp độ'}
                      </div>
                    </Link>

                    {/* Body Info */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <Link to={`/courses/${course._id}`}>
                          <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-[#2f6345] transition-colors line-clamp-2">
                            {course.title}
                          </h3>
                        </Link>
                        <p className="text-xs text-gray-400 mb-6 font-medium">
                          Giảng viên: {course.teacherId?.username || "Chuyên gia EduLingo"}
                        </p>
                        
                        {/* Progress Tracker */}
                        <div className="space-y-2 mb-6">
                          <div className="flex justify-between items-center text-xs font-bold text-gray-500">
                            <span>Tiến độ học tập</span>
                            <span className="text-[#2f6345]">{progress}%</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-[#1f3f2d] to-[#3a7551] rounded-full transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <div className="text-[11px] text-gray-400 flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Đã hoàn thành {completed}/{total} bài học
                          </div>
                        </div>
                      </div>

                      {/* CTA Button */}
                      <Link 
                        to={`/courses/${course._id}`}
                        className="w-full text-center py-3 bg-[#1f3f2d] hover:bg-[#152a1e] text-white font-bold rounded-2xl shadow-md transition-colors flex items-center justify-center gap-2 hover:scale-[1.01]"
                      >
                        Vào học ngay
                        <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* ========================================================================= */
          /* PENDING COURSES TAB                                                       */
          /* ========================================================================= */
          courses.pending.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-16 text-center max-w-xl mx-auto mt-8">
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6 text-orange-600">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Không có đơn hàng chờ thanh toán</h3>
              <p className="text-sm text-gray-500 mb-8 leading-relaxed">
                Tất cả đơn hàng của bạn đã được hoàn tất hoặc bạn chưa đăng ký khóa học trả phí nào.
              </p>
              <Link
                to="/courses"
                className="px-8 py-3.5 bg-[#1f3f2d] hover:bg-[#152a1e] text-white font-bold rounded-2xl shadow-lg transition-all inline-block hover:scale-[1.02] active:scale-[0.98]"
              >
                Duyệt danh sách khóa học
              </Link>
            </div>
          ) : (
            <div className="space-y-6 max-w-4xl mx-auto">
              {courses.pending.map((order) => (
                <div key={order._id || order.orderId} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 md:p-8 flex flex-col md:flex-row gap-6 md:items-center justify-between hover:shadow-md transition-shadow">
                  
                  {/* Left info: Course detail & Date */}
                  <div className="flex gap-4 sm:gap-6 items-start">
                    <Link to={`/courses/${order._id}`}>
                      <img 
                        src={order.thumbnailUrl || "https://images.unsplash.com/photo-1513258496099-481620d4ce8d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"} 
                        alt={order.title} 
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover bg-gray-100 flex-shrink-0 hover:opacity-90 transition-opacity"
                      />
                    </Link>
                    <div className="space-y-1">
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="px-2.5 py-0.5 text-[9px] font-black uppercase text-orange-700 bg-orange-50 rounded-full border border-orange-100">
                          Chờ thanh toán
                        </span>
                        <span className="text-[10px] font-semibold text-gray-400">
                          Đăng ký: {formatDate(order.createdAt)}
                        </span>
                      </div>
                      <Link to={`/courses/${order._id}`}>
                        <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-1 hover:text-[#2f6345] transition-colors">
                          {order.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-gray-500">
                        Giảng viên: {order.teacherId?.username || "EduLingo Expert"}
                      </p>
                      <div className="pt-2 text-xs font-semibold text-gray-400 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                        Hình thức đề xuất: VNPay
                      </div>
                    </div>
                  </div>

                  {/* Right info: Price & Action */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 pt-4 md:pt-0 border-t md:border-t-0 border-gray-50">
                    <div className="text-left md:text-right">
                      <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Học phí cần trả</span>
                      <span className="text-xl sm:text-2xl font-black text-[#2f6345]">
                        {order.finalPrice?.toLocaleString()}đ
                      </span>
                      {order.discountPrice > 0 && (
                        <span className="text-xs text-gray-400 line-through block">
                          {order.originalPrice?.toLocaleString()}đ
                        </span>
                      )}
                    </div>
                    
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleDeleteOrder(order.orderId)}
                        className="px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-bold rounded-2xl border border-red-100 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Hủy đăng ký
                      </button>
                      <button
                        onClick={() => handleOpenPayment(order._id, order.title, order.finalPrice)}
                        className="px-6 py-3 bg-[#1f3f2d] hover:bg-[#152a1e] text-white text-sm font-bold rounded-2xl shadow-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Thanh toán ngay
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )
        )}

      </div>

      {/* ========================================================================= */}
      {/* PAYMENT MODAL                                                             */}
      {/* ========================================================================= */}
      {paymentModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100 transform scale-100 transition-all duration-300">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">Chọn phương thức thanh toán</h3>
              <button 
                onClick={handleClosePayment}
                className="p-1 rounded-full hover:bg-gray-200 transition-colors text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="bg-green-50/50 border border-green-100 rounded-2xl p-4">
                <span className="text-xs text-[#1f3f2d] font-bold block uppercase tracking-wider mb-1">Khóa học</span>
                <span className="text-sm font-bold text-gray-800 line-clamp-1">{paymentModal.courseTitle}</span>
                <div className="mt-3 flex justify-between items-baseline">
                  <span className="text-xs text-gray-400 font-semibold">Tổng số tiền:</span>
                  <span className="text-lg font-black text-[#2f6345]">{paymentModal.price?.toLocaleString()}đ</span>
                </div>
              </div>

              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider pt-2">Cổng thanh toán</p>
              
              <div className="grid grid-cols-1 gap-3">
                {/* VNPay Option */}
                <button
                  disabled={paying}
                  onClick={() => handlePayNow('vnpay')}
                  className="flex items-center justify-between p-4 bg-white hover:bg-gray-50 rounded-2xl border-2 border-gray-100 hover:border-[#1f3f2d]/30 transition-all group text-left active:scale-[0.99] disabled:opacity-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center font-bold text-blue-600 text-xs shadow-sm">
                      VNP
                    </div>
                    <div>
                      <span className="text-sm font-bold text-gray-800 block">Thanh toán qua VNPay</span>
                      <span className="text-[11px] text-gray-400 font-medium">Hỗ trợ thẻ ATM nội địa & QR Code</span>
                    </div>
                  </div>
                  <svg className="w-5 h-5 text-gray-400 group-hover:text-[#1f3f2d] transform group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* MoMo Option */}
                <button
                  disabled={paying}
                  onClick={() => handlePayNow('momo')}
                  className="flex items-center justify-between p-4 bg-white hover:bg-gray-50 rounded-2xl border-2 border-gray-100 hover:border-[#1f3f2d]/30 transition-all group text-left active:scale-[0.99] disabled:opacity-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center font-bold text-pink-600 text-xs shadow-sm">
                      MOMO
                    </div>
                    <div>
                      <span className="text-sm font-bold text-gray-800 block">Ví điện tử MoMo</span>
                      <span className="text-[11px] text-gray-400 font-medium">Thanh toán nhanh bằng ứng dụng MoMo</span>
                    </div>
                  </div>
                  <svg className="w-5 h-5 text-gray-400 group-hover:text-[#1f3f2d] transform group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            {paying && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-center gap-2 text-xs font-bold text-[#1f3f2d]">
                <div className="w-4 h-4 border-2 border-[#1f3f2d] border-t-transparent rounded-full animate-spin"></div>
                Đang chuyển hướng đến cổng thanh toán...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
