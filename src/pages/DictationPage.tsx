import React, { useEffect, useMemo, useState } from 'react';
import { Headphones, ArrowRight, RotateCcw, Volume2, Upload } from 'lucide-react';
import { TestCollection, TestData, ListeningPartData } from '../types/testSchema';
import { TopTabs } from '../components/TopTabs';

interface DictationSentence {
  text: string;
}

const splitIntoSentences = (part: ListeningPartData): DictationSentence[] => {
  const sentences: DictationSentence[] = [];
  part.transcript_segments.forEach((seg: any) => {
    const lines: string[] = (seg.text || '').split('\n').map((l: string) => l.trim()).filter(Boolean);
    lines.forEach((line) => {
      // Further split long lines into sentences on ./!/? followed by a space + capital letter
      const parts = line.split(/(?<=[.?!])\s+(?=[A-Z])/);
      parts.forEach((p) => {
        const trimmed = p.trim();
        if (trimmed.length > 2) sentences.push({ text: trimmed });
      });
    });
  });
  return sentences.slice(0, 25); // keep exercises to a manageable length
};

const normalize = (s: string) => s.toLowerCase().replace(/[.,!?;:"'’]/g, '').trim();

const diffWords = (correct: string, attempt: string) => {
  const correctWords = correct.split(/\s+/);
  const attemptWords = normalize(attempt).split(/\s+/);
  return correctWords.map((word, i) => {
    const ok = normalize(word) === (attemptWords[i] || '');
    return { word, ok };
  });
};

export const DictationPage = () => {
  const [collection, setCollection] = useState<TestCollection | null>(null);
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [selectedPartIdx, setSelectedPartIdx] = useState(0);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch('/data.json')
      .then((res) => res.json())
      .then((data) => {
        const tests: TestData[] = [];
        const baseTest = data.tests?.[0];
        if (baseTest) {
          for (let i = 1; i <= 5; i++) {
            tests.push({
              ...baseTest,
              test_id: `vol1-test-${i.toString().padStart(2, '0')}`,
              title: `VOL 1 — Test ${i}`,
            });
          }
        }
        setCollection({ ...data, tests });
        if (tests[0]) setSelectedTestId(tests[0].test_id);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedTestId) return;
    const stored = localStorage.getItem(`audio_${selectedTestId}`);
    setAudioUrl(stored);
    setSentenceIdx(0);
    setInput('');
    setChecked(false);
  }, [selectedTestId, selectedPartIdx]);

  const selectedTest = collection?.tests.find((t) => t.test_id === selectedTestId);
  const parts = selectedTest?.listening.parts ?? [];
  const activePart = parts[selectedPartIdx];

  const sentences = useMemo(() => (activePart ? splitIntoSentences(activePart) : []), [activePart]);
  const currentSentence = sentences[sentenceIdx];

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedTestId) {
      const url = URL.createObjectURL(file);
      localStorage.setItem(`audio_${selectedTestId}`, url);
      setAudioUrl(url);
    }
  };

  const diff = checked && currentSentence ? diffWords(currentSentence.text, input) : null;
  const allCorrect = diff ? diff.every((d) => d.ok) : false;

  const goNext = () => {
    setSentenceIdx((i) => Math.min(i + 1, sentences.length - 1));
    setInput('');
    setChecked(false);
  };

  return (
    <div className="flex flex-col h-full gap-5 overflow-y-auto">
      <TopTabs />
      <header className="shrink-0 bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 sm:p-8 rounded-2xl text-white">
        <div className="flex items-center gap-2 mb-1.5">
          <Headphones className="w-5 h-5" />
          <h1 className="text-2xl font-extrabold">Nghe và chép</h1>
        </div>
        <p className="text-indigo-100 text-sm max-w-lg">
          Nghe từng câu và gõ lại chính xác những gì bạn nghe được — luyện phản xạ nghe chi tiết,
          rất hiệu quả để tăng điểm Listening.
        </p>
      </header>

      {/* Test / Part picker */}
      <div className="flex flex-wrap items-center gap-3 shrink-0 bg-white border border-slate-200 rounded-2xl p-3 shadow-xs">
        <select
          value={selectedTestId}
          onChange={(e) => {
            setSelectedTestId(e.target.value);
            setSelectedPartIdx(0);
          }}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
        >
          {collection?.tests.map((t) => (
            <option key={t.test_id} value={t.test_id}>
              {t.title}
            </option>
          ))}
        </select>

        <div className="flex gap-1.5">
          {parts.map((p, idx) => (
            <button
              key={p.part_number}
              onClick={() => setSelectedPartIdx(idx)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                idx === selectedPartIdx
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
            >
              Part {p.part_number}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-indigo-600 ml-auto">
          <Upload className="w-3.5 h-3.5" />
          <input
            type="file"
            accept="audio/*"
            onChange={handleAudioUpload}
            className="max-w-[160px] file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer text-xs"
            title="Tải file audio cho bài này"
          />
        </div>
      </div>

      {/* Audio player */}
      <div className="shrink-0 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
        {audioUrl ? (
          <audio controls className="w-full" src={audioUrl} />
        ) : (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
            <Volume2 className="w-4 h-4" />
            Chưa có file audio cho bài này — tải lên ở góc trên bên phải để nghe cùng lúc chép chính tả.
          </div>
        )}
      </div>

      {/* Dictation exercise */}
      {currentSentence ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">
              Câu {sentenceIdx + 1} / {sentences.length}
            </span>
            <div className="h-1.5 w-40 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all"
                style={{ width: `${((sentenceIdx + 1) / sentences.length) * 100}%` }}
              />
            </div>
          </div>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Gõ lại những gì bạn nghe được..."
            rows={3}
            className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 resize-none"
          />

          {checked && diff && (
            <div className={`p-3 rounded-xl text-sm leading-relaxed ${allCorrect ? 'bg-emerald-50' : 'bg-rose-50'}`}>
              {diff.map((d, i) => (
                <span key={i} className={`mr-1.5 ${d.ok ? 'text-emerald-700' : 'text-rose-600 underline decoration-wavy'}`}>
                  {d.word}
                </span>
              ))}
              <p className="text-[11px] text-slate-400 mt-2 font-semibold">
                {allCorrect ? '✓ Chính xác hoàn toàn!' : 'Từ gạch chân là từ bạn chép sai hoặc thiếu.'}
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => setChecked(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
            >
              Kiểm tra
            </button>
            <button
              onClick={() => {
                setInput('');
                setChecked(false);
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Làm lại câu này
            </button>
            <button
              onClick={goNext}
              disabled={sentenceIdx >= sentences.length - 1}
              className="ml-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              Câu tiếp theo <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-400">
          Không tìm thấy transcript cho phần này.
        </div>
      )}
    </div>
  );
};
