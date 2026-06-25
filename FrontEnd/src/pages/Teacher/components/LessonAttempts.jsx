import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, CheckCircle2, AlertCircle, FileText, Edit } from 'lucide-react';
import { getLessonAttemptsByTeacher, gradeAttempt } from '../../../services/api';
import { toast } from '../../../components/common/Toast';

const LessonAttempts = ({ courseId, lesson, onBack }) => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAttempt, setSelectedAttempt] = useState(null);

  const [gradeScore, setGradeScore] = useState(0);
  const [gradeFeedback, setGradeFeedback] = useState('');
  const [isSubmittingGrade, setIsSubmittingGrade] = useState(false);

  const desc = lesson.description ? (() => { try { return JSON.parse(lesson.description); } catch(e) { return {}; } })() : {};
  const isEssay = desc.subType === 'essay';

  useEffect(() => {
    if (selectedAttempt && isEssay) {
      setGradeScore(selectedAttempt.score > 10 ? selectedAttempt.score / 10 : selectedAttempt.score || 0);
      setGradeFeedback(selectedAttempt.teacherFeedback || '');
    }
  }, [selectedAttempt, isEssay]);

  const handleGradeSubmit = async () => {
    if (!selectedAttempt) return;
    setIsSubmittingGrade(true);
    try {
      await gradeAttempt(selectedAttempt._id, {
        score: gradeScore,
        passed: true,
        feedback: gradeFeedback
      });
      toast.success("Chấm điểm thành công");
      
      setAttempts(prev => prev.map(a => 
        a._id === selectedAttempt._id 
          ? { ...a, score: gradeScore, passed: true, isGraded: true, teacherFeedback: gradeFeedback }
          : a
      ));
      setSelectedAttempt(null);
    } catch (error) {
      toast.error(error.message || "Lỗi khi chấm điểm");
    } finally {
      setIsSubmittingGrade(false);
    }
  };

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const res = await getLessonAttemptsByTeacher(courseId, lesson._id);
        const allAttempts = res.attempts || [];
        
        // Chỉ lấy kết quả mới nhất của mỗi user (do dữ liệu đã được sort createdAt: -1)
        const uniqueAttempts = [];
        const seenUsers = new Set();
        
        for (const attempt of allAttempts) {
          const userIdStr = attempt.userId?._id?.toString() || attempt.userId?.toString();
          if (userIdStr && !seenUsers.has(userIdStr)) {
            seenUsers.add(userIdStr);
            uniqueAttempts.push(attempt);
          }
        }
        
        setAttempts(uniqueAttempts);
      } catch (error) {
        toast.error("Không thể tải danh sách bài nộp");
      } finally {
        setLoading(false);
      }
    };
    fetchAttempts();
  }, [courseId, lesson._id]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-fadeIn">
      <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h2 className="text-lg font-bold text-gray-900">{lesson.title}</h2>
          <p className="text-sm text-gray-500">Danh sách học viên đã nộp bài</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-green-500/20 border-t-green-500 rounded-full animate-spin"></div>
        </div>
      ) : attempts.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl">
          Chưa có học viên nào nộp bài.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider text-xs">
                <th className="text-left px-4 py-3 font-bold rounded-l-xl">Học viên</th>
                <th className="text-left px-4 py-3 font-bold">Ngày nộp</th>
                <th className="text-left px-4 py-3 font-bold">Điểm số</th>
                {!desc.isExercise && <th className="text-left px-4 py-3 font-bold">Trạng thái</th>}
                <th className="text-right px-4 py-3 font-bold rounded-r-xl">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {attempts.map(attempt => {
                const user = attempt.userId || {};
                let scoreDisplay = attempt.score;
                // Chuẩn hóa điểm hiển thị (vì có thể có điểm cũ hệ 100)
                if (!desc.isExercise && attempt.score > 10) {
                  scoreDisplay = attempt.score / 10;
                }
                const maxScore = desc.isExercise ? (desc.settings?.maxScore || 10) : 10;

                return (
                  <tr key={attempt._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                          {user.profile?.avatarUrl ? (
                            <img src={user.profile.avatarUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <Users size={14} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{user.profile?.fullName || user.username}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {new Date(attempt.createdAt).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-4 py-4 font-bold text-gray-900">
                      {attempt.isGraded === false ? (
                        <span className="text-blue-500 font-semibold text-xs bg-blue-50 px-2 py-1 rounded">Chờ chấm</span>
                      ) : (
                        `${scoreDisplay}/${maxScore}`
                      )}
                    </td>
                    {!desc.isExercise && (
                      <td className="px-4 py-4">
                        {attempt.passed ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold">
                            <CheckCircle2 size={14} /> Đạt
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold">
                            <AlertCircle size={14} /> Không đạt
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-4 text-right">
                      <button
                        onClick={() => setSelectedAttempt(attempt)}
                        className="text-[#10B981] font-bold hover:underline"
                      >
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal / Expanded view for showing answers */}
      {selectedAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between z-10">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Chi tiết bài làm</h3>
                <p className="text-sm text-gray-500">
                  Học viên: {selectedAttempt.userId?.profile?.fullName || selectedAttempt.userId?.username}
                </p>
              </div>
              <button 
                onClick={() => setSelectedAttempt(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 space-y-8">
              {isEssay ? (
                <div className="space-y-6">
                  <div>
                    <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <FileText size={18} className="text-blue-500"/> Nội dung tự luận:
                    </h4>
                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 whitespace-pre-wrap text-sm text-gray-700 min-h-[150px]">
                      {selectedAttempt.answers[0]?.textAnswer || "Không có nội dung"}
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl space-y-4">
                    <h4 className="font-bold text-blue-900 flex items-center gap-2">
                      <Edit size={18} /> Đánh giá của giảng viên
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-1">
                        <label className="block text-sm font-bold text-blue-800 mb-1">Điểm số (/{desc.settings?.maxScore || 10})</label>
                        <input 
                          type="number"
                          min="0"
                          max={desc.settings?.maxScore || 10}
                          value={gradeScore}
                          onChange={(e) => setGradeScore(Number(e.target.value))}
                          className="w-full px-4 py-2 rounded-lg border border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all font-bold"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-sm font-bold text-blue-800 mb-1">Nhận xét</label>
                        <textarea 
                          value={gradeFeedback}
                          onChange={(e) => setGradeFeedback(e.target.value)}
                          placeholder="Nhập nhận xét của bạn..."
                          className="w-full px-4 py-2 rounded-lg border border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all resize-none min-h-[80px]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button 
                        onClick={handleGradeSubmit}
                        disabled={isSubmittingGrade}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50"
                      >
                        {isSubmittingGrade ? 'Đang lưu...' : 'Lưu điểm & Nhận xét'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {desc.questions?.map((q, idx) => {
                    const studentAnsObj = selectedAttempt.answers.find(a => a.questionIndex === idx);
                    const studentAns = studentAnsObj ? studentAnsObj.selectedOption : -1;
                    const isCorrect = studentAns === q.correctAnswer;

                    return (
                      <div key={idx} className="p-5 rounded-xl border border-gray-100 bg-gray-50/50">
                        <div className="flex items-start gap-3 mb-4">
                          <span className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                            {idx + 1}
                          </span>
                          <p className="font-semibold text-gray-800 mt-0.5">{q.questionText}</p>
                        </div>
                        
                        <div className="pl-9 space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isStudentPick = studentAns === oIdx;
                            const isActualCorrect = q.correctAnswer === oIdx;
                            
                            let optClass = "px-4 py-2 rounded-lg text-sm border ";
                            if (isActualCorrect && isStudentPick) {
                              optClass += "bg-green-100 border-green-300 text-green-800 font-bold";
                            } else if (isActualCorrect && !isStudentPick) {
                              optClass += "bg-green-50 border-green-200 text-green-700";
                            } else if (!isActualCorrect && isStudentPick) {
                              optClass += "bg-red-50 border-red-200 text-red-700 font-bold";
                            } else {
                              optClass += "bg-white border-gray-200 text-gray-600";
                            }

                            return (
                              <div key={oIdx} className={optClass}>
                                {String.fromCharCode(65 + oIdx)}. {opt}
                                {isStudentPick && <span className="ml-2 text-xs">(Đã chọn)</span>}
                                {isActualCorrect && <span className="ml-2 text-xs">(Đáp án đúng)</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonAttempts;
