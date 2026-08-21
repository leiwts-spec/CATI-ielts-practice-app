import React from 'react';
import { Link, useLocation } from 'react-router';

export const TOP_TABS = [
  { key: 'practice', label: 'Luyện tập', href: '/' },
  { key: 'exam', label: 'Thi thật', href: '/exam-simulation', badge: 'Mới' },
  { key: 'dictation', label: 'Nghe và chép', href: '/dictation' },
  { key: 'samples', label: 'Bài mẫu', href: '/samples' },
];

export const TopTabs = () => {
  const location = useLocation();
  return (
    <div className="flex items-center gap-1 shrink-0 bg-white border border-slate-200 rounded-2xl p-1.5 w-fit shadow-xs overflow-x-auto">
      {TOP_TABS.map((tab) => {
        const active = location.pathname === tab.href;
        return (
          <Link
            key={tab.key}
            to={tab.href}
            className={`relative px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              active ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {tab.label}
            {tab.badge && (
              <span className="ml-1.5 text-[9px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-full font-black align-middle">
                {tab.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
};
