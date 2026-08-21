import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { TestCollection, TestData, ListeningData, ReadingData, BlockData, QuestionGroupData, QuestionData } from '../types/testSchema';
import { Clock, HelpCircle, ChevronLeft, ChevronRight, Flag, Menu, Settings, Play } from 'lucide-react';

export const TestRunner = () => {
  const { testId, module } = useParams();
  const navigate = useNavigate();
  const [testData, setTestData] = useState<TestData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data.json')
      .then(res => res.json())
      .then((data: TestCollection) => {
        const found = data.tests.find(t => t.test_id === testId) || data.tests[0];
        if (found) {
          setTestData(found);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load test data', err);
        setLoading(false);
      });
  }, [testId]);

  if (loading) return <div className="p-8">Loading test...</div>;
  if (!testData) return <div className="p-8 flex items-center justify-center">Test not found</div>;

  const isListening = module === 'listening';
  const moduleData = isListening ? testData.listening : (testData as any).academic_reading || testData.reading;

  if (!moduleData) {
    return (
      <div className="p-8 text-center max-w-lg mx-auto mt-20">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Module Data Missing</h2>
        <p className="text-slate-500 mb-6">The {module} module data is not available for this test in the current dataset.</p>
        <button onClick={() => navigate('/practice')} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">Go Back to Test Bank</button>
      </div>
    );
  }

  return <RunnerCore testId={testData.test_id} title={testData.title} module={module as string} data={moduleData} onExit={() => navigate('/practice')} />;
};

const RunnerCore = ({ testId, title, module, data, onExit }: { testId: string, title: string, module: string, data: any, onExit: () => void }) => {
  const isListening = module === 'listening';
  const [timeLeft, setTimeLeft] = useState(data.duration_seconds || 1800);
  const [currentPart, setCurrentPart] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [mobileTab, setMobileTab] = useState<'passage' | 'questions'>('questions');

  const parts = isListening ? (data.parts || []) : (data.passages || []);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => setTimeLeft((t: number) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Build question map for navigation
  const questions = useMemo(() => {
    let qs: QuestionData[] = [];
    parts.forEach((p: any) => {
      p.question_groups.forEach((g: any) => {
        g.questions.forEach((q: any) => qs.push(q));
      });
    });
    return qs.sort((a, b) => a.number - b.number);
  }, [parts]);

  const handleAnswer = (qNum: number, val: string) => {
    setAnswers(prev => ({ ...prev, [qNum]: val }));
  };

  const toggleFlag = (qNum: number) => {
    setFlagged(prev => ({ ...prev, [qNum]: !prev[qNum] }));
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-800">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onExit} className="text-slate-500 hover:text-slate-800">
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-bold text-sm sm:text-base hidden sm:block">{title}</h1>
            <p className="text-xs text-slate-500 capitalize">{module.replace('_', ' ')}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2 text-indigo-600 font-mono font-bold text-lg">
            <Clock className="w-5 h-5" />
            {formatTime(timeLeft)}
          </div>
          <div className="flex items-center gap-2">
            <button className="text-slate-500 hover:text-slate-800"><Settings className="w-5 h-5" /></button>
            <button className="text-slate-500 hover:text-slate-800"><HelpCircle className="w-5 h-5" /></button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Tabs */}
        <div className="flex bg-slate-100 border-b border-slate-200 shrink-0 overflow-x-auto">
          {parts.map((p: any, idx: number) => (
            <button
              key={idx}
              onClick={() => setCurrentPart(idx)}
              className={`px-6 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                currentPart === idx ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isListening ? `Part ${p.part_number}` : `Passage ${p.passage_number}`}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative">
          {!isListening ? (
            <>
              {/* Desktop Split Pane */}
              <div className="hidden md:block h-full">
                <PanelGroup direction="horizontal">
                  <Panel defaultSize={50} minSize={30}>
                    <div className="h-full overflow-y-auto p-8 bg-white border-r border-slate-200 text-lg leading-relaxed">
                       <PassageRenderer blocks={parts[currentPart].passage_blocks} />
                    </div>
                  </Panel>
                  <PanelResizeHandle className="w-2 bg-slate-100 hover:bg-indigo-100 cursor-col-resize transition-colors" />
                  <Panel defaultSize={50} minSize={30}>
                    <div className="h-full overflow-y-auto p-8 bg-slate-50">
                       <QuestionsRenderer groups={parts[currentPart].question_groups} answers={answers} onAnswer={handleAnswer} flagged={flagged} onToggleFlag={toggleFlag} />
                    </div>
                  </Panel>
                </PanelGroup>
              </div>
              
              {/* Mobile Tabs */}
              <div className="md:hidden flex flex-col h-full">
                <div className="flex shrink-0 bg-white border-b border-slate-200">
                   <button onClick={() => setMobileTab('passage')} className={`flex-1 py-3 text-sm font-bold ${mobileTab === 'passage' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}>Passage</button>
                   <button onClick={() => setMobileTab('questions')} className={`flex-1 py-3 text-sm font-bold ${mobileTab === 'questions' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}>Questions</button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 bg-white">
                  {mobileTab === 'passage' ? (
                    <PassageRenderer blocks={parts[currentPart].passage_blocks} />
                  ) : (
                    <QuestionsRenderer groups={parts[currentPart].question_groups} answers={answers} onAnswer={handleAnswer} flagged={flagged} onToggleFlag={toggleFlag} />
                  )}
                </div>
              </div>
            </>
          ) : (
            // Listening Layout
            <div className="h-full overflow-y-auto p-4 sm:p-8 max-w-4xl mx-auto w-full bg-white shadow-sm">
              <div className="bg-slate-900 text-white rounded-xl p-4 mb-8">
                {localStorage.getItem(`audio_${testId}`) ? (
                  <audio controls className="w-full" src={localStorage.getItem(`audio_${testId}`)!} />
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30"><Play className="w-5 h-5 fill-current" /></button>
                      <span className="font-mono text-sm">00:00 / 30:00</span>
                    </div>
                    <span className="text-xs text-slate-400">Audio playback not attached. Upload in Test Bank.</span>
                  </div>
                )}
              </div>
              {parts.length > 0 ? (
                <QuestionsRenderer groups={parts[currentPart].question_groups} answers={answers} onAnswer={handleAnswer} flagged={flagged} onToggleFlag={toggleFlag} />
              ) : (
                <div className="text-center p-8 text-slate-500">No questions available for this module.</div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Navigator */}
      <footer className="bg-white border-t border-slate-200 shrink-0 p-3 sm:p-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button 
            onClick={() => setCurrentPart(Math.max(0, currentPart - 1))}
            disabled={currentPart === 0}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg disabled:opacity-30"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="flex-1 flex gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
            {questions.map(q => {
              const isAnswered = !!answers[q.number];
              const isFlagged = flagged[q.number];
              return (
                <button
                  key={q.number}
                  className={`shrink-0 w-8 h-8 rounded text-xs font-semibold border transition-all ${
                    isFlagged 
                      ? 'border-amber-400 bg-amber-50 text-amber-700'
                      : isAnswered 
                        ? 'border-indigo-600 bg-indigo-600 text-white' 
                        : 'border-slate-300 bg-white text-slate-600 hover:border-indigo-400'
                  }`}
                  onClick={() => {
                     // Find which part has this question
                     const pIdx = parts.findIndex((p: any) => p.question_range[0] <= q.number && p.question_range[1] >= q.number);
                     if (pIdx >= 0) setCurrentPart(pIdx);
                     if (!isListening && window.innerWidth < 768) setMobileTab('questions');
                     // Scroll to question
                     setTimeout(() => {
                       const el = document.getElementById(`q-${q.number}`);
                       if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                     }, 100);
                  }}
                >
                  {q.number}
                </button>
              );
            })}
          </div>

          <button 
            onClick={() => setCurrentPart(Math.min(parts.length - 1, currentPart + 1))}
            disabled={currentPart === parts.length - 1}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg disabled:opacity-30"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </footer>
    </div>
  );
};

// --- Renderers ---

const PassageRenderer = ({ blocks }: { blocks: BlockData[] }) => {
  return (
    <div className="space-y-4">
      {blocks.map(b => <BlockRenderer key={b.id} block={b} />)}
    </div>
  );
};

const QuestionsRenderer = ({ groups, answers, onAnswer, flagged, onToggleFlag }: any) => {
  return (
    <div className="space-y-10">
      {groups.map((g: any) => (
        <QuestionGroup key={g.group_id} group={g} answers={answers} onAnswer={onAnswer} flagged={flagged} onToggleFlag={onToggleFlag} />
      ))}
    </div>
  );
};

const QuestionGroup = ({ group, answers, onAnswer, flagged, onToggleFlag }: any) => {
  const isInline = ['text_completion', 'form_completion', 'note_completion', 'table_completion', 'summary_completion', 'sentence_completion', 'flow_chart_completion', 'short_answer'].includes(group.question_type);

  // If inline, we parse render_blocks and replace {{q:N}}
  // If not inline, we render render_blocks, then render questions array below
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      <div className="space-y-4 text-slate-800">
        {group.render_blocks.map((b: BlockData) => (
          <BlockRenderer 
            key={b.id} 
            block={b} 
            interactive={isInline || group.question_type === 'matching' || group.question_type === 'matching_headings' || group.question_type === 'map_labeling'} 
            questions={group.questions} 
            answers={answers} 
            onAnswer={onAnswer} 
          />
        ))}
      </div>

      {!isInline && group.question_type.startsWith('multiple_choice') && (
        <div className="space-y-6 mt-6 pt-6 border-t border-slate-100">
          {group.questions.map((q: QuestionData) => (
            <div key={q.number} id={`q-${q.number}`} className="flex gap-4">
              <div className="shrink-0 pt-1">
                <button 
                  onClick={() => onToggleFlag(q.number)}
                  className={`w-6 h-6 rounded flex items-center justify-center border ${flagged[q.number] ? 'bg-amber-100 border-amber-400 text-amber-600' : 'bg-slate-100 border-slate-300 text-slate-400 hover:bg-slate-200'}`}
                >
                  {q.number}
                </button>
              </div>
              <div className="flex-1 space-y-3">
                {q.prompt && <p className="font-medium">{q.prompt}</p>}
                <div className="space-y-2">
                  {(q.options || q.shared_control?.options || []).map((opt: any) => {
                    const isMulti = group.question_type === 'multiple_choice_multiple';
                    const currentVal = answers[q.number] || '';
                    const isChecked = isMulti ? currentVal.split(',').includes(opt.value) : currentVal === opt.value;
                    
                    return (
                      <label key={opt.value} className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                        <input 
                          type={isMulti ? 'checkbox' : 'radio'} 
                          name={`q-${q.number}`}
                          value={opt.value}
                          checked={isChecked}
                          onChange={(e) => {
                            if (isMulti) {
                              let vals = currentVal ? currentVal.split(',') : [];
                              if (e.target.checked) vals.push(opt.value);
                              else vals = vals.filter((v:string) => v !== opt.value);
                              onAnswer(q.number, vals.join(','));
                            } else {
                              onAnswer(q.number, opt.value);
                            }
                          }}
                          className="mt-1"
                        />
                        <span className="font-bold text-slate-700">{opt.value}</span>
                        <span className="text-slate-600">{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {!isInline && group.question_type === 'true_false_not_given' && (
        <div className="space-y-6 mt-6 pt-6 border-t border-slate-100">
          {group.questions.map((q: QuestionData) => (
            <div key={q.number} id={`q-${q.number}`} className="flex gap-4 items-center">
              <button 
                onClick={() => onToggleFlag(q.number)}
                className={`shrink-0 w-6 h-6 rounded flex items-center justify-center border ${flagged[q.number] ? 'bg-amber-100 border-amber-400 text-amber-600' : 'bg-slate-100 border-slate-300 text-slate-400 hover:bg-slate-200'}`}
              >
                {q.number}
              </button>
              <div className="flex-1 font-medium">{q.prompt}</div>
              <div className="flex gap-2 shrink-0">
                {['TRUE', 'FALSE', 'NOT GIVEN'].map(v => (
                  <label key={v} className={`px-3 py-1.5 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${answers[q.number] === v ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>
                    <input type="radio" name={`q-${q.number}`} value={v} className="hidden" checked={answers[q.number] === v} onChange={() => onAnswer(q.number, v)} />
                    {v}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {!isInline && group.question_type === 'yes_no_not_given' && (
        <div className="space-y-6 mt-6 pt-6 border-t border-slate-100">
          {group.questions.map((q: QuestionData) => (
            <div key={q.number} id={`q-${q.number}`} className="flex gap-4 items-center">
              <button 
                onClick={() => onToggleFlag(q.number)}
                className={`shrink-0 w-6 h-6 rounded flex items-center justify-center border ${flagged[q.number] ? 'bg-amber-100 border-amber-400 text-amber-600' : 'bg-slate-100 border-slate-300 text-slate-400 hover:bg-slate-200'}`}
              >
                {q.number}
              </button>
              <div className="flex-1 font-medium">{q.prompt}</div>
              <div className="flex gap-2 shrink-0">
                {['YES', 'NO', 'NOT GIVEN'].map(v => (
                  <label key={v} className={`px-3 py-1.5 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${answers[q.number] === v ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>
                    <input type="radio" name={`q-${q.number}`} value={v} className="hidden" checked={answers[q.number] === v} onChange={() => onAnswer(q.number, v)} />
                    {v}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const BlockRenderer = ({ block, interactive, questions, answers, onAnswer }: { block: BlockData, interactive?: boolean, questions?: QuestionData[], answers?: any, onAnswer?: any }) => {
  if (block.type === 'paragraph') {
    const isHeading = block.style && block.style.startsWith('Heading');
    const content = interactive ? parseInteractiveText(block.text || '', questions, answers, onAnswer) : block.text;
    
    if (isHeading) return <h3 className="font-bold text-lg text-slate-900 mt-4 mb-2">{content}</h3>;
    return <p className="mb-3">{content}</p>;
  }
  
  if (block.type === 'table' && block.rows) {
    return (
      <div className="overflow-x-auto my-4 border rounded-xl border-slate-200">
        <table className="w-full text-left text-sm border-collapse">
          <tbody>
            {block.rows.map((row, i) => (
              <tr key={i} className="border-b border-slate-200 last:border-0">
                {row.map((cell, j) => (
                  <td key={j} colSpan={cell.colspan} className={`p-3 border-r border-slate-200 last:border-0 ${i === 0 ? 'bg-slate-50 font-bold' : ''}`}>
                    {interactive ? parseInteractiveText(cell.text, questions, answers, onAnswer) : cell.text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === 'image' && block.images) {
    return (
      <div className="my-4 flex flex-col items-center">
        {block.images.map((img, i) => (
          <img key={i} src={img.asset} alt={img.alt} className="max-w-full rounded-xl border border-slate-200" />
        ))}
      </div>
    );
  }

  return null;
};

// Replace {{q:N}} with inputs
const parseInteractiveText = (text: string, questions?: QuestionData[], answers?: any, onAnswer?: any) => {
  if (!text) return null;
  const parts = text.split(/(\{\{q:\d+\}\})/g);
  
  return (
    <>
      {parts.map((part, i) => {
        const match = part.match(/\{\{q:(\d+)\}\}/);
        if (match) {
          const qNum = parseInt(match[1], 10);
          const qDef = questions?.find(q => q.number === qNum);
          
          if (qDef?.control === 'select') {
            return (
              <span key={i} id={`q-${qNum}`} className="inline-flex items-center gap-2 mx-1">
                <span className="text-xs font-bold w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center">{qNum}</span>
                <select 
                  className="border border-slate-300 rounded px-2 py-1 text-sm bg-slate-50 focus:border-indigo-500 outline-none"
                  value={answers?.[qNum] || ''}
                  onChange={e => onAnswer?.(qNum, e.target.value)}
                >
                  <option value="">--</option>
                  {(qDef.options || qDef.shared_control?.options || []).map((o: any) => (
                    <option key={o.value} value={o.value}>{o.value}</option>
                  ))}
                </select>
              </span>
            );
          }
          
          return (
            <span key={i} id={`q-${qNum}`} className="inline-flex items-center gap-2 mx-1">
              <span className="text-xs font-bold w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center">{qNum}</span>
              <input 
                type="text" 
                className="border-b-2 border-slate-300 px-2 py-1 w-32 text-sm bg-slate-50 focus:border-indigo-500 focus:bg-white transition-colors outline-none"
                value={answers?.[qNum] || ''}
                onChange={e => onAnswer?.(qNum, e.target.value)}
              />
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
};
