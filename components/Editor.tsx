
import React, { useRef } from 'react';
import mammoth from 'mammoth';

interface EditorProps {
  content: string;
  onContentChange: (val: string) => void;
  title: string;
  onTitleChange: (val: string) => void;
  onFileUpload: (content: string, fileName: string) => void;
  language: 'en' | 'uk';
}

const Editor: React.FC<EditorProps> = ({ content, onContentChange, title, onTitleChange, onFileUpload, language }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileNameNoExt = file.name.replace(/\.[^/.]+$/, "");

    if (file.name.endsWith('.docx')) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        if (result.value) {
          onFileUpload(result.value, fileNameNoExt);
        }
      } catch (err) {
        console.error("Error parsing .docx file:", err);
        alert(language === 'uk' ? "Помилка при читанні .docx файлу" : "Error reading .docx file");
      }
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result;
        if (typeof text === 'string') {
          onFileUpload(text, fileNameNoExt);
        }
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const labels = {
    placeholderTitle: language === 'uk' ? 'Назва розділу' : 'Chapter Title',
    placeholderBody: language === 'uk' ? 'Почніть писати тут...' : 'Begin writing here...',
    words: language === 'uk' ? 'Слів' : 'Words',
    autosave: language === 'uk' ? 'Збережено' : 'Saved',
    import: language === 'uk' ? 'Імпорт' : 'Import'
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden h-full">
      {/* Header Toolbar */}
      <div className="px-8 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex-1 max-w-3xl mx-auto flex items-center justify-between gap-4">
           <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder={labels.placeholderTitle}
            className="flex-1 text-xl font-bold text-slate-800 outline-none placeholder-slate-200 border-none bg-transparent"
          />
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{labels.autosave}</span>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-400 hover:text-indigo-600 transition-colors rounded-full hover:bg-slate-50"
              title={labels.import}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708l3-3z"/>
              </svg>
              <input type="file" accept=".txt,.md,.docx" onChange={handleFileChange} ref={fileInputRef} className="hidden" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Editing Area - Optimized for focus & readability */}
      <div className="flex-1 overflow-y-auto pt-16 pb-32 px-4 scroll-smooth bg-[#fdfdfd]">
        <div className="max-w-3xl mx-auto w-full h-full">
          <textarea
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder={labels.placeholderBody}
            className="w-full h-full text-xl leading-relaxed outline-none resize-none serif text-slate-700 placeholder-slate-200 bg-transparent min-h-[50vh]"
            style={{ lineHeight: '1.75' }}
          />
        </div>
      </div>

      {/* Footer info */}
      <div className="shrink-0 px-8 py-3 bg-white border-t border-slate-100">
        <div className="max-w-3xl mx-auto flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <span>{labels.words}: {content.split(/\s+/).filter(Boolean).length}</span>
          <span>{language.toUpperCase()} UTF-8</span>
        </div>
      </div>
    </div>
  );
};

export default Editor;
