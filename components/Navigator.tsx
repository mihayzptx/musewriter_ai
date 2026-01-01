
import React from 'react';
import { StoryState, Part, Chapter } from '../types';

interface NavigatorProps {
  story: StoryState;
  onSelectChapter: (id: string) => void;
  onAddChapter: (partId: string) => void;
  onAddPart: () => void;
  language: 'en' | 'uk';
}

const Navigator: React.FC<NavigatorProps> = ({ story, onSelectChapter, onAddChapter, onAddPart, language }) => {
  const isUK = language === 'uk';

  return (
    <div className="w-64 h-full bg-slate-50 border-r border-slate-200 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          {isUK ? 'Зміст' : 'Contents'}
        </h2>
        <button 
          onClick={onAddPart}
          className="text-indigo-600 hover:text-indigo-700 p-1 rounded-md hover:bg-indigo-50"
          title={isUK ? 'Додати частину' : 'Add Part'}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {story.parts.map((part) => (
          <div key={part.id} className="space-y-1">
            <div className="flex items-center justify-between px-2 py-1 group">
              <span className="text-[11px] font-bold text-slate-500 uppercase">{part.title}</span>
              <button 
                onClick={() => onAddChapter(part.id)}
                className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-indigo-600 transition-opacity"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                </svg>
              </button>
            </div>
            <div className="space-y-0.5">
              {part.chapters.map((chap) => (
                <button
                  key={chap.id}
                  onClick={() => onSelectChapter(chap.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center gap-2 ${
                    story.activeChapterId === chap.id 
                    ? 'bg-indigo-50 text-indigo-700 font-medium shadow-sm border border-indigo-100' 
                    : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" className="opacity-40" viewBox="0 0 16 16">
                    <path d="M3.5 1h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zM4 3v10h8V3H4z"/>
                  </svg>
                  <span className="truncate">{chap.title}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Navigator;
