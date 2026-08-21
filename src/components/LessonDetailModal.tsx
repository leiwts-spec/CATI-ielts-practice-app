import React, { useState } from 'react';
import { ExtractedTest } from '../types';
import { X, BookOpen, CheckCircle, HelpCircle, FileText, Play, PenTool, Sparkles, Tag, Clock, Save, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';

interface LessonDetailModalProps {
  lesson: ExtractedTest | null;
  onClose: () => void;
  isReviewMode?: boolean;
  onApprove?: (test: ExtractedTest) => void;
  onDiscard?: () => void;
}

export const LessonDetailModal: React.FC<LessonDetailModalProps> = ({ 
  lesson, 
  onClose, 
  isReviewMode,
  onApprove,
  onDiscard
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'content' | 'questions' | 'writing'>('content');
  const [showAnswers, setShowAnswers] = useState(true);

  if (!lesson) return null;

  const handleStartPractice = () => {
    onClose();
    navigate(`/practice?testId=${lesson.id}`);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{lesson.title}</h2>
              <div className="flex items-center gap-3 text-xs font-medium text-slate-500 mt-0.5">
                <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> {lesson.moduleType}</span>
                <span className="flex items-center gap-1"><HelpCircle className="w-3.5 h-3.5" /> {lesson.totalQuestions} câu hỏi</span>
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {lesson.durationMinutes} phút</span>
              </div>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="px-6 py-3 border-b border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
            <button
              onClick={() => setActiveTab('content')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'content'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Nội dung Bài Đọc
            </button>
            <button
              onClick={() => setActiveTab('questions')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'questions'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Ngân hàng Câu hỏi ({lesson.totalQuestions})
            </button>
            {lesson.writingTasks && lesson.writingTasks.length > 0 && (
              <button
                onClick={() => setActiveTab('writing')}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'writing'
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Writing Tasks ({lesson.writingTasks.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAnswers(!showAnswers)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                showAnswers ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {showAnswers ? 'Đang hiện Đáp án' : 'Bật Đáp án'}
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          
          {activeTab === 'content' && (
            <div className="space-y-6">
              {lesson.sections && lesson.sections.length > 0 ? (
                lesson.sections.map((section, idx) => (
                  <div key={section.id || idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
                    <h3 className="text-base font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">
                      {section.title || `Phần ${section.sectionNumber}`}
                    </h3>
                    <div className="prose prose-slate prose-sm max-w-none text-slate-700 whitespace-pre-line leading-relaxed">
                      {section.passage || "Không có nội dung văn bản."}
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white p-8 text-center rounded-xl border border-slate-200 text-slate-500">
                  Không có đoạn văn bản đọc trong bài học này (bài thi Writing hoặc Listening).
                </div>
              )}
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="space-y-4">
              {lesson.sections?.flatMap((s) => s.questions || []).length > 0 ? (
                lesson.sections?.flatMap((s, sIdx) =>
                  (s.questions || []).map((q, qIdx) => (
                    <div key={q.id || `${sIdx}-${qIdx}`} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-sm flex items-center justify-center shrink-0">
                            {q.number || qIdx + 1}
                          </span>
                          <div>
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md inline-block mb-1">
                              {q.type}
                            </span>
                            <p className="text-sm font-medium text-slate-900 leading-snug">{q.question}</p>
                          </div>
                        </div>
                      </div>
                      {q.options && q.options.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-10 pt-1">
                          {q.options.map((opt, oIdx) => {
                            const isCorrect = showAnswers && (
                              opt.startsWith(q.correctAnswer) || 
                              q.correctAnswer.toLowerCase() === opt.toLowerCase() ||
                              opt.includes(q.correctAnswer)
                            );
                            return (
                              <div
                                key={oIdx}
                                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                                  isCorrect
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                                    : 'bg-slate-50 border-slate-200 text-slate-700'
                                }`}
                              >
                                {opt}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {showAnswers && (
                        <div className="pl-10 pt-2 border-t border-slate-100 flex flex-col gap-1 text-xs">
                          <div className="flex items-center gap-2 text-emerald-700 font-bold">
                            <CheckCircle className="w-4 h-4" />
                            <span>Đáp án chuẩn: {q.correctAnswer}</span>
                          </div>
                          {q.explanation && (
                            <p className="text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                              <strong className="text-slate-700">Giải thích:</strong> {q.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )
              ) : (
                <div className="bg-white p-8 text-center rounded-xl border border-slate-200 text-slate-500">
                  Không có danh sách câu hỏi trắc nghiệm trong bài học này.
                </div>
              )}
            </div>
          )}

          {activeTab === 'writing' && lesson.writingTasks && (
            <div className="space-y-6">
              {lesson.writingTasks.map((task, tIdx) => (
                <div key={tIdx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                        {task.taskNumber}
                      </span>
                      {task.title || `Writing Task ${task.taskNumber}`}
                    </h3>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md font-medium">
                      Tối thiểu {task.minWords} từ
                    </span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-800 font-medium">
                    {task.prompt}
                  </div>
                  {showAnswers && task.sampleBand9 && (
                    <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        Bài mẫu Band 9.0 (Model Answer)
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-serif whitespace-pre-line">
                        {task.sampleBand9}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500">
            Nguồn tệp: <span className="font-semibold text-slate-700">{lesson.sourceFileName || 'Tài liệu tải lên'}</span>
          </div>
          
          <div className="flex items-center gap-3">
            {isReviewMode ? (
              <>
                <button
                  onClick={onDiscard}
                  className="px-5 py-2.5 bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Loại bỏ
                </button>
                <button
                  onClick={() => onApprove && onApprove(lesson)}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Lưu vào thư viện
                </button>
              </>
            ) : (
              <button
                onClick={handleStartPractice}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                Luyện tập đề này ngay
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
