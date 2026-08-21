import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { TestCollection, TestData } from '../types/testSchema';
import { BookOpen, Headphones, Play, Upload } from 'lucide-react';

export const PracticePage = () => {
  const [collection, setCollection] = useState<TestCollection | null>(null);
  const [audioFiles, setAudioFiles] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch('/data.json')
      .then(res => res.json())
      .then(data => {
        const mockTests: TestData[] = [];
        const baseTest = data.tests[0];
        if (baseTest) {
          for (let i = 1; i <= 10; i++) {
            mockTests.push({
              ...baseTest,
              test_id: `vol1-test-${i.toString().padStart(2, '0')}`,
              title: `IELTS Vol 1 - Test ${i}`
            });
          }
        }
        setCollection({ ...data, tests: mockTests });
      })
      .catch(console.error);
  }, []);

  const handleAudioUpload = (testId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioFiles(prev => ({ ...prev, [testId]: url }));
      localStorage.setItem(`audio_${testId}`, url);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold mb-2">Test Bank</h1>
      <p className="text-slate-500 mb-8">{collection?.title || 'Loading tests...'}</p>
      
      <div className="grid gap-4">
        {collection?.tests.map(test => (
          <div key={test.test_id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-lg text-slate-800">{test.title}</h2>
              <div className="text-sm text-slate-500 flex gap-4 mt-2">
                <span className="flex items-center gap-1"><Headphones className="w-4 h-4"/> 40 Questions</span>
                <span className="flex items-center gap-1"><BookOpen className="w-4 h-4"/> 40 Questions</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <div className="flex flex-col gap-2 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100">
                <div className="flex items-center gap-2">
                  <Link to={`/test/${test.test_id}/listening`} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 rounded-lg font-semibold text-sm transition-colors">
                    <Play className="w-4 h-4" /> Listening
                  </Link>
                </div>
                <div className="flex items-center gap-2 text-xs text-indigo-600">
                  <Upload className="w-3 h-3" />
                  <input 
                    type="file" 
                    accept="audio/*" 
                    onChange={(e) => handleAudioUpload(test.test_id, e)}
                    className="max-w-[140px] file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
                    title="Add listening file"
                  />
                </div>
                {audioFiles[test.test_id] && (
                  <div className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
                    ✓ Audio loaded
                  </div>
                )}
              </div>
              
              <div className="flex items-center p-3 bg-emerald-50/50 rounded-lg border border-emerald-100">
                <Link to={`/test/${test.test_id}/academic_reading`} className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-lg font-semibold text-sm transition-colors h-full w-full">
                  <Play className="w-4 h-4" /> Reading
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
