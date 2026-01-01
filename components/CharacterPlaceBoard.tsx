
import React, { useState } from 'react';
import { StoryState, Character, Place } from '../types';

interface CharacterPlaceBoardProps {
  story: StoryState;
  onUpdateCharacter: (char: Character) => void;
  onUpdatePlace: (place: Place) => void;
  onToggleWorldType: (type: 'fictional' | 'real') => void;
  onGenerateMap: () => void;
}

const CharacterPlaceBoard: React.FC<CharacterPlaceBoardProps> = ({ 
  story, onUpdateCharacter, onUpdatePlace, onToggleWorldType, onGenerateMap 
}) => {
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [view, setView] = useState<'characters' | 'places'>('characters');
  const [placeViewMode, setPlaceViewMode] = useState<'list' | 'map'>('list');
  const isUK = story.language === 'uk';

  const labels = {
    characters: isUK ? 'Персонажі' : 'Characters',
    places: isUK ? 'Світ' : 'World',
    worldSettings: isUK ? 'Налаштування всесвіту' : 'World Settings',
    fictional: isUK ? 'Вигаданий' : 'Fictional',
    real: isUK ? 'Реальний' : 'Real World',
    generateMap: isUK ? 'Згенерувати мапу ШІ' : 'Generate AI Map',
    list: isUK ? 'Список' : 'List',
    map: isUK ? 'Мапа' : 'Map',
    traits: isUK ? 'Риси характеру' : 'Traits',
    goals: isUK ? 'Цілі' : 'Goals',
    backstory: isUK ? 'Передісторія' : 'Backstory',
    appearance: isUK ? 'Зовнішність' : 'Appearance',
    conflict: isUK ? 'Внутрішній конфлікт' : 'Internal Conflict',
    close: isUK ? 'Закрити' : 'Close',
    save: isUK ? 'Зберегти' : 'Save',
    noneFound: isUK ? 'Поки не виявлено. Проведіть аналіз рукопису.' : 'None found yet. Run an analysis on your manuscript.'
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-fade-in">
      {/* Header Tabs */}
      <div className="flex gap-8 border-b border-white/5 pb-8">
        <button 
          onClick={() => setView('characters')}
          className={`text-3xl font-black transition-all ${view === 'characters' ? 'text-white' : 'text-slate-600 hover:text-slate-400'}`}
        >
          {labels.characters}
        </button>
        <button 
          onClick={() => setView('places')}
          className={`text-3xl font-black transition-all ${view === 'places' ? 'text-white' : 'text-slate-600 hover:text-slate-400'}`}
        >
          {labels.places}
        </button>
      </div>

      {view === 'characters' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {story.characters.length === 0 && (
            <div className="col-span-full py-24 text-center glass rounded-[3rem]">
              <p className="text-slate-500 font-bold">{labels.noneFound}</p>
            </div>
          )}
          {story.characters.map(char => (
            <div 
              key={char.id} 
              onClick={() => setSelectedChar(char)}
              className="glass p-8 rounded-[2.5rem] cursor-pointer hover:border-indigo-500/50 transition-all hover:-translate-y-2 group"
            >
              <div className="w-16 h-16 bg-indigo-600/10 rounded-2xl flex items-center justify-center text-indigo-400 font-black text-2xl mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                {char.name[0]}
              </div>
              <h3 className="text-2xl font-black text-white mb-2 leading-tight">{char.name}</h3>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-6">{char.role}</p>
              <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed italic">"{char.description}"</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {/* Map Controls */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 glass p-8 rounded-[2.5rem]">
            <div className="space-y-1">
              <h4 className="font-black text-white text-lg tracking-tight">{labels.worldSettings}</h4>
              <p className="text-xs text-slate-500 uppercase font-black tracking-widest">Визначте характер вашої оповіді</p>
            </div>
            <div className="flex gap-3 bg-black/40 p-1.5 rounded-2xl border border-white/5">
              <button 
                onClick={() => onToggleWorldType('fictional')}
                className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${story.worldType === 'fictional' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20' : 'text-slate-500 hover:text-white'}`}
              >
                {labels.fictional}
              </button>
              <button 
                onClick={() => onToggleWorldType('real')}
                className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${story.worldType === 'real' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20' : 'text-slate-500 hover:text-white'}`}
              >
                {labels.real}
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="bg-black/60 p-1 rounded-2xl border border-white/5 flex">
              <button onClick={() => setPlaceViewMode('list')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${placeViewMode === 'list' ? 'bg-white/5 text-white' : 'text-slate-500 hover:text-white'}`}>{labels.list}</button>
              <button onClick={() => setPlaceViewMode('map')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${placeViewMode === 'map' ? 'bg-white/5 text-white' : 'text-slate-500 hover:text-white'}`}>{labels.map}</button>
            </div>
          </div>

          {placeViewMode === 'list' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {story.places.length === 0 && (
                <div className="col-span-full py-24 text-center glass rounded-[3rem]">
                  <p className="text-slate-500 font-bold">{labels.noneFound}</p>
                </div>
              )}
              {story.places.map(place => (
                <div key={place.id} className="glass p-10 rounded-[2.5rem] flex flex-col justify-between h-full">
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <h3 className="text-2xl font-black text-white tracking-tight">{place.name}</h3>
                      <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full font-black uppercase tracking-widest">{place.atmosphere}</span>
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed mb-8">{place.description}</p>
                  </div>
                  {story.worldType === 'real' && (
                    <div className="flex items-center gap-2 text-indigo-400">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                      <span className="text-[10px] font-black uppercase tracking-widest">Pinned on Real World Map</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="relative aspect-video bg-zinc-900 rounded-[3rem] border border-white/5 overflow-hidden flex items-center justify-center group shadow-2xl">
              {story.worldType === 'fictional' ? (
                story.fictionalMapUrl ? (
                  <div className="relative w-full h-full animate-fade-in">
                    <img src={story.fictionalMapUrl} alt="World Map" className="w-full h-full object-cover opacity-60 mix-blend-screen" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20 pointer-events-none" />
                    {story.places.map((p, i) => (
                      <div 
                        key={p.id} 
                        className="absolute group/pin cursor-pointer" 
                        style={{ left: `${(i * 18 + 15) % 85}%`, top: `${(i * 14 + 25) % 75}%` }}
                      >
                        <div className="w-5 h-5 bg-indigo-500 rounded-full border-4 border-white shadow-2xl animate-pulse" />
                        <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-indigo-600 px-4 py-2 rounded-xl text-[11px] font-black text-white opacity-0 group-hover/pin:opacity-100 transition-all scale-75 group-hover/pin:scale-100 shadow-2xl">
                          {p.name}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center space-y-8">
                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-[0.2em]">Мапа ще не створена</p>
                    <button 
                      onClick={onGenerateMap} 
                      className="px-12 py-5 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-2xl shadow-indigo-500/20"
                    >
                      {labels.generateMap}
                    </button>
                  </div>
                )
              ) : (
                <div className="text-center p-12">
                  <div className="w-24 h-24 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-indigo-500/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <h5 className="text-2xl font-black text-white mb-3 tracking-tight">Режим Реального Світу</h5>
                  <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
                    ШІ Gemini автоматично прив'язує локації вашої книги до реальних географічних координат та створює динамічні мітки.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Character Modal (Dossier style) */}
      {selectedChar && (
        <div className="fixed inset-0 bg-black/98 backdrop-blur-3xl z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-6xl h-[92vh] flex flex-col bg-[#0a0a0c] border border-white/5 rounded-[4rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)]">
            <header className="p-12 border-b border-white/5 flex justify-between items-center shrink-0 bg-black/40">
              <div className="flex items-center gap-10">
                <div className="w-28 h-28 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-5xl font-black text-white shadow-2xl shadow-indigo-500/30">{selectedChar.name[0]}</div>
                <div className="space-y-2">
                  <h2 className="text-5xl font-black text-white tracking-tighter italic">{selectedChar.name}</h2>
                  <input 
                    value={selectedChar.role} 
                    onChange={(e) => onUpdateCharacter({ ...selectedChar, role: e.target.value })}
                    className="bg-transparent border-none text-indigo-500 font-black uppercase tracking-[0.4em] outline-none text-xs w-full"
                  />
                </div>
              </div>
              <button onClick={() => setSelectedChar(null)} className="p-5 text-slate-700 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </header>
            
            <div className="flex-1 overflow-y-auto p-16 space-y-16 scrollbar-hide bg-gradient-to-b from-transparent to-indigo-900/5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                <div className="space-y-12">
                  <section className="space-y-6">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">{labels.traits}</label>
                    <div className="flex flex-wrap gap-3">
                      {selectedChar.traits.map((t, i) => (
                        <span key={i} className="px-5 py-2.5 bg-white/5 text-slate-300 rounded-2xl text-[11px] font-black uppercase tracking-widest border border-white/5">{t}</span>
                      ))}
                    </div>
                  </section>
                  <section className="space-y-6">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">{labels.goals}</label>
                    <textarea 
                      value={selectedChar.goals || ''}
                      onChange={(e) => onUpdateCharacter({ ...selectedChar, goals: e.target.value })}
                      className="w-full bg-white/5 border border-white/5 rounded-[2rem] p-8 text-sm text-slate-300 leading-relaxed outline-none min-h-[160px] focus:border-indigo-500/30 transition-colors"
                      placeholder="Що рухає цим героєм?"
                    />
                  </section>
                  <section className="space-y-6">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">{labels.appearance}</label>
                    <textarea 
                      value={selectedChar.physicalAppearance || ''}
                      onChange={(e) => onUpdateCharacter({ ...selectedChar, physicalAppearance: e.target.value })}
                      className="w-full bg-white/5 border border-white/5 rounded-[2rem] p-8 text-sm text-slate-300 leading-relaxed outline-none min-h-[160px] focus:border-indigo-500/30 transition-colors"
                    />
                  </section>
                </div>
                <div className="space-y-12">
                   <section className="space-y-6">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">{labels.backstory}</label>
                    <textarea 
                      value={selectedChar.backstory || ''}
                      onChange={(e) => onUpdateCharacter({ ...selectedChar, backstory: e.target.value })}
                      className="w-full bg-white/5 border border-white/5 rounded-[2rem] p-8 text-sm text-slate-300 leading-relaxed outline-none min-h-[350px] focus:border-indigo-500/30 transition-colors"
                    />
                  </section>
                   <section className="space-y-6">
                    <label className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">{labels.conflict}</label>
                    <textarea 
                      value={selectedChar.internalConflict || ''}
                      onChange={(e) => onUpdateCharacter({ ...selectedChar, internalConflict: e.target.value })}
                      className="w-full bg-white/5 border border-white/5 rounded-[2rem] p-8 text-sm text-slate-300 leading-relaxed outline-none min-h-[160px] focus:border-indigo-500/30 transition-colors"
                    />
                  </section>
                </div>
              </div>
            </div>
            
            <footer className="p-12 border-t border-white/5 bg-black/40 flex justify-end shrink-0">
              <button onClick={() => setSelectedChar(null)} className="px-16 py-5 bg-indigo-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-500/30 active:scale-95">{labels.close}</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};

export default CharacterPlaceBoard;
