
import React, { useRef, useEffect, useState, useMemo } from 'react';
import { getSentences } from '../services/textUtils';
import { WritingMode } from '../types';

interface HighlightRange {
    start: number;
    end: number;
    type?: string;
    suggestion?: string;
}

interface DraftPanelProps {
  draftText: string;
  onDraftChange: (text: string) => void;
  onStartOver: () => void;
  onViewDrafts: () => void;
  onViewOutlines: () => void;
  onReportIssue: () => void;
  onSaveAndMenu: () => void; 
  highlightedSentenceIndexes?: number | number[] | null; 
  highlightedRanges?: HighlightRange[] | null;
  writingMode: WritingMode;
  isRevisionMode?: boolean;
  onFontSizeChange?: (size: 'sm' | 'base' | 'lg' | 'xl') => void;
  showFlowBlankIndex?: number | null;
}

const DraftPanel: React.FC<DraftPanelProps> = ({ 
  draftText, 
  onDraftChange, 
  onStartOver, 
  onViewDrafts,
  onViewOutlines,
  onSaveAndMenu,
  highlightedSentenceIndexes,
  highlightedRanges,
  writingMode,
  onFontSizeChange,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [fontFamily, setFontFamily] = useState<'sans' | 'serif'>('sans');
  const [activeSuggestion, setActiveSuggestion] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const savedSize = localStorage.getItem('editorFontSize');
    const savedFont = localStorage.getItem('editorFontFamily');
    if (savedSize) {
        setFontSize(savedSize as any);
        onFontSizeChange?.(savedSize as any);
    }
    if (savedFont) setFontFamily(savedFont as any);
  }, [onFontSizeChange]);

  const updateBackdropSize = () => {
      if (textareaRef.current && backdropRef.current) {
          backdropRef.current.style.width = `${textareaRef.current.clientWidth}px`;
          backdropRef.current.style.height = `${textareaRef.current.clientHeight}px`;
          backdropRef.current.scrollTop = textareaRef.current.scrollTop;
          backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
      }
  };

  useEffect(() => {
      if (!containerRef.current || !textareaRef.current || !backdropRef.current) return;
      const observer = new ResizeObserver(updateBackdropSize);
      observer.observe(textareaRef.current);
      return () => observer.disconnect();
  }, []);

  const handleScroll = () => updateBackdropSize();

  const handleFontSizeChange = (size: 'sm' | 'base' | 'lg' | 'xl') => {
      setFontSize(size);
      localStorage.setItem('editorFontSize', size);
      onFontSizeChange?.(size);
  };

  const handleFontFamilyChange = (font: 'sans' | 'serif') => {
      setFontFamily(font);
      localStorage.setItem('editorFontFamily', font);
  };

  const getRenderedContent = () => {
    if (highlightedRanges && highlightedRanges.length > 0) {
        const sortedRanges = [...highlightedRanges].sort((a, b) => a.start - b.start);
        const elements: React.ReactNode[] = [];
        let lastIndex = 0;
        
        sortedRanges.forEach((range, i) => {
            const start = Math.min(range.start, draftText.length);
            const end = Math.min(range.end, draftText.length);
            if (start > lastIndex) {
                elements.push(<span key={`text-${i}`}>{draftText.slice(lastIndex, start)}</span>);
            }
            if (end > start) {
                let className = "bg-yellow-200 font-semibold rounded";
                if (range.type === 'red-highlight') className = "bg-red-200 rounded font-bold shadow-sm";
                if (range.type === 'blue-highlight') className = "bg-blue-200 rounded font-bold shadow-sm";
                if (range.type === 'yellow-highlight') className = "bg-yellow-200 rounded font-bold shadow-sm";
                
                elements.push(
                    <span 
                        key={`highlight-${i}`} 
                        className={`${className} cursor-help transition-all relative group`}
                        onMouseEnter={(e) => {
                            if (range.suggestion) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setActiveSuggestion({
                                    text: range.suggestion,
                                    x: rect.left,
                                    y: rect.top - 10
                                });
                            }
                        }}
                        onMouseLeave={() => setActiveSuggestion(null)}
                    >
                        {draftText.slice(start, end)}
                    </span>
                );
            }
            lastIndex = end;
        });
        if (lastIndex < draftText.length) {
            elements.push(<span key="text-end">{draftText.slice(lastIndex)}</span>);
        }
        return <>{elements}</>;
    }
    
    if (highlightedSentenceIndexes === undefined || highlightedSentenceIndexes === null) {
      return <span>{draftText}</span>;
    }

    const sentences = getSentences(draftText);
    const indices = Array.isArray(highlightedSentenceIndexes) ? highlightedSentenceIndexes : [highlightedSentenceIndexes];
    
    if (sentences.length === 0) {
        const isSelected = indices.includes(0);
        return <span className={isSelected ? "bg-yellow-200 inline-block min-w-[10px] h-[1.2em] opacity-50" : ""}>&nbsp;</span>;
    }
    
    return (
      <>
        {sentences.map((sent, i) => {
          const isHighlighted = indices.includes(i);
          const arrowMatch = sent.match(/^(➜\s?)/);
          const arrowPart = arrowMatch ? arrowMatch[1] : '';
          const restOfSent = sent.slice(arrowPart.length);
          return (
            <React.Fragment key={i}>
              {arrowPart && <span className="font-black text-indigo-600 animate-pulse select-none inline-block">{arrowPart}</span>}
              <span className={isHighlighted ? "bg-yellow-200" : ""}>{restOfSent}</span>
            </React.Fragment>
          );
        })}
      </>
    );
  };

  const getFontSizeValue = (size: string) => {
      switch(size) {
          case 'sm': return '1.125rem'; 
          case 'base': return '1.25rem'; 
          case 'lg': return '1.5rem'; 
          case 'xl': return '1.875rem'; 
          default: return '1.25rem';
      }
  }

  const getLineHeightValue = (size: string) => {
    switch(size) {
        case 'sm': return '1.75rem';
        case 'base': return '2rem';
        case 'lg': return '2.25rem';
        case 'xl': return '2.5rem';
        default: return '2rem';
    }
  }

  const getFontFamilyValue = (font: string) => font === 'serif' ? 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif' : 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif';

  const commonStyles: React.CSSProperties = {
      fontFamily: getFontFamilyValue(fontFamily),
      fontSize: getFontSizeValue(fontSize),
      lineHeight: getLineHeightValue(fontSize),
      padding: '1.5rem', 
      letterSpacing: 'normal',
      wordWrap: 'break-word',
      whiteSpace: 'pre-wrap',
      overflowY: 'scroll', 
      scrollbarGutter: 'stable', 
  };

  return (
    <div ref={containerRef} className="bg-white rounded-lg shadow-lg flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 p-3 border-b border-slate-200 flex flex-wrap gap-2 justify-between items-center bg-white z-20">
        <h2 className="text-lg font-bold text-slate-800 mr-2 hidden sm:block">{writingMode === 'handwrite' ? "Your Notebook" : "Your Draft"}</h2>
        {writingMode === 'type' && (
            <div className="flex items-center gap-3 mr-auto">
                <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                    <button onClick={() => handleFontFamilyChange('sans')} className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${fontFamily === 'sans' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>Aa</button>
                    <button onClick={() => handleFontFamilyChange('serif')} className={`px-2 py-1 text-xs font-bold font-serif rounded-md transition-colors ${fontFamily === 'serif' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>Aa</button>
                </div>
                <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                    <button onClick={() => handleFontSizeChange('sm')} className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${fontSize === 'sm' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>S</button>
                    <button onClick={() => handleFontSizeChange('base')} className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${fontSize === 'base' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>M</button>
                    <button onClick={() => handleFontSizeChange('lg')} className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${fontSize === 'lg' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>L</button>
                    <button onClick={() => handleFontSizeChange('xl')} className={`px-2 py-1 text-xs font-bold rounded-md transition-colors ${fontSize === 'xl' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>XL</button>
                </div>
            </div>
        )}
        <div className="flex gap-2">
            <button onClick={onViewDrafts} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Drafts</button>
            <button onClick={onViewOutlines} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Outlines</button>
            <button onClick={onStartOver} className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1.5 rounded border border-red-100 transition-colors">Start Over</button>
            <button onClick={onSaveAndMenu} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded border border-indigo-200 hover:bg-indigo-100 transition-colors">Save & Menu</button>
        </div>
      </div>

      <div className="flex-grow relative overflow-hidden bg-white">
        {writingMode === 'type' ? (
          <div className="absolute inset-0 flex flex-col">
            <div className="relative flex-grow">
              <div 
                ref={backdropRef}
                className="absolute inset-0 pointer-events-none text-transparent"
                style={{ ...commonStyles, position: 'absolute', zIndex: 1 }}
              >
                {getRenderedContent()}
              </div>
              <textarea
                ref={textareaRef}
                spellCheck="true"
                className="absolute inset-0 w-full h-full bg-transparent resize-none outline-none border-none focus:ring-0"
                style={{ ...commonStyles, color: 'rgb(31, 41, 55)', caretColor: 'rgb(79, 70, 229)', position: 'absolute', zIndex: 2 }}
                value={draftText}
                onChange={(e) => { onDraftChange(e.target.value); updateBackdropSize(); }}
                onScroll={handleScroll}
                placeholder="Start typing your paragraph here..."
              />
            </div>
            {activeSuggestion && (
                <div 
                    className="fixed z-[300] bg-slate-800 text-white text-xs p-3 rounded-lg shadow-2xl max-w-[200px] animate-fadeIn border border-slate-700 pointer-events-none"
                    style={{ left: activeSuggestion.x, top: activeSuggestion.y, transform: 'translateY(-100%)' }}
                >
                    {activeSuggestion.text}
                    <div className="absolute top-full left-4 border-8 border-transparent border-t-slate-800" />
                </div>
            )}
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center overflow-y-auto">
            <div className="bg-indigo-50 p-8 rounded-full mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-indigo-600"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Writing in your notebook?</h3>
            <p className="text-slate-600 text-lg max-w-sm">Use this screen to see guidance and sentence starters while you write on paper.</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default DraftPanel;
