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

  // Add Card State
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmittingCard, setIsSubmittingCard] = useState(false);
  
  const [cardTerm, setCardTerm] = useState('');
  const [dictData, setDictData] = useState(null); // Store meanings array
  const [selectedPosIndex, setSelectedPosIndex] = useState(0);

  const [formPronunciation, setFormPronunciation] = useState('');
  const [formPartOfSpeech, setFormPartOfSpeech] = useState('');
  const [formDefinitionVi, setFormDefinitionVi] = useState('');
  const [formExample, setFormExample] = useState('');
  const [formExampleVi, setFormExampleVi] = useState('');

  const [isFetchingDict, setIsFetchingDict] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const setRes = await flashcardSetService.getFlashcardSetById(id);
      setSetInfo(setRes);
      
      const cardsRes = await flashcardSetService.getCardsBySetId(id);
      const cardsList = Array.isArray(cardsRes) ? cardsRes : cardsRes.cards || [];
      setCards(cardsList);

      let totalWords = setRes.totalCards || cardsList.length || 0;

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

  const translateText = async (text) => {
    if (!text) return "";
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|vi`);
      const data = await res.json();
      return data?.responseData?.translatedText || text;
    } catch (e) {
      return text;
    }
  };

  const fetchShortTranslation = async (word, targetPos) => {
    if (!word) return "";
    try {
      const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&dt=bd&q=${encodeURIComponent(word)}`);
      const data = await res.json();
      
      // data[1] contains dictionary entries grouped by part of speech
      if (data && data[1]) {
        for (const entry of data[1]) {
          const pos = entry[0]; // e.g. "noun", "verb"
          if (pos && targetPos && pos.toLowerCase() === targetPos.toLowerCase()) {
            const meanings = entry[1]; // array of string translations
            if (meanings && meanings.length > 0) {
              return meanings.slice(0, 3).join(", "); // join top 3 short meanings
            }
          }
        }
      }
      
      // Fallback to default translation if part of speech not found or no dict data
      return data[0]?.[0]?.[0] || word;
    } catch (e) {
      return word;
    }
  };

  const selectMeaning = async (meanings, index) => {
    setSelectedPosIndex(index);
    const meaning = meanings[index];
    setFormPartOfSpeech(meaning.partOfSpeech);
    
    const def = meaning.definitions[0];
    if (def) {
      setIsTranslating(true);
      const enDef = def.definition || "";
      const enEx = def.example || "";
      
      setFormExample(enEx);
      
      // Dịch nghĩa ngắn gọn theo đúng loại từ (part of speech)
      const shortViDef = await fetchShortTranslation(cardTerm.trim(), meaning.partOfSpeech);
      setFormDefinitionVi(shortViDef);
      
      if (enEx) {
        const viEx = await translateText(enEx);
        setFormExampleVi(viEx);
      } else {
        setFormExampleVi('');
      }
      setIsTranslating(false);
    } else {
      setFormDefinitionVi('');
      setFormExample('');
      setFormExampleVi('');
    }
  };

  const handleAutoFill = async () => {
    if (!cardTerm.trim()) {
      toast.error("Vui lòng nhập từ vựng trước");
      return;
    }
    setIsFetchingDict(true);
    setDictData(null);
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${cardTerm.trim()}`);
      if (!res.ok) throw new Error("Word not found");
      const data = await res.json();
      const entry = data[0];
      
      let phonetic = entry.phonetic || "";
      if (!phonetic && entry.phonetics && entry.phonetics.length > 0) {
        phonetic = entry.phonetics.find(p => p.text)?.text || "";
      }
      setFormPronunciation(phonetic);
      
      const meanings = entry.meanings || [];
      if (meanings.length > 0) {
        setDictData(meanings);
        await selectMeaning(meanings, 0);
      } else {
        toast.warning("Không tìm thấy định nghĩa cho từ này");
      }
    } catch (err) {
      toast.error("Không tìm thấy thông tin từ vựng trên từ điển");
    } finally {
      setIsFetchingDict(false);
    }
  };

  const handleAddCardSubmit = async (e) => {
    e.preventDefault();
    if (!cardTerm.trim() || !formDefinitionVi.trim()) {
      return toast.error("Vui lòng điền đủ từ vựng và nghĩa");
    }
    
    setIsSubmittingCard(true);
    try {
      const data = {
        term: cardTerm.trim(),
        pronunciation: formPronunciation,
        partOfSpeech: formPartOfSpeech,
        definitionVi: formDefinitionVi,
        exampleSentence: formExample,
        exampleSentenceVi: formExampleVi
      };
      await flashcardSetService.createCard(id, data);
      toast.success("Thêm flashcard thành công");
      
      // Reset form
      setCardTerm('');
      setDictData(null);
      setFormPronunciation('');
      setFormPartOfSpeech('');
      setFormDefinitionVi('');
      setFormExample('');
      setFormExampleVi('');
      
      setShowAddModal(false);
      fetchData(); 
    } catch (err) {
      toast.error("Lỗi khi thêm thẻ: " + err.message);
    } finally {
      setIsSubmittingCard(false);
    }
  };

  const handleClearAutoFill = () => {
    setDictData(null);
    setFormPronunciation('');
    setFormPartOfSpeech('');
    setFormDefinitionVi('');
    setFormExample('');
    setFormExampleVi('');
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
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              Danh sách từ vựng
              <span className="bg-gray-200 text-gray-700 py-0.5 px-2.5 rounded-full text-sm font-bold">{cards.length}</span>
            </h2>
            {localStorage.getItem('isLoggedIn') === 'true' && (
              <button 
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-white text-[#1f3f2d] border border-[#1f3f2d] rounded-xl font-bold hover:bg-gray-50 transition-all flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Thêm thẻ
              </button>
            )}
          </div>
          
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

      {/* Add Card Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <svg className="w-6 h-6 text-[#1f3f2d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Thêm thẻ Flashcard
              </h3>
              <button 
                onClick={() => setShowAddModal(false)} 
                className="text-gray-400 hover:text-gray-600 transition-colors bg-white hover:bg-gray-200 p-1.5 rounded-full"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="space-y-6">
                
                {/* Term Input & Auto-fill */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Từ vựng (Tiếng Anh) <span className="text-red-500">*</span></label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={cardTerm}
                      onChange={(e) => setCardTerm(e.target.value)}
                      placeholder="Nhập từ vựng..."
                      className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#1f3f2d] focus:border-[#1f3f2d] transition-all outline-none font-medium text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={handleAutoFill}
                      disabled={isFetchingDict}
                      className="px-5 py-3 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl font-bold hover:bg-blue-100 transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
                    >
                      {isFetchingDict ? (
                        <div className="w-5 h-5 border-2 border-blue-700/30 border-t-blue-700 rounded-full animate-spin"></div>
                      ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      )}
                      Tự động điền
                    </button>
                  </div>
                  {dictData && (
                    <p className="mt-2 text-sm text-green-600 flex items-center gap-1 font-medium">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Đã tự động lấy dữ liệu. Bạn có thể chọn loại từ bên dưới.
                      <button type="button" onClick={handleClearAutoFill} className="ml-2 text-gray-500 underline hover:text-gray-700">Hủy</button>
                    </p>
                  )}
                </div>

                {/* Meanings Selector */}
                {dictData && dictData.length > 1 && (
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Chọn loại từ (Part of Speech)</label>
                    <div className="flex flex-wrap gap-2">
                      {dictData.map((meaning, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => selectMeaning(dictData, idx)}
                          className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${
                            selectedPosIndex === idx 
                              ? 'bg-[#1f3f2d] text-white border-[#1f3f2d]' 
                              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {meaning.partOfSpeech}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Pronunciation */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phát âm</label>
                    <input
                      type="text"
                      value={formPronunciation}
                      onChange={(e) => setFormPronunciation(e.target.value)}
                      readOnly={!!dictData}
                      placeholder="VD: /həˈləʊ/"
                      className={`w-full px-4 py-3 rounded-xl border transition-all outline-none font-mono ${dictData ? 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed' : 'bg-white border-gray-200 focus:ring-2 focus:ring-[#1f3f2d]'}`}
                    />
                  </div>
                  {/* Part of Speech */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Loại từ</label>
                    <input
                      type="text"
                      value={formPartOfSpeech}
                      onChange={(e) => setFormPartOfSpeech(e.target.value)}
                      readOnly={!!dictData}
                      placeholder="VD: noun, verb, adjective..."
                      className={`w-full px-4 py-3 rounded-xl border transition-all outline-none ${dictData ? 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed' : 'bg-white border-gray-200 focus:ring-2 focus:ring-[#1f3f2d]'}`}
                    />
                  </div>
                </div>

                {/* Definition */}
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nghĩa (Tiếng Việt) <span className="text-red-500">*</span></label>
                  <textarea
                    value={formDefinitionVi}
                    onChange={(e) => setFormDefinitionVi(e.target.value)}
                    readOnly={!!dictData}
                    rows={2}
                    placeholder="Nhập nghĩa tiếng Việt..."
                    className={`w-full px-4 py-3 rounded-xl border transition-all outline-none resize-none ${dictData ? 'bg-gray-100 border-gray-200 text-gray-700 cursor-not-allowed' : 'bg-white border-gray-200 focus:ring-2 focus:ring-[#1f3f2d]'}`}
                  ></textarea>
                  {isTranslating && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="w-6 h-6 border-2 border-[#1f3f2d]/30 border-t-[#1f3f2d] rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>

                {/* Example EN */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Câu ví dụ (Tiếng Anh)</label>
                  <textarea
                    value={formExample}
                    onChange={(e) => setFormExample(e.target.value)}
                    readOnly={!!dictData}
                    rows={2}
                    placeholder="Ví dụ sử dụng từ..."
                    className={`w-full px-4 py-3 rounded-xl border transition-all outline-none resize-none ${dictData ? 'bg-gray-100 border-gray-200 text-gray-700 cursor-not-allowed' : 'bg-white border-gray-200 focus:ring-2 focus:ring-[#1f3f2d]'}`}
                  ></textarea>
                </div>

                {/* Example VI */}
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Dịch câu ví dụ (Tiếng Việt)</label>
                  <textarea
                    value={formExampleVi}
                    onChange={(e) => setFormExampleVi(e.target.value)}
                    readOnly={!!dictData}
                    rows={2}
                    placeholder="Nghĩa của câu ví dụ..."
                    className={`w-full px-4 py-3 rounded-xl border transition-all outline-none resize-none ${dictData ? 'bg-gray-100 border-gray-200 text-gray-700 cursor-not-allowed' : 'bg-white border-gray-200 focus:ring-2 focus:ring-[#1f3f2d]'}`}
                  ></textarea>
                  {isTranslating && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="w-6 h-6 border-2 border-[#1f3f2d]/30 border-t-[#1f3f2d] rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 rounded-xl font-bold text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleAddCardSubmit}
                disabled={isSubmittingCard || isTranslating}
                className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-[#1f3f2d] hover:bg-[#152a1e] transition-all shadow-lg shadow-green-900/20 disabled:opacity-70 flex justify-center items-center"
              >
                {isSubmittingCard ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : 'Lưu Flashcard'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default FlashcardDetail;

