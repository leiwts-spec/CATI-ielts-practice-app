import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  Play,
  Upload,
  Sparkles,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { getStoredLessons } from '../lib/lessonStore';
import { isAttempted, markAttempted } from '../lib/progressStore';
import { TestCollection, TestData } from '../types/testSchema';
import { TopTabs } from '../components/TopTabs';

type Skill = 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING';

const SKILL_META: Record<
  Skill,
  { label: string; emoji: string; icon: any; iconBox: string; badge: string }
> = {
  READING: {
    label: 'Reading',
    emoji: '📖',
    icon: BookOpen,
    iconBox: 'bg-emerald-50 text-emerald-600',
    badge: 'bg-emerald-100 text-emerald-700',
  },
  LISTENING: {
    label: 'Listening',
    emoji: '🎧',
    icon: Headphones,
    iconBox: 'bg-indigo-50 text-indigo-600',
    badge: 'bg-indigo-100 text-indigo-700',
  },
  WRITING: {
    label: 'Writing',
    emoji: '✍️',
    icon: PenTool,
    iconBox: 'bg-purple-50 text-purple-600',
    badge: 'bg-purple-100 text-purple-700',
  },
  SPEAKING: {
    label: 'Speaking',
    emoji: '🗣️',
    icon: Mic,
    iconBox: 'bg-amber-50 text-amber-600',
    badge: 'bg-amber-100 text-amber-700',
  },
};

interface PracticeItem {
  id: string;
  title: string;
  skill: Skill;
  href: string;
  isFullTest: boolean;
  source: string;
  meta: string;
  attemptKey: string;
}

export const Home = () => {
  const [lessons, setLessons] = useState<any[]>([]);
  const [collection, setCollection] = useState<TestCollection | null>(null);
  const [skillFilter, setSkillFilter] = useState<Skill | 'ALL'>('ALL');
  const [progressFilter, setProgressFilter] = useState<'ALL' | 'DONE' | 'TODO'>('ALL');
  const [formatFilter, setFormatFilter] = useState<'ALL' | 'FULL' | 'SINGLE'>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [, forceTick] = useState(0);

  useEffect(() => {
    setLessons(getStoredLessons());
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

  // Build a unified list of practice items from both data sources
  const items: PracticeItem[] = useMemo(() => {
    const out: PracticeItem[] = [];

    // PDF-extracted single-skill lessons (Reading / Writing)
    lessons.forEach((lesson) => {
      if (lesson.moduleType === 'READING' || lesson.moduleType === 'WRITING') {
        out.push({
          id: lesson.id,
          title: lesson.title,
          skill: lesson.moduleType,
          href: `/practice?testId=${lesson.id}`,
          isFullTest: false,
          source: 'Đề trích xuất PDF',
          meta: lesson.totalQuestions ? `${lesson.totalQuestions} câu hỏi` : `${lesson.durationMinutes} phút`,
          attemptKey: lesson.id,
        });
      }
    });

    // Full tests (Reading + Listening combined) from the VOL collection
    collection?.tests.forEach((test) => {
      out.push({
        id: `${test.test_id}-reading`,
        title: `${test.title} — Reading`,
        skill: 'READING',
        href: `/test/${test.test_id}/academic_reading`,
        isFullTest: true,
        source: 'Bộ đề VOL 1',
        meta: '40 câu hỏi',
        attemptKey: `${test.test_id}-reading`,
      });
      out.push({
        id: `${test.test_id}-listening`,
        title: `${test.title} — Listening`,
        skill: 'LISTENING',
        href: `/test/${test.test_id}/listening`,
        isFullTest: true,
        source: 'Bộ đề VOL 1',
        meta: '40 câu hỏi',
        attemptKey: `${test.test_id}-listening`,
      });
    });

    return out;
  }, [lessons, collection]);

  const sourceOptions = useMemo(() => {
    const set = new Set(items.map((i) => i.source));
    return Array.from(set);
  }, [items]);

  const filtered = items.filter((item) => {
    if (skillFilter !== 'ALL' && item.skill !== skillFilter) return false;
    if (formatFilter === 'FULL' && !item.isFullTest) return false;
    if (formatFilter === 'SINGLE' && item.isFullTest) return false;
    if (sourceFilter !== 'ALL' && item.source !== sourceFilter) return false;
    const done = isAttempted(item.attemptKey);
    if (progressFilter === 'DONE' && !done) return false;
    if (progressFilter === 'TODO' && done) return false;
    return true;
  });

  const grouped = useMemo(() => {
    const map = new Map<Skill, PracticeItem[]>();
    filtered.forEach((item) => {
      const arr = map.get(item.skill) || [];
      arr.push(item);
      map.set(item.skill, arr);
    });
    return map;
  }, [filtered]);

  const handleStart = (attemptKey: string) => {
    markAttempted(attemptKey);
    forceTick((n) => n + 1);
  };

  const skillOrder: Skill[] = ['READING', 'LISTENING', 'WRITING', 'SPEAKING'];

  return (
    <div className="flex flex-col h-full gap-5 overflow-y-auto">
      {/* Secondary top nav, mirrors the public site structure */}
      <TopTabs />

      {/* Hero */}
      <header className="shrink-0 bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 sm:p-8 rounded-2xl text-white relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 backdrop-blur-sm uppercase">
                Gemini AI
              </span>
              <span className="text-[11px] text-indigo-100 font-medium">Trích xuất đề thi tự động từ PDF</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">Luyện thi IELTS cùng nhau</h1>
            <p className="text-indigo-100 text-sm mt-1 max-w-lg">
              Reading, Listening, Writing — luyện ngay không cần chờ, chấm điểm tức thì.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Link
              to="/teacher/lessons"
              className="px-4 py-2.5 bg-white text-indigo-700 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-indigo-50 transition-colors"
            >
              <Upload className="w-4 h-4" />
              Tải lên đề PDF
            </Link>
          </div>
        </div>
      </header>

      {/* Skill tabs */}
      <div className="flex items-center gap-2 shrink-0 overflow-x-auto pb-1">
        <button
          onClick={() => setSkillFilter('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-colors ${
            skillFilter === 'ALL'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          Tất cả
        </button>
        {skillOrder.map((skill) => {
          const meta = SKILL_META[skill];
          const active = skillFilter === skill;
          return (
            <button
              key={skill}
              onClick={() => setSkillFilter(skill)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <span>{meta.emoji}</span> {meta.label}
            </button>
          );
        })}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 shrink-0 bg-white border border-slate-200 rounded-2xl p-3 shadow-xs">
        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold pl-1 pr-2">
          <Filter className="w-3.5 h-3.5" /> Bộ lọc
        </div>

        <FilterDropdown
          label="Tiến độ"
          value={progressFilter}
          onChange={(v) => setProgressFilter(v as any)}
          options={[
            { value: 'ALL', label: 'Hiện tất cả' },
            { value: 'TODO', label: 'Hiện chưa làm' },
            { value: 'DONE', label: 'Hiện đã làm' },
          ]}
        />

        <FilterDropdown
          label="Dạng bài"
          value={formatFilter}
          onChange={(v) => setFormatFilter(v as any)}
          options={[
            { value: 'ALL', label: 'Tất cả dạng bài' },
            { value: 'FULL', label: 'Chỉ hiện Full Test' },
            { value: 'SINGLE', label: 'Chỉ hiện Test lẻ' },
          ]}
        />

        <FilterDropdown
          label="Nguồn tài liệu"
          value={sourceFilter}
          onChange={setSourceFilter}
          options={[{ value: 'ALL', label: 'Tất cả nguồn' }, ...sourceOptions.map((s) => ({ value: s, label: s }))]}
        />

        <div className="ml-auto text-xs text-slate-400 font-semibold pr-1">
          Hiển thị {filtered.length} kết quả
        </div>
      </div>

      {/* Results, grouped by skill */}
      <div className="flex flex-col gap-6 flex-1">
        {skillOrder
          .filter((s) => grouped.has(s))
          .map((skill) => {
            const meta = SKILL_META[skill];
            const Icon = meta.icon;
            return (
              <section key={skill} className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col gap-3">
                <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span>{meta.emoji}</span> IELTS {meta.label}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {grouped.get(skill)!.map((item) => {
                    const done = isAttempted(item.attemptKey);
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-xs transition-all flex items-center justify-between gap-3 bg-slate-50/40"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-lg ${meta.iconBox} flex items-center justify-center font-bold shrink-0`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`px-2 py-0.5 ${meta.badge} rounded text-[10px] font-bold uppercase`}>
                                {item.isFullTest ? 'Full Test' : 'Test lẻ'}
                              </span>
                              <span className="text-xs text-slate-400">{item.meta}</span>
                              {done && (
                                <span className="text-[10px] text-emerald-600 font-bold">✓ Đã làm</span>
                              )}
                            </div>
                            <h4 className="font-bold text-slate-900 text-sm mt-1 truncate">{item.title}</h4>
                            <p className="text-xs text-slate-400 mt-0.5">{item.source}</p>
                          </div>
                        </div>

                        <Link
                          to={item.href}
                          onClick={() => handleStart(item.attemptKey)}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 transition-colors"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          Làm bài
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-400 flex-1 flex flex-col items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-slate-300" />
            Không có đề nào khớp với bộ lọc hiện tại.
          </div>
        )}
      </div>

      {/* FAQ, mirrors the public site's trust-building section */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 flex flex-col gap-4 shrink-0">
        <h2 className="font-bold text-slate-900 text-base">Câu hỏi thường gặp</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FAQ.map((f) => (
            <div key={f.q}>
              <p className="text-sm font-bold text-slate-800">{f.q}</p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const FAQ = [
  {
    q: 'Nền tảng này có miễn phí không?',
    a: 'Có. Toàn bộ đề Reading, Listening và Writing đều miễn phí, không giới hạn số lần luyện tập.',
  },
  {
    q: 'Đề thi lấy từ đâu?',
    a: 'Đề được trích xuất tự động từ tài liệu PDF bằng AI, cùng với các đề mẫu có sẵn trong hệ thống.',
  },
  {
    q: 'Hệ thống chấm Writing có chính xác không?',
    a: 'AI chấm theo 4 tiêu chí IELTS chuẩn — nên kết hợp thêm với giáo viên để có kết quả tốt nhất.',
  },
  {
    q: 'Tôi có cần tài khoản để luyện tập không?',
    a: 'Không bắt buộc, nhưng đăng nhập giúp lưu lại tiến độ và lịch sử làm bài của bạn.',
  },
];

function FilterDropdown({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-200 cursor-pointer"
        title={label}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  );
}
