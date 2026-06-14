import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { flashcardSetService } from '../../services/flashcardSet.service';

const FlashcardList = () => {
  const [activeTab, setActiveTab] = useState('public');
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSets();
  }, [activeTab]);

  const fetchSets = async () => {
    setLoading(true);
    try {
      const params = activeTab === 'private' ? { mine: true } : {};
      const res = await flashcardSetService.getFlashcardSets(params);
      setSets(res.sets || []);
    } catch (error) {
      console.error('Lỗi khi lấy danh sách bộ thẻ:', error);
      setSets([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#1f3f2d] tracking-tight">Thư viện Flashcard</h1>
            <p className="mt-2 text-gray-600">Khám phá và học từ vựng hiệu quả qua các bộ flashcard.</p>
          </div>
          {activeTab === 'private' && (
            <button className="px-6 py-2.5 bg-[#1f3f2d] text-white rounded-xl font-semibold hover:bg-[#152a1e] transition-all shadow-lg shadow-green-900/20 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Tạo bộ thẻ
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('public')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-bold text-base transition-colors ${
                activeTab === 'public'
                  ? 'border-[#1f3f2d] text-[#1f3f2d]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Khám phá bộ thẻ
            </button>
            {localStorage.getItem('isLoggedIn') === 'true' && (
              <button
                onClick={() => setActiveTab('private')}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-bold text-base transition-colors ${
                  activeTab === 'private'
                    ? 'border-[#1f3f2d] text-[#1f3f2d]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Bộ thẻ của tôi
              </button>
            )}
          </nav>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-full py-16 flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1f3f2d]"></div>
              <p className="mt-4 text-gray-500 font-medium">Đang tải dữ liệu...</p>
            </div>
          ) : sets.length > 0 ? (
            sets.map((set) => (
              <div key={set._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
                <div className="h-40 bg-gray-200 overflow-hidden relative">
                  {set.thumbnailUrl ? (
                    <img src={set.thumbnailUrl} alt={set.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-[#1f3f2d]/10 flex items-center justify-center">
                      <svg className="w-12 h-12 text-[#1f3f2d]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  {set.isPublic && (
                    <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-[#1f3f2d] text-xs font-bold px-2 py-1 rounded-md">
                      Công khai
                    </span>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">{set.title}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{set.description || "Không có mô tả"}</p>
                  
                  <div className="mt-auto pt-4 border-t border-gray-50 flex justify-between items-center">
                    <span className="text-sm font-semibold text-[#1f3f2d] bg-green-50 px-2 py-1 rounded-md">
                      {set.totalCards || 0} thuật ngữ
                    </span>
                    <button className="text-[#1f3f2d] hover:bg-[#1f3f2d]/5 p-2 rounded-full transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {activeTab === 'public' ? 'Chưa có bộ thẻ công khai' : 'Bạn chưa có bộ thẻ nào'}
              </h3>
              <p className="text-gray-500 mb-6">
                {activeTab === 'public' ? 'Vui lòng quay lại sau.' : 'Hãy tạo bộ thẻ đầu tiên của bạn để bắt đầu ôn tập.'}
              </p>
              {activeTab === 'private' && (
                <button className="px-6 py-2.5 bg-[#1f3f2d] text-white rounded-xl font-semibold hover:bg-[#152a1e] transition-all shadow-lg shadow-green-900/20">
                  Tạo bộ thẻ mới
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlashcardList;
