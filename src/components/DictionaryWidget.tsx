import React, { useEffect, useState } from 'react';
import { Book, ExternalLink, X, Search } from 'lucide-react';

export const DictionaryWidget: React.FC = () => {
  const [selectedText, setSelectedText] = useState('');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const handleMouseUp = (e: MouseEvent) => {
      // Small timeout to allow selection to register
      setTimeout(() => {
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 0) {
          const text = selection.toString().trim();
          // Only show for single words or short phrases
          if (text.split(' ').length <= 3 && /^[a-zA-Z\s-]+$/.test(text)) {
            setSelectedText(text);
            setShowPopup(true);
            
            // Calculate position relative to selection
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            
            // Ensure the popup doesn't go off-screen
            let x = rect.left + (rect.width / 2);
            let y = rect.top - 10;
            
            setPosition({ x, y });
          } else {
            setShowPopup(false);
          }
        } else {
          // Don't close if clicking inside the popup
          const target = e.target as HTMLElement;
          if (!target.closest('#dictionary-popup')) {
            setShowPopup(false);
          }
        }
      }, 10);
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  if (!showPopup || !selectedText) return null;

  const openOxford = () => {
    window.open(`https://www.oxfordlearnersdictionaries.com/definition/english/${selectedText.toLowerCase().replace(/\s+/g, '-')}`, '_blank', 'width=800,height=600');
    setShowPopup(false);
  };

  const openLongman = () => {
    window.open(`https://www.ldoceonline.com/dictionary/${selectedText.toLowerCase().replace(/\s+/g, '-')}`, '_blank', 'width=800,height=600');
    setShowPopup(false);
  };

  const openCambridge = () => {
    window.open(`https://dictionary.cambridge.org/dictionary/english/${selectedText.toLowerCase().replace(/\s+/g, '-')}`, '_blank', 'width=800,height=600');
    setShowPopup(false);
  };

  return (
    <div 
      id="dictionary-popup"
      className="fixed z-[100] bg-white rounded-xl shadow-xl border border-slate-200 p-3 w-64 animate-in fade-in zoom-in-95 duration-200"
      style={{
        left: Math.max(10, Math.min(position.x - 128, window.innerWidth - 260)),
        top: Math.max(10, position.y - 140) // Position above the text
      }}
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
        <div className="flex items-center gap-1.5 text-indigo-700 font-semibold text-sm">
          <Book className="w-4 h-4" />
          <span className="truncate max-w-[150px]">"{selectedText}"</span>
        </div>
        <button 
          onClick={() => setShowPopup(false)}
          className="text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 p-0.5"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      
      <div className="space-y-2">
        <p className="text-xs text-slate-500 font-medium mb-1">Tra từ điển chuyên ngành:</p>
        
        <button 
          onClick={openOxford}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-sm font-medium rounded-lg border border-slate-200 hover:border-indigo-200 transition-colors"
        >
          <span>Oxford Dictionary</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
        
        <button 
          onClick={openLongman}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-sm font-medium rounded-lg border border-slate-200 hover:border-indigo-200 transition-colors"
        >
          <span>Longman Dictionary</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
        
        <button 
          onClick={openCambridge}
          className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-sm font-medium rounded-lg border border-slate-200 hover:border-indigo-200 transition-colors"
        >
          <span>Cambridge</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
