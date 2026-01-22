import React, { useRef, useEffect, useState } from 'react';
import { getSentences, cleanArrows } from '../services/textUtils';
import { WritingMode } from '../types';
import { SpeakerWaveIcon } from './icons';
import { speakBrowserOnly, stopSpeech, pauseBrowserSpeech, resumeBrowserSpeech, subscribe } from '../services/speechService';

interface HighlightRange {
    start: number;
    end: number;
    type?: string;
    suggestion?: string;
}

interface DraftPanelProps {
  draftText: string;
  onDraftChange: (text: string) => void;
  onViewDrafts: () => void;
  onViewOutlines: () => void;
  onReportIssue: () => void;
  onSaveOnly: () => void;
  onSaveAndMenu: () => void; 
  highlightedSentenceIndexes?: number | number[] | { yellow?: number[]; blue?: number[] } | null; 
  highlightedRanges?: HighlightRange[] | null;
  writingMode: WritingMode;
  isRevisionMode?: boolean;
  onFontSizeChange?: (size: 'sm' | 'base' | 'lg' | 'xl') => void;
  showFlowBlankIndex?: number | null;
}

const DraftPanel: React.FC<DraftPanelProps> = ({ 
  draftText, 
  onDraftChange, 
  onViewDrafts,
  onViewOutlines,
  onSaveOnly,
  onSaveAndMenu,
  highlightedSentenceIndexes,
  highlightedRanges,
  writingMode,
  isRevisionMode,
  onFontSizeChange,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [fontFamily, setFontFamily] = useState<'sans' | 'serif'>('sans');
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [playingText, setPlayingText] = useState<string | null>(null);

  // Browser Speech States
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');

  useEffect(() => {
    const unsub = subscribe((playing, text) => setPlayingText(playing ? text : null));
    return unsub;
  }, []);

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

  const handleScroll = () => {
    if (textareaRef.current && backdropRef.current) {
        backdropRef.current.scrollTop = textareaRef.current.scrollTop;
        backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleFontSizeChange = (size: 'sm' | 'base' | 'lg' | 'xl') => {
      setFontSize(size);
      localStorage.setItem('editorFontSize', size);
      onFontSizeChange?.(size);
  };

  const handleFontFamilyChange = (font: 'sans' | 'serif') => {
      setFontFamily(font);
      localStorage.setItem('editorFontFamily', font);
  };

  const handleSaveOnlyClick = () => {
      onSaveOnly();
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 2000);
  };

  const handlePlayAudio = () => {
      if (speechStatus === 'paused') {
          resumeBrowserSpeech();
          setSpeechStatus('speaking');
          return;
      }
      
      let textToRead = "";
      const textarea = textareaRef.current;
      if (textarea) {
          const selectionStart = textarea.selectionStart;
          const selectionEnd = textarea.selectionEnd;
          if (selectionStart !== selectionEnd) {
              textToRead = textarea.value.substring(selectionStart, selectionEnd);
          }
      }
      if (!textToRead) {
          if (isRevisionMode && highlightedSentenceIndexes !== null && highlightedSentenceIndexes !== undefined) {
              const sentences = getSentences(draftText);
              let indices: number[] = [];
              if (Array.isArray(highlightedSentenceIndexes)) indices = highlightedSentenceIndexes;
              else if (typeof highlightedSentenceIndexes === 'number') indices = [highlightedSentenceIndexes];
              else indices = [...(highlightedSentenceIndexes.yellow || []), ...(highlightedSentenceIndexes.blue || [])];
              textToRead = indices.map(idx => sentences[idx]).filter(s => !!s).join(" ");
          }
      }
      if (!textToRead) textToRead = cleanArrows(draftText);
      
      if (textToRead.trim()) {
          // Check if already playing this text
          if (playingText === textToRead && speechStatus === 'speaking') {
              stopSpeech();
              setSpeechStatus('idle');
          } else {
              setSpeechStatus('speaking');
              speakBrowserOnly(textToRead, () => setSpeechStatus('idle'));
          }
      }
  };

  const handlePauseAudio = () => {
      pauseBrowserSpeech();
      setSpeechStatus('paused');
  };

  const handleStopAudio = () => {
      stopSpeech();
      setSpeechStatus('idle');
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
                        className={`${className} transition-all`}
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
    let yellowIndices: number[] = [];
    let blueIndices: number[] = [];
    if (Array.isArray(highlightedSentenceIndexes)) yellowIndices = highlightedSentenceIndexes;
    else if (typeof highlightedSentenceIndexes === 'number') yellowIndices = [highlightedSentenceIndexes];
    else {
        yellowIndices = highlightedSentenceIndexes.yellow || [];
        blueIndices = highlightedSentenceIndexes.blue || [];
    }
    if (sentences.length === 0) {
        const isSelected = yellowIndices.includes(0) || blueIndices.includes(0);
        return <span className={isSelected ? "bg-yellow-200 inline-block min-w-[10px] h-[1.2em] opacity-50" : ""}>&nbsp;</span>;
    }
    return (
      <>
        {sentences.map((sent, i) => {
          const isYellow = yellowIndices.includes(i);
          const isBlue = blueIndices.includes(i);
          const arrowMatch = sent.match(/^(➜\s?)/);
          const arrowPart = arrowMatch ? arrowMatch[1] : '';
          const restOfSent = sent.slice(arrowPart.length);
          let bgColor = "";
          if (isYellow) bgColor = "bg-yellow-200";
          else if (isBlue) bgColor = "bg-blue-100";
          return (
            <React.Fragment key={i}>
              {arrowPart && <span className="font-black text-indigo-600 animate-pulse select-none inline-block">{arrowPart}</span>}
              <span className={bgColor}>{restOfSent}</span>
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
      letterSpacing: '0px', 
      wordWrap: 'break-word',
      overflowWrap: 'break-word',
      whiteSpace: 'pre-wrap',
      overflowY: 'scroll', 
      scrollbarGutter: 'stable', 
      border: 'none',
      boxSizing: 'border-box',
      textAlign: 'left',
      textRendering: 'optimizeLegibility',
      fontVariantLigatures: 'none',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale'
  };

  return (
    <div ref={containerRef} className="bg-white rounded-lg shadow-lg flex flex-col h-full overflow-hidden">
      <div className="flex-shrink-0 p-3 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center bg-white z-20">
        <div className="flex items-center gap-3 w-full sm:w-auto">
            <h2 className="text-lg font-bold text-slate-800 mr-2 hidden lg:block">{writingMode === 'handwrite' ? "Your Notebook" : "Your Draft"}</h2>
            {writingMode === 'type' && (
                <div className="flex items-center gap-3">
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
        </div>

        <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-100 p-1 rounded-xl shadow-sm">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest px-2 hidden md:block">Listen to writing</span>
            {speechStatus === 'speaking' ? (
                <button 
                    onClick={handlePauseAudio}
                    className="flex items-center gap-1 px-3 py-1.5 bg-white border border-indigo-200 text-indigo-600 rounded-lg font-bold text-xs hover:bg-indigo-50 transition-all"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-3.5 h-3.5"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                    Pause
                </button>
            ) : (
                <button 
                    onClick={handlePlayAudio}
                    className={`flex items-center gap-1 px-3 py-1.5 ${speechStatus === 'paused' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-indigo-600 border-indigo-200'} rounded-lg font-bold text-xs hover:brightness-110 transition-all shadow-sm`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-3.5 h-3.5"><path d="M8 5v14l11-7z"/></svg>
                    {speechStatus === 'paused' ? 'Resume' : 'Listen'}
                </button>
            )}
            <button 
                onClick={handleStopAudio}
                disabled={speechStatus === 'idle'}
                className="p-1.5 text-indigo-300 hover:text-red-500 disabled:opacity-30 disabled:hover:text-indigo-300 transition-colors"
                title="Stop and start over"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>
            </button>
        </div>

        <div className="flex gap-2 relative">
            <button onClick={onViewDrafts} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Drafts</button>
            <button onClick={handleSaveOnlyClick} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded border border-indigo-200 hover:bg-indigo-100 transition-colors flex items-center gap-1">
                Save
                {showSavedToast && <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-2 py-1 rounded text-[10px] animate-bounce">Saved!</span>}
            </button>
            <button onClick={onSaveAndMenu} className="text-xs font-bold text-white bg-indigo-600 px-3 py-1.5 rounded border border-indigo-700 hover:bg-indigo-700 transition-colors shadow-sm">Save & Menu</button>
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
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center overflow-y-auto">
            <div className="bg-indigo-50 p-8 rounded-full mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-indigo-600"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" /></svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Writing in your notebook?</h3>
            <p className="text-slate-600 text-lg max-sm:max-w-xs">Use this screen to see guidance and sentence starters while you write on paper.</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default DraftPanel;