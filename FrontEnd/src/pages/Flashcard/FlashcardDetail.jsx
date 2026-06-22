import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { flashcardSetService } from '../../services/flashcardSet.service';
import { toast } from '../../components/common/Toast';

const FlashcardDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [setInfo, setSetInfo] = useState(null);
  const [cards, setCards] = useState([]);
  const [stats, setStats] = useState({
    totalWords: 0,
    learned: 0,
    memorized: 0,
    reviewing: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Set Details
      const setRes = await flashcardSetService.getFlashcardSetById(id);
      setSetInfo(setRes);
      
      // Fetch Cards
      const cardsRes = await flashcardSetService.getCardsBySetId(id);
      // Giả sử backend trả về một mảng hoặc { cards: [...] }
      const cardsList = Array.isArray(cardsRes) ? cardsRes : cardsRes.cards || [];
      setCards(cardsList);

      let totalWords = setRes.totalCards || cardsList.length || 0;

      // Fetch Stats if logged in
      if (localStorage.getItem('isLoggedIn') === 'true') {
        try {
          const planRes = await flashcardSetService.getDailyPlan(id);
          if (planRes && planRes.progress) {
            setStats({
              totalWords: totalWords,
              learned: planRes.progress.totalLearned || 0,
              memorized: planRes.progress.totalMemorized || 0,
              reviewing: planRes.progress.totalReviewing || 0
            });
          }
        } catch (planError) {
          console.error("Lỗi khi tải thống kê học tập:", planError);
          setStats(prev => ({ ...prev, totalWords }));
        }
      } else {
        setStats(prev => ({ ...prev, totalWords }));
      }

    } catch (error) {
      console.error('Lỗi khi tải chi tiết bộ thẻ:', error);
      toast.error("Không thể tải bộ thẻ hoặc bạn không có quyền truy cập.");
      navigate("/flashcards");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1f3f2d]"></div>
          <p className="mt-4 text-gray-500 font-medium">Đang tải dữ liệu bộ thẻ...</p>
        </div>
      </div>
    );
  }

  if (!setInfo) return null;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Navigation */}
        <div className="mb-6 flex items-center justify-between">
          <button 
            onClick={() => navigate('/flashcards')}
            className="flex items-center text-gray-500 hover:text-[#1f3f2d] font-semibold transition-colors gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Quay lại
          </button>
          {setInfo.createdBy && (
            <div className="text-sm text-gray-500">
              Tạo bởi: <span className="font-bold text-gray-800">{setInfo.createdBy.username || setInfo.createdBy.email}</span>
            </div>
          )}
        </div>

        {/* Set Info Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
            {setInfo.thumbnailUrl ? (
              <img 
                src={setInfo.thumbnailUrl} 
                alt={setInfo.title} 
                className="w-32 h-32 object-cover rounded-xl shadow-md border border-gray-50"
              />
            ) : (
              <div className="w-32 h-32 bg-[#1f3f2d]/10 rounded-xl flex items-center justify-center shadow-inner border border-[#1f3f2d]/20">
                <svg className="w-12 h-12 text-[#1f3f2d]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                <h1 className="text-3xl font-extrabold text-gray-900">{setInfo.title}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${setInfo.isPublic ? 'bg-green-50 text-[#1f3f2d] border-green-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>
                  {setInfo.isPublic ? 'Công khai' : 'Riêng tư'}
                </span>
              </div>
              <p className="text-gray-600 mb-6">{setInfo.description || "Chưa có mô tả cho bộ thẻ này."}</p>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <Link to={`/flashcards/${id}/study`} className="px-6 py-3 bg-[#1f3f2d] text-white rounded-xl font-bold hover:bg-[#152a1e] transition-all shadow-lg shadow-green-900/20 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Học ngay
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-wrap divide-x divide-gray-100">
          <div className="flex-1 text-center px-4 py-2">
            <div className="text-3xl font-black text-gray-900">{stats.totalWords}</div>
            <div className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Tổng số từ</div>
          </div>
          <div className="flex-1 text-center px-4 py-2">
            <div className="text-3xl font-black text-[#1f3f2d]">{stats.learned}</div>
            <div className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Đã học</div>
          </div>
          <div className="flex-1 text-center px-4 py-2">
            <div className="text-3xl font-black text-blue-600">{stats.memorized}</div>
            <div className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Đã nhớ</div>
          </div>
          <div className="flex-1 text-center px-4 py-2">
            <div className="text-3xl font-black text-red-500">{stats.reviewing}</div>
            <div className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-wider">Cần ôn tập</div>
          </div>
        </div>

        {/* Cards List */}
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 mb-4 flex items-center gap-2">
            Danh sách từ vựng
            <span className="bg-gray-200 text-gray-700 py-0.5 px-2.5 rounded-full text-sm font-bold">{cards.length}</span>
          </h2>
          
          <div className="space-y-4">
            {cards.length > 0 ? (
              cards.map((card, index) => (
                <div key={card._id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6 items-center">
                  <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-gray-100 pb-4 md:pb-0 md:pr-6">
                    <h3 className="text-xl font-bold text-[#1f3f2d]">{card.term}</h3>
                    {card.pronunciation && (
                      <p className="text-sm text-gray-500 mt-1 font-mono bg-gray-50 inline-block px-2 py-0.5 rounded">{card.pronunciation}</p>
                    )}
                  </div>
                  <div className="w-full md:w-2/3 flex flex-col justify-center">
                    {card.partOfSpeech && (
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded w-max mb-2">
                        {card.partOfSpeech}
                      </span>
                    )}
                    <p className="text-gray-800 font-medium text-lg">{card.definitionVi}</p>
                    {card.exampleSentence && (
                      <div className="mt-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <p className="text-sm text-gray-700 italic">"{card.exampleSentence}"</p>
                        {card.exampleSentenceVi && (
                          <p className="text-sm text-gray-500 mt-1">{card.exampleSentenceVi}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white py-16 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Chưa có từ vựng nào</h3>
                <p className="text-gray-500">Bộ thẻ này hiện tại đang trống.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default FlashcardDetail;
