import React, { useState } from 'react';
import { Send, Bot } from 'lucide-react';
import Markdown from 'react-markdown';

export const GeminiChat = () => {
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const newMessages = [...messages, { role: 'user' as const, text: input }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input,
          history: messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }))
        })
      });
      const data = await response.json();
      setMessages([...newMessages, { role: 'model', text: data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: 'model', text: 'Error connecting to AI.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-sm text-slate-400 mt-4 font-medium uppercase tracking-widest">
            Send a message to begin
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none shadow-sm shadow-indigo-200' : 'bg-white border border-slate-200 text-slate-700 shadow-sm rounded-bl-none'}`}>
              <div className="markdown-body prose prose-sm max-w-none">
                <Markdown>{msg.text}</Markdown>
              </div>
            </div>
          </div>
        ))}
        {loading && <div className="text-slate-400 text-xs animate-pulse font-medium px-2">Assistant is typing...</div>}
      </div>
      <div className="p-4 bg-white border-t border-slate-200 flex gap-3 shrink-0">
        <input 
          type="text" 
          value={input} 
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Type your message..."
          className="flex-1 border border-slate-200 rounded-lg px-4 py-2 outline-none focus:border-indigo-500 transition-colors bg-slate-50 text-sm"
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()} className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 shadow-sm shadow-indigo-200 transition-colors">
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
