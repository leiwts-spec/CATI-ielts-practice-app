import React, { useEffect, useState } from 'react';
import { PenTool, ChevronDown, ChevronUp } from 'lucide-react';
import { getStoredLessons } from '../lib/lessonStore';
import { ExtractedTest, WritingTask } from '../types';
import { TopTabs } from '../components/TopTabs';

interface SampleEntry {
  lessonTitle: string;
  task: WritingTask;
  key: string;
}

export const SamplesPage = () => {
  const [samples, setSamples] = useState<SampleEntry[]>([]);
  const [openKey, setOpenKey] = useState<string | null>(null);

  useEffect(() => {
    const lessons = getStoredLessons() as ExtractedTest[];
    const out: SampleEntry[] = [];
    lessons.forEach((lesson) => {
      if (lesson.moduleType === 'WRITING' && lesson.writingTasks) {
        lesson.writingTasks.forEach((task) => {
          out.push({ lessonTitle: lesson.title, task, key: `${lesson.id}-${task.taskNumber}` });
        });
      }
    });
    setSamples(out);
    if (out[0]) setOpenKey(out[0].key);
  }, []);

  return (
    <div className="flex flex-col h-full gap-5 overflow-y-auto">
      <TopTabs />
      <header className="shrink-0 bg-gradient-to-br from-purple-600 to-purple-700 p-6 sm:p-8 rounded-2xl text-white">
        <div className="flex items-center gap-2 mb-1.5">
          <PenTool className="w-5 h-5" />
          <h1 className="text-2xl font-extrabold">Bài mẫu Writing</h1>
        </div>
        <p className="text-purple-100 text-sm max-w-lg">
          Tham khảo đề bài và bài mẫu Band 9 cho Task 1 & Task 2 — học cách triển khai ý,
          dùng từ vựng và cấu trúc câu nâng band.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        {samples.map((s) => {
          const isOpen = openKey === s.key;
          return (
            <div key={s.key} className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <button
                onClick={() => setOpenKey(isOpen ? null : s.key)}
                className="w-full flex items-center justify-between gap-3 p-5 text-left hover:bg-slate-50/60 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-[10px] font-bold uppercase">
                      Task {s.task.taskNumber}
                    </span>
                    <span className="text-xs text-slate-400">{s.lessonTitle}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">{s.task.title || `Writing Task ${s.task.taskNumber}`}</h3>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
              </button>

              {isOpen && (
                <div className="px-5 pb-5 flex flex-col gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase mb-1">Đề bài</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{s.task.prompt}</p>
                    <p className="text-[11px] text-slate-400 mt-1.5">Tối thiểu {s.task.minWords} từ</p>
                  </div>

                  {s.task.sampleBand9 ? (
                    <div className="bg-purple-50/60 border border-purple-100 rounded-xl p-4">
                      <p className="text-[11px] font-bold text-purple-600 uppercase mb-1.5">Bài mẫu Band 9</p>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{s.task.sampleBand9}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">Chưa có bài mẫu cho đề này.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {samples.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-400">
            Chưa có bài mẫu Writing nào. Tải lên đề Writing ở trang "Kho Bài thi PDF" để AI trích xuất bài mẫu.
          </div>
        )}
      </div>
    </div>
  );
};
