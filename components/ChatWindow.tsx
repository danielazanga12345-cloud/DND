
import React, { useRef, useEffect, useState } from 'react';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onSendMessage }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950/40 backdrop-blur-sm relative">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scroll">
        {messages.map((msg, i) => {
          const displayBody = msg.text.replace(/\[.*?\]/g, "").trim();
          if (!displayBody && !msg.imageUrl) return null;

          return (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in duration-500`}>
              {msg.imageUrl && (
                <div className="mb-4 w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
                  <img src={msg.imageUrl} className="w-full h-auto object-cover opacity-90" />
                </div>
              )}
              
              <div className={`max-w-[85%] rounded-2xl p-6 shadow-xl leading-relaxed relative group ${msg.role === 'user' ? 'bg-amber-800 text-white rounded-tr-none border border-amber-600' : 'bg-slate-900/90 text-slate-100 rounded-tl-none border border-slate-700'}`}>
                <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap font-medium">
                  {displayBody}
                  {msg.isStreaming && <span className="inline-block w-1.5 h-4 ml-1 bg-amber-500 animate-pulse align-middle"></span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-slate-900/80 border-t border-slate-800 backdrop-blur-md">
        <form onSubmit={handleSubmit} className="relative flex items-center max-w-5xl mx-auto gap-2">
          <input 
            type="text" 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Cosa fai?" 
            className="flex-1 bg-slate-800/50 text-white border border-slate-700 rounded-xl py-4 px-6 focus:outline-none focus:border-amber-500/50" 
            disabled={isLoading} 
          />
          <button type="submit" className="p-4 bg-amber-600 hover:bg-amber-500 text-white rounded-xl transition-all shadow-lg disabled:opacity-30" disabled={!input.trim() || isLoading}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
