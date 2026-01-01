
import React, { useRef } from 'react';
import mammoth from 'mammoth';
import { StoryState, AppLanguage } from '../types';

interface DashboardProps {
  projects: StoryState[];
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  onDeleteProject: (id: string) => void;
  onImportProject: (content: string, fileName: string) => void;
  language: AppLanguage;
}

const Dashboard: React.FC<DashboardProps> = ({ projects, onSelectProject, onNewProject, onDeleteProject, onImportProject, language }) => {
  const isUK = language === 'uk';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const calculateWordCount = (project: StoryState) => {
    return project.parts.reduce((total, part) => {
      return total + part.chapters.reduce((cTotal, chap) => {
        return cTotal + (chap.content || "").split(/\s+/).filter(Boolean).length;
      }, 0);
    }, 0);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileName = file.name.replace(/\.[^/.]+$/, "");
    if (file.name.endsWith('.docx')) {
      const buffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer: buffer });
      onImportProject(result.value, fileName);
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => onImportProject(ev.target?.result as string, fileName);
      reader.readAsText(file);
    }
  };

  const labels = {
    title: isUK ? 'Студія Автора' : 'Author\'s Studio',
    subtitle: isUK ? 'Ваші літературні всесвіти в одному місці.' : 'Your literary universes in one place.',
    newProject: isUK ? 'Новий рукопис' : 'New Draft',
    importProject: isUK ? 'Імпортувати' : 'Import',
    projects: isUK ? 'Проекти' : 'Projects',
    words: isUK ? 'слів' : 'words',
    lastModified: isUK ? 'Змінено' : 'Edited'
  };

  return (
    <div className="max-w-6xl mx-auto py-24 px-8 space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex flex-col md:flex-row justify-between items-end gap-10">
        <div className="space-y-4">
          <h1 className="text-7xl font-black text-white tracking-tighter italic lowercase">{labels.title}<span className="text-indigo-600">.</span></h1>
          <p className="text-slate-500 font-medium text-lg">{labels.subtitle}</p>
        </div>
        
        <div className="flex gap-4">
          <button onClick={onNewProject} className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-500/20 active:scale-95">
            {labels.newProject}
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="px-10 py-5 bg-white/5 border border-white/10 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-white/10 transition-all active:scale-95">
            {labels.importProject}
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".docx,.txt,.md" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {projects.sort((a,b) => b.lastModified - a.lastModified).map(project => (
          <div 
            key={project.id}
            onClick={() => onSelectProject(project.id)}
            className="group bg-zinc-900/40 border border-white/5 p-10 rounded-[40px] cursor-pointer hover:border-white/20 transition-all hover:bg-zinc-900/60"
          >
            <div className="flex justify-between items-start mb-10">
              <div className="px-3 py-1 bg-indigo-500/10 text-indigo-500 rounded-full text-[10px] font-black uppercase tracking-widest">{project.language}</div>
              <button onClick={(e) => { e.stopPropagation(); if(confirm('Видалити?')) onDeleteProject(project.id); }} className="text-slate-700 hover:text-red-500 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" /></svg></button>
            </div>
            
            <h3 className="text-3xl font-black text-white mb-12 line-clamp-2 leading-tight group-hover:text-indigo-400 transition-colors">{project.title || 'Без назви'}</h3>
            
            <div className="flex items-center justify-between border-t border-white/5 pt-8">
              <div className="text-xs space-y-1">
                <span className="text-slate-500 font-bold block uppercase tracking-widest text-[9px]">{labels.words}</span>
                <span className="text-white font-black">{calculateWordCount(project).toLocaleString()}</span>
              </div>
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
