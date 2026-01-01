
import React, { useState } from 'react';
import { chatWithAI } from '../geminiService';
import { StoryState } from '../types';

interface SidebarProps {
  story: StoryState;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  onTranslate: () => void;
  isTranslating: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ story, onAnalyze, isAnalyzing, onTranslate, isTranslating }) => {
  const isUK = story.language === 'uk';
  const labels = {
    title: isUK ? 'Підтримка історії' : 'Story Support',
    analyze: isUK ? 'Глибокий аналіз' : 'Deep Analyze Story',
    analyzing: isUK ? 'Аналіз...' : 'Deep Analyzing...',
    translate: isUK ? 'Перекласти (EN)' : 'Translate (UK)',
    translating: isUK ? 'Переклад...' : 'Translating...',
    welcome: isUK ? "Вітаю, авторе. Чим я можу допомогти сьогодні?" : "Hello, Author. How can I help with your story today?",
    thinking: isUK ? "ШІ думає..." : "AI is thinking...",
    placeholder: isUK ? "Запитайте про сюжет, героїв..." : "Ask about your plot, characters...",
    error: isUK ? "Вибачте, виникла проблема." : "Sorry, I had trouble processing that request."
  };

  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: labels.welcome }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput("");
    setLoading(true);

    try {
      const response = await chatWithAI(userMsg, story);
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: labels.error }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-80 h-full flex flex-col bg-white border-l border-slate-200 shadow-sm">
      <div className="p-4 border-b border-slate-100 flex flex-col gap-2">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">{labels.title}</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing || isTranslating}
            className={`py-2 px-2 rounded-lg font-medium text-[11px] transition-all flex items-center justify-center gap-1 ${
              isAnalyzing 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
            }`}
          >
            {isAnalyzing ? labels.analyzing : labels.analyze}
          </button>
          <button
            onClick={onTranslate}
            disabled={isTranslating || isAnalyzing}
            className={`py-2 px-2 rounded-lg font-medium text-[11px] transition-all flex items-center justify-center gap-1 border border-indigo-200 text-indigo-600 hover:bg-indigo-50 active:scale-95 ${
              isTranslating ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed' : ''
            }`}
          >
            {isTranslating ? labels.translating : labels.translate}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-slate-100 text-slate-800 rounded-bl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 p-3 rounded-2xl animate-pulse text-slate-400 text-xs">{labels.thinking}</div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={labels.placeholder}
            className="w-full p-3 pr-10 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none h-20"
          />
          <button
            onClick={handleSend}
            className="absolute bottom-2 right-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.001.26.41a.5.5 0 0 0 .886-.083l6-15Zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471-.47 1.178Z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
