/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout, db } from './lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

// Placeholder Components
const LOGIN_HIGHLIGHTS = [
  { emoji: '📖', label: 'Reading & Listening', detail: 'Kho đề đa dạng, có đáp án & giải thích chi tiết' },
  { emoji: '✍️', label: 'Writing chấm bởi AI', detail: 'Chấm theo 4 tiêu chí giám khảo quốc tế' },
  { emoji: '🎯', label: 'Phòng thi mô phỏng', detail: 'Giao diện & thời gian chuẩn thi thật' },
];

const Login = ({ onLogin, onBypass }: { onLogin: () => void, onBypass: () => void }) => {
  const [loading, setLoading] = useState(false);
  const handleLogin = async () => {
    setLoading(true);
    try {
      const result = await googleSignIn();
      if (result) {
        // Create/Update user in Firestore
        const userRef = doc(db, 'users', result.user.uid);
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          await setDoc(userRef, {
            uid: result.user.uid,
            email: result.user.email,
            name: result.user.displayName || 'Unknown',
            role: 'STUDENT', // Default to student
            createdAt: serverTimestamp()
          });
        }
        onLogin();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen w-full bg-slate-50 font-sans text-slate-900 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-sm border border-slate-200 bg-white">
        {/* Left: brand / value prop panel */}
        <div className="hidden md:flex flex-col justify-between p-10 bg-indigo-600 text-white relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-indigo-500/40 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full bg-indigo-400/30 blur-2xl" />

          <div className="relative z-10">
            <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center mb-6 backdrop-blur-sm">
              <span className="text-lg font-black">IM</span>
            </div>
            <h1 className="text-2xl font-extrabold leading-snug">
              Luyện thi IELTS<br />đúng chuẩn phòng thi
            </h1>
            <p className="text-indigo-100 text-sm mt-3 leading-relaxed max-w-xs">
              Ngân hàng đề Reading, Listening, Writing được trích xuất tự động bằng AI — luyện đến khi thành thạo, hoàn toàn miễn phí.
            </p>
          </div>

          <div className="relative z-10 flex flex-col gap-4 mt-10">
            {LOGIN_HIGHLIGHTS.map((h) => (
              <div key={h.label} className="flex items-start gap-3">
                <span className="text-xl leading-none">{h.emoji}</span>
                <div>
                  <p className="text-sm font-bold">{h.label}</p>
                  <p className="text-xs text-indigo-100/90">{h.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: auth form */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto">
            <h2 className="text-xl font-bold mb-1">Chào mừng trở lại</h2>
            <p className="text-slate-500 mb-8 text-sm">Đăng nhập để lưu tiến độ và tiếp tục luyện thi.</p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full py-3 px-4 bg-slate-900 text-white rounded-xl font-semibold shadow-sm hover:bg-slate-800 disabled:opacity-50 transition-colors text-sm flex items-center justify-center gap-2"
              >
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập với Google'}
              </button>
              <div className="flex items-center gap-3 my-1">
                <div className="h-px bg-slate-200 flex-1" />
                <span className="text-[11px] text-slate-400 font-medium uppercase">hoặc</span>
                <div className="h-px bg-slate-200 flex-1" />
              </div>
              <button
                onClick={onBypass}
                disabled={loading}
                className="w-full py-3 px-4 bg-indigo-50 text-indigo-700 rounded-xl font-bold hover:bg-indigo-100 disabled:opacity-50 transition-colors text-sm"
              >
                Vào luyện tập ngay (Dev Mode)
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-8 text-center leading-relaxed">
              Miễn phí, không cần thẻ tín dụng. Bằng việc tiếp tục, bạn đồng ý với Điều khoản dịch vụ của chúng tôi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

import { useLocation, NavLink, Link } from 'react-router';
import { 
  LayoutDashboard, 
  BookOpen, 
  PenTool, 
  Menu, 
  ChevronLeft, 
  ChevronRight, 
  LogOut, 
  GraduationCap,
} from 'lucide-react';

const DashboardLayout = ({ user, children, onLogout }: any) => {
  const [role, setRole] = useState('STUDENT');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();
  const isPracticePage = location.pathname.startsWith('/practice');

  useEffect(() => {
    if (user.isDev) {
      setRole('ADMIN'); // Dev bypass gets admin access
      return;
    }
    const fetchRole = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) setRole(snap.data().role);
      } catch (err) {
        console.error('Failed to fetch user role:', err);
      }
    };
    fetchRole();
  }, [user]);

  // Auto-collapse sidebar in practice mode on small screens
  useEffect(() => {
    if (isPracticePage && window.innerWidth < 1280) {
      setIsSidebarCollapsed(true);
    }
  }, [isPracticePage]);

  return (
    <div className="flex flex-col h-screen w-full bg-slate-100 font-sans text-slate-900 overflow-hidden select-none">
      {/* Top Navbar */}
      <nav className="h-14 flex items-center justify-between px-4 sm:px-6 bg-white border-b border-slate-200 shrink-0 z-30">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsSidebarCollapsed(prev => !prev)}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title={isSidebarCollapsed ? "Mở rộng thanh menu" : "Thu gọn thanh menu"}
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-slate-900 leading-tight">IELTS AI Platform</span>
              <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">Exam Simulator</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-full">
            <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
              {user.displayName?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-xs font-semibold text-slate-800">{user.displayName || 'Candidate'}</span>
            <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold uppercase">
              {role}
            </span>
          </div>
        </div>
      </nav>

      {/* Main Workspace Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <aside className={`${
          isSidebarCollapsed ? 'w-16' : 'w-60'
        } bg-white border-r border-slate-200 p-3 flex flex-col gap-6 shrink-0 transition-all duration-300 z-20`}>
          <div className="flex flex-col gap-1">
            {!isSidebarCollapsed && (
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-1">
                {role} Menu
              </p>
            )}

            <NavLink 
              to="/" 
              end
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive 
                  ? 'bg-indigo-50 text-indigo-700 font-extrabold shadow-xs' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              title="Tổng quan"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              {!isSidebarCollapsed && <span>Tổng quan</span>}
            </NavLink>

            {(role === 'ADMIN' || role === 'TEACHER') && (
              <NavLink 
                to="/teacher/lessons" 
                className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-700 font-extrabold shadow-xs' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
                title="Kho Bài học & Đề thi"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                {!isSidebarCollapsed && <span>Kho Bài thi PDF</span>}
              </NavLink>
            )}

            <NavLink 
              to="/practice" 
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive 
                  ? 'bg-indigo-600 text-white font-extrabold shadow-sm shadow-indigo-200' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              title="Phòng Luyện thi"
            >
              <PenTool className="w-4 h-4 shrink-0" />
              {!isSidebarCollapsed && <span>Phòng Thi & Luyện</span>}
            </NavLink>
          </div>

          <div className="mt-auto pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button 
              onClick={() => setIsSidebarCollapsed(prev => !prev)}
              className="w-full flex items-center justify-center gap-2 py-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : (
                <>
                  <ChevronLeft className="w-4 h-4" />
                  <span>Thu gọn menu</span>
                </>
              )}
            </button>
            <button 
              onClick={onLogout} 
              className="w-full flex items-center justify-center gap-2 py-2 bg-slate-50 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!isSidebarCollapsed && <span>Đăng xuất</span>}
            </button>
          </div>
        </aside>
        
        {/* Main Content Area */}
        <main className={`flex-1 ${isPracticePage ? 'p-2 sm:p-3 md:p-4' : 'p-4 sm:p-6 md:p-8'} flex flex-col min-w-0 overflow-hidden bg-slate-100/70`}>
          {children}
        </main>
      </div>
    </div>
  );
};

import { PracticePage } from './pages/PracticePage';
import { TestRunner } from './pages/TestRunner';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { DictionaryWidget } from './components/DictionaryWidget';
import { Home } from './pages/Home';
import { ExamSimulationPage } from './pages/ExamSimulationPage';
import { DictationPage } from './pages/DictationPage';
import { SamplesPage } from './pages/SamplesPage';

export default function App() {
  const [user, setUser] = useState<any>({ uid: 'dev-user', displayName: 'Admin Teacher', email: 'dev@ielts.com', isDev: true });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Disabled Firebase initAuth to bypass login entirely
    /*
    const unsubscribe = initAuth(
      (u) => { setUser(u); setLoading(false); },
      () => { setUser(null); setLoading(false); }
    );
    return () => unsubscribe();
    */
  }, []);

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  if (!user) {
    return <Login 
      onLogin={() => setLoading(true)} 
      onBypass={() => setUser({ uid: 'dev-user', displayName: 'Dev User', email: 'dev@test.com', isDev: true })}
    />;
  }

  return (
    <BrowserRouter>
      <DictionaryWidget />
      <DashboardLayout user={user} onLogout={() => {
        if (user.isDev) setUser(null);
        else logout();
      }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/exam-simulation" element={<ExamSimulationPage />} />
          <Route path="/dictation" element={<DictationPage />} />
          <Route path="/samples" element={<SamplesPage />} />
          <Route path="/test/:testId/:module" element={<TestRunner />} />
          <Route path="/teacher/lessons" element={<TeacherDashboard />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </DashboardLayout>
    </BrowserRouter>
  );
}
