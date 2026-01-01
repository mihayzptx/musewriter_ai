
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Editor from './components/Editor';
import Sidebar from './components/Sidebar';
import Navigator from './components/Navigator';
import Visualizer from './components/Visualizer';
import CharacterPlaceBoard from './components/CharacterPlaceBoard';
import Dashboard from './components/Dashboard';
import { analyzeStory, processImportedStory, generateFictionalMap } from './geminiService';
import { StoryState, AppLanguage, Chapter, Part, Character, Place } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'write' | 'visualize' | 'characters'>('dashboard');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isGeneratingMap, setIsGeneratingMap] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'saved' | 'error'>('idle');
  
  const [projects, setProjects] = useState<StoryState[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persistence (LocalStorage fallback)
  useEffect(() => {
    const saved = localStorage.getItem('musescribe_library_v4');
    if (saved) {
      try { setProjects(JSON.parse(saved)); } catch (e) { console.error("Library load failed"); }
    }
  }, []);

  // Real Auto-sync effect to Neon DB (or local fallback)
  useEffect(() => {
    localStorage.setItem('musescribe_library_v4', JSON.stringify(projects));
    
    const activeProject = projects.find(p => p.id === activeProjectId);
    if (activeProject) {
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
      
      setSyncStatus('syncing');
      syncTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ story: activeProject })
          });
          
          if (response.ok) {
            setSyncStatus('saved');
          } else {
            // Locally /api/sync will 404 unless using 'vercel dev'. 
            // We set 'idle' to indicate we are only using local storage for now.
            setSyncStatus(response.status === 404 ? 'idle' : 'error');
          }
        } catch (err) {
          // Silent fail locally if server is not present
          setSyncStatus('idle');
        }
      }, 3000); // 3 second debounce
    }
  }, [projects, activeProjectId]);

  const story = useMemo(() => projects.find(p => p.id === activeProjectId) || null, [activeProjectId, projects]);

  const activeChapter = useMemo(() => {
    if (!story) return null;
    for (const part of story.parts) {
      const found = part.chapters.find(c => c.id === story.activeChapterId);
      if (found) return found;
    }
    return story.parts[0]?.chapters[0] || null;
  }, [story]);

  const updateActiveProject = (updates: Partial<StoryState> | ((prev: StoryState) => StoryState)) => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        const next = typeof updates === 'function' ? updates(p) : { ...p, ...updates };
        return { ...next, lastModified: Date.now() };
      }
      return p;
    }));
  };

  const updateActiveChapter = (updates: Partial<Chapter>) => {
    if (!story || !activeProjectId) return;
    updateActiveProject({
      parts: story.parts.map(part => ({
        ...part,
        chapters: part.chapters.map(chap => 
          chap.id === story.activeChapterId ? { ...chap, ...updates } : chap
        )
      }))
    });
  };

  const generateId = () => crypto.randomUUID?.() || `id-${Date.now()}`;

  const handleNewProject = () => {
    const newId = generateId();
    const newStory: StoryState = {
      id: newId,
      title: "",
      parts: [{ id: generateId(), title: 'Частина 1', chapters: [{ id: generateId(), title: 'Розділ 1', content: '' }] }],
      activeChapterId: 'none',
      characters: [],
      places: [],
      plotPoints: [],
      relationships: [],
      language: 'uk',
      lastModified: Date.now(),
      worldType: 'fictional'
    };
    newStory.activeChapterId = newStory.parts[0].chapters[0].id;
    setProjects(prev => [newStory, ...prev]);
    setActiveProjectId(newId);
    setActiveTab('write');
  };

  const handleImportProject = async (content: string, fileName: string) => {
    setIsImporting(true);
    const newId = generateId();
    try {
      const processed = await processImportedStory(content, 'uk');
      const newProject: StoryState = {
        id: newId,
        title: fileName,
        parts: processed.structuredParts,
        activeChapterId: processed.structuredParts[0]?.chapters[0]?.id || generateId(),
        characters: processed.entities?.characters || [],
        places: processed.entities?.places || [],
        plotPoints: processed.plotAnalysis || [],
        relationships: processed.relationships || [],
        language: 'uk',
        lastModified: Date.now(),
        worldType: 'fictional'
      };
      setProjects(prev => [newProject, ...prev]);
      setActiveProjectId(newId);
      setActiveTab('write');
    } catch (e) {
      console.error("Import failed", e);
      handleNewProject();
    } finally {
      setIsImporting(false);
    }
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (activeProjectId === id) { setActiveProjectId(null); setActiveTab('dashboard'); }
  };

  const handleDeepAnalyze = async () => {
    if (!story) return;
    const totalContent = story.parts.flatMap(p => p.chapters.map(c => c.content)).join('\n');
    if (totalContent.length < 50) return alert("Будь ласка, напишіть хоча б 50 слів перед аналізом.");
    setIsAnalyzing(true);
    try {
      const result = await analyzeStory({ ...story, content: totalContent } as any);
      updateActiveProject({
        characters: result.entities?.characters || story.characters,
        places: result.entities?.places || story.places,
        plotPoints: result.plotAnalysis || story.plotPoints,
        relationships: result.relationships || story.relationships
      });
    } catch (error) { console.error("Analysis failed:", error); }
    finally { setIsAnalyzing(false); }
  };

  const handleGenerateMap = async () => {
    if (!story || story.places.length === 0) return alert("Додайте локації через аналіз тексту, щоб згенерувати мапу.");
    setIsGeneratingMap(true);
    try {
      const mapUrl = await generateFictionalMap(story);
      updateActiveProject({ fictionalMapUrl: mapUrl });
    } catch (e) { console.error("Map generation failed", e); }
    finally { setIsGeneratingMap(false); }
  };

  const isUK = (story?.language || 'uk') === 'uk';

  return (
    <div className="flex h-screen bg-[#0a0a0c] text-slate-300 overflow-hidden font-sans select-none">
      {/* Universal Loader Overlay */}
      {(isImporting || isGeneratingMap) && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[200] flex items-center justify-center flex-col text-white animate-fade-in">
          <div className="w-16 h-16 border-2 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin mb-8"></div>
          <h2 className="text-2xl font-black tracking-tighter uppercase italic text-indigo-400">
            {isImporting ? 'Трансформація тексту...' : 'Малювання світу ШІ...'}
          </h2>
        </div>
      )}

      {/* Navigation Rail */}
      <nav className="w-20 bg-[#000] border-r border-white/5 flex flex-col items-center py-8 gap-10 shrink-0 z-50">
        <div className="text-white hover:scale-110 transition-transform cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 12l10 5 10-5"/><path d="M2 17l10 5 10-5"/></svg>
          </div>
        </div>
        
        {story && (
          <div className="flex flex-col gap-6 items-center">
            <button onClick={() => setActiveTab('write')} className={`p-4 rounded-2xl transition-all ${activeTab === 'write' ? 'bg-white/10 text-white shadow-inner' : 'hover:text-slate-200'}`} title="Писати"><svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
            <button onClick={() => setActiveTab('visualize')} className={`p-4 rounded-2xl transition-all ${activeTab === 'visualize' ? 'bg-white/10 text-white shadow-inner' : 'hover:text-slate-200'}`} title="Сюжет"><svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zM15 19v-14a2 2 0 00-2-2h-2a2 2 0 00-2 2v14a2 2 0 002 2h2a2 2 0 002-2z" /></svg></button>
            <button onClick={() => setActiveTab('characters')} className={`p-4 rounded-2xl transition-all ${activeTab === 'characters' ? 'bg-white/10 text-white shadow-inner' : 'hover:text-slate-200'}`} title="Світ"><svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2 2 2 0 012 2v.65M12 20a8 8 0 100-16 8 8 0 000 16z" /></svg></button>
          </div>
        )}

        <div className="mt-auto mb-4 flex flex-col items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${syncStatus === 'saved' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : syncStatus === 'syncing' ? 'bg-amber-500 animate-pulse' : syncStatus === 'error' ? 'bg-red-500 animate-bounce' : 'bg-slate-700'}`} title={`Cloud Sync: ${syncStatus}`}></div>
            <span className="text-[8px] font-black uppercase tracking-tighter text-slate-600">Neon</span>
        </div>
      </nav>

      <main className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'dashboard' ? (
          <Dashboard projects={projects} onSelectProject={(id) => { setActiveProjectId(id); setActiveTab('write'); }} onNewProject={handleNewProject} onImportProject={handleImportProject} onDeleteProject={handleDeleteProject} language={isUK ? 'uk' : 'en'} />
        ) : story && (
          <div className="flex-1 flex overflow-hidden">
            {activeTab === 'write' && <Navigator story={story} onSelectChapter={(id) => updateActiveProject({ activeChapterId: id })} onAddChapter={() => {}} onAddPart={() => {}} language={story.language} />}
            
            <section className="flex-1 relative flex flex-col h-full bg-[#0d0d10]">
              {activeTab === 'write' && activeChapter ? (
                <Editor title={activeChapter.title} onTitleChange={(t) => updateActiveChapter({ title: t })} content={activeChapter.content} onContentChange={(c) => updateActiveChapter({ content: c })} onFileUpload={() => {}} language={story.language} />
              ) : activeTab === 'visualize' ? (
                <div className="h-full overflow-y-auto p-12"><Visualizer story={story} /></div>
              ) : (
                <div className="h-full overflow-y-auto p-12">
                  <CharacterPlaceBoard 
                    story={story} 
                    onUpdateCharacter={(c) => updateActiveProject({ characters: story.characters.map(ch => ch.id === c.id ? c : ch) })} 
                    onUpdatePlace={(p) => updateActiveProject({ places: story.places.map(pl => pl.id === p.id ? p : pl) })} 
                    onToggleWorldType={(type) => updateActiveProject({ worldType: type })}
                    onGenerateMap={handleGenerateMap}
                  />
                </div>
              )}
            </section>

            <Sidebar story={story} onAnalyze={handleDeepAnalyze} isAnalyzing={isAnalyzing} onTranslate={() => {}} isTranslating={false} />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
