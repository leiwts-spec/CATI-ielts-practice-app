import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Clock, Headphones, BookOpen, ShieldAlert } from 'lucide-react';
import { TestCollection, TestData } from '../types/testSchema';
import { markAttempted, isAttempted } from '../lib/progressStore';
import { TopTabs } from '../components/TopTabs';

export const ExamSimulationPage = () => {
  const [collection, setCollection] = useState<TestCollection | null>(null);

  useEffect(() => {
    fetch('/data.json')
      .then((res) => res.json())
      .then((data) => {
        const tests: TestData[] = [];
        const baseTest = data.tests?.[0];
        if (baseTest) {
          for (let i = 1; i <= 10; i++) {
            tests.push({
              ...baseTest,
              test_id: `vol1-test-${i.toString().padStart(2, '0')}`,
              title: `VOL 1 — Test ${i}`,
            });
          }
        }
        setCollection({ ...data, tests });
      })
      .catch(console.error);
  }, []);

  const tests = collection?.tests ?? [];

  return (
    <div className="flex flex-col h-full gap-5 overflow-y-auto">
      <TopTabs />
      <header className="shrink-0 bg-gradient-to-br from-slate-900 to-slate-800 p-6 sm:p-8 rounded-2xl text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <h1 className="text-2xl font-extrabold">Thi thật</h1>
              <span className="text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded-full font-black uppercase">Mới</span>
            </div>
            <p className="text-slate-300 text-sm max-w-lg">
              Làm trọn bộ Reading + Listening trong một lượt, tính giờ nghiêm ngặt như phòng thi thật —
              không tạm dừng, không xem lại đáp án cho tới khi nộp bài.
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tests.map((test) => {
          const readingDone = isAttempted(`${test.test_id}-exam-reading`);
          const listeningDone = isAttempted(`${test.test_id}-exam-listening`);
          return (
            <div
              key={test.test_id}
              className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">{test.title}</h3>
                <span className="flex items-center gap-1 text-[11px] text-slate-400 font-semibold">
                  <Clock className="w-3.5 h-3.5" /> ~120 phút
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to={`/test/${test.test_id}/academic_reading`}
                  onClick={() => markAttempted(`${test.test_id}-exam-reading`)}
                  className="flex flex-col items-center justify-center gap-1.5 py-3 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors font-bold text-xs"
                >
                  <BookOpen className="w-4 h-4" />
                  Reading
                  {readingDone && <span className="text-[10px] font-semibold text-emerald-500">✓ Đã thi</span>}
                </Link>
                <Link
                  to={`/test/${test.test_id}/listening`}
                  onClick={() => markAttempted(`${test.test_id}-exam-listening`)}
                  className="flex flex-col items-center justify-center gap-1.5 py-3 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors font-bold text-xs"
                >
                  <Headphones className="w-4 h-4" />
                  Listening
                  {listeningDone && <span className="text-[10px] font-semibold text-indigo-500">✓ Đã thi</span>}
                </Link>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                60 phút Reading (40 câu) + 30 phút Listening (40 câu). Làm lần lượt từng phần, đúng thứ tự thi thật.
              </p>
            </div>
          );
        })}

        {tests.length === 0 && (
          <div className="col-span-full bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-400">
            Đang tải bộ đề...
          </div>
        )}
      </div>
    </div>
  );
};
