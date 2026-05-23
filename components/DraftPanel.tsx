import React, { useRef, useEffect, useState } from 'react';
import { getSentences, cleanArrows } from '../services/textUtils';
import { WritingMode, EssayDraft } from '../types';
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
  highlightedSentenceIndexes?: number | number[] | { yellow?: number[]; blue?: number[]; arrow?: number } | null; 
  highlightedRanges?: HighlightRange[] | null;
  writingMode: WritingMode;
  isRevisionMode?: boolean;
  onFontSizeChange?: (size: 'sm' | 'base' | 'lg' | 'xl') => void;
  onArchive?: (id: number, archived: boolean) => void;
  showFlowBlankIndex?: number | null;
  currentStepIndex?: number;
  sentenceLabels?: Record<string, number[]>;
  activeLabelingPart?: string | null;
  onSentenceClick?: (index: number) => void;
  stepIdToMnemonic?: Record<string, string>;
  showPartLabels?: boolean;
  currentParagraphType?: string | null;
  essayDraft?: EssayDraft;
  bodyParaRevisionType?: 'standard' | 'mixed' | null;
  bp3RevisionType?: 'counter' | 'reason' | null;
}

const getFontSizeValue = (size: string) => {
    switch(size) {
        case 'sm': return '1rem';
        case 'base': return '1.125rem';
        case 'lg': return '1.25rem';
        case 'xl': return '1.5rem';
        default: return '1.125rem';
    }
}

const getLineHeightValue = (size: string) => {
  switch(size) {
      case 'sm': return '1.5rem';
      case 'base': return '1.75rem';
      case 'lg': return '2rem';
      case 'xl': return '2.25rem';
      default: return '1.75rem';
  }
}

const getFontFamilyValue = (font: string) => font === 'serif' ? 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif' : 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif';

const DraftPanel: React.FC<DraftPanelProps> = ({ 
  draftText, 
  onDraftChange, 
  onViewDrafts,
  onViewOutlines,
  onSaveOnly,
  onSaveAndMenu,
  onArchive,
  essayDraft,
  highlightedSentenceIndexes,
  highlightedRanges,
  writingMode,
  isRevisionMode,
  onFontSizeChange,
  currentStepIndex,
  sentenceLabels,
  activeLabelingPart,
  onSentenceClick,
  stepIdToMnemonic,
  showPartLabels,
  currentParagraphType,
  bodyParaRevisionType,
  bp3RevisionType
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const focusParaRef = useRef<HTMLDivElement>(null);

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
          // Use clientWidth/Height to match the content area exactly (excluding scrollbars)
          const width = textareaRef.current.clientWidth;
          const height = textareaRef.current.clientHeight;
          
          backdropRef.current.style.width = `${width}px`;
          backdropRef.current.style.height = `${height}px`;
          
          // Sync scroll positions
          backdropRef.current.scrollTop = textareaRef.current.scrollTop;
          backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
      }
  };

  // Sync backdrop whenever relevant state changes
  useEffect(() => {
      updateBackdropSize();
  }, [draftText, fontSize, fontFamily, highlightedRanges, highlightedSentenceIndexes]);

  useEffect(() => {
      if (!textareaRef.current) return;
      const observer = new ResizeObserver(() => {
          updateBackdropSize();
      });
      observer.observe(textareaRef.current);
      
      // Also listen to window resize as a fallback
      window.addEventListener('resize', updateBackdropSize);
      
      return () => {
          observer.disconnect();
          window.removeEventListener('resize', updateBackdropSize);
      };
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
      if (isRevisionMode) {
          const paragraphs = draftText.split('\n\n');
          const focusPara = paragraphs.find(p => p.includes('➜'));
          if (focusPara) {
              textToRead = cleanArrows(focusPara);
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
              // Slow down the voice for revision mode as requested
              const rate = isRevisionMode ? 0.85 : 1.0;
              speakBrowserOnly(textToRead, () => setSpeechStatus('idle'), rate);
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

  const lastFocusedParaRef = useRef<string | null>(null);
  const lastFocusedParaIdxRef = useRef<number | null>(null);

  useEffect(() => {
    if (textareaRef.current) {
      // Find the focused paragraph content (the one with the arrow)
      const paragraphs = draftText.split('\n\n');
      const focusIdx = paragraphs.findIndex(p => p.includes('➜'));
      
      // Only scroll if the focused paragraph index has changed OR if it's the first render with a focus
      if (focusIdx !== -1 && focusIdx !== lastFocusedParaIdxRef.current) {
        // Use a small timeout to ensure the DOM has updated and offsetTop is accurate
        const timeoutId = setTimeout(() => {
          if (!focusParaRef.current || !textareaRef.current) return;
          
          const offsetTop = focusParaRef.current.offsetTop;
          
          textareaRef.current.scrollTo({
            top: Math.max(0, offsetTop - 100),
            behavior: 'smooth'
          });
          lastFocusedParaIdxRef.current = focusIdx;
          lastFocusedParaRef.current = paragraphs[focusIdx];
        }, 100);
        return () => clearTimeout(timeoutId);
      }
    }
  }, [draftText]);

  const renderedContent = React.useMemo(() => {
    if (highlightedRanges && highlightedRanges.length > 0 && !isRevisionMode) {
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
                let className = "bg-yellow-200 rounded";
                if (range.type === 'red-highlight') className = "bg-red-200 rounded";
                if (range.type === 'blue-highlight') className = "bg-blue-200 rounded";
                if (range.type === 'yellow-highlight') className = "bg-yellow-200 rounded";
                elements.push(
                    <span 
                        key={`highlight-${i}`} 
                        className={className}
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
    
    if ((highlightedSentenceIndexes === undefined || highlightedSentenceIndexes === null) && !isRevisionMode && !draftText.includes('➜')) {
      return <span>{draftText}</span>;
    }

    const paragraphs = draftText.split('\n\n');
    let totalCharCounter = 0;
    let sentenceCounter = 0;

    let yellowIndices: number[] = [];
    let blueIndices: number[] = [];
    let arrowIndex: number | null = null;
    if (highlightedSentenceIndexes) {
        if (Array.isArray(highlightedSentenceIndexes)) yellowIndices = highlightedSentenceIndexes;
        else if (typeof highlightedSentenceIndexes === 'number') yellowIndices = [highlightedSentenceIndexes];
        else {
            yellowIndices = highlightedSentenceIndexes.yellow || [];
            blueIndices = highlightedSentenceIndexes.blue || [];
            arrowIndex = (highlightedSentenceIndexes as any).arrow !== undefined ? (highlightedSentenceIndexes as any).arrow : null;
        }
    }

      const lineHeight = getLineHeightValue(fontSize);

    return (
      <>
        {paragraphs.map((para, pIdx) => {
          const isFocus = para.includes('➜');
          const sentences = getSentences(para);
          
          const paraStart = totalCharCounter;
          totalCharCounter += para.length + (pIdx < paragraphs.length - 1 ? 2 : 0); 

          const hasContent = para.replace('➜', '').trim().length > 0;
          const showFocusOutline = isFocus && isRevisionMode && hasContent && !!activeLabelingPart;
          
          let currentSentStart = paraStart;

          const renderedPara = (
            <div 
              key={pIdx}
              ref={isFocus ? focusParaRef : null}
              className={`transition-all duration-300 w-full p-0 rounded-xl ${showFocusOutline ? 'bg-indigo-100/40 shadow-[0_0_0_2px_rgba(30,27,75,1)]' : ''}`}
              style={{ 
                  display: 'block', 
                  position: 'relative',
                  marginBottom: pIdx < paragraphs.length - 1 ? lineHeight : 0
              }}
            >
                {sentences.map((sent, sIdx) => {
                  const globalIdx = sentenceCounter++;
                  const sentStart = currentSentStart;
                  currentSentStart += sent.length;

                  const isYellow = yellowIndices.includes(globalIdx);
                  const isBlue = blueIndices.includes(globalIdx);
                  
                  // Labeling logic
                  let labelMnemonic = "";
                  let isLabeledForCurrent = false;
                  let isLabeledForAny = false;
                  let currentPartId = "";
                  if (sentenceLabels) {
                      isLabeledForAny = Object.values(sentenceLabels).some(indices => indices.includes(globalIdx));
                      isLabeledForCurrent = activeLabelingPart ? (sentenceLabels[activeLabelingPart]?.includes(globalIdx) || false) : false;
                      
                      if (isLabeledForAny) {
                          // Find which part it belongs to
                          for (const [partId, indices] of Object.entries(sentenceLabels)) {
                              if (indices.includes(globalIdx)) {
                                  currentPartId = partId;
                                  labelMnemonic = stepIdToMnemonic?.[partId] || "✓";
                                  break;
                              }
                          }

                          // If a part is spread over more than one sentence, just put the mnemonic label once at the beginning of it.
                          if (globalIdx > 0 && currentPartId) {
                              const isPrevInSamePart = sentenceLabels[currentPartId]?.includes(globalIdx - 1);
                              if (isPrevInSamePart) {
                                  labelMnemonic = "";
                              }
                          }
                      }
                  }

                  const arrowMatch = sent.match(/^(➜\s?)/);
                  const arrowPart = arrowMatch ? arrowMatch[1] : '';
                  const restOfSent = sent.slice(arrowPart.length);
                  let bgColor = "";
                  if (isYellow) bgColor = "bg-yellow-200";
                  else if (isBlue) bgColor = "bg-blue-200";
                  else if (isFocus) bgColor = "bg-indigo-100/20";
                  else if (arrowPart) bgColor = "";
                  
                  // Flow check special highlight for space after sentence
                  const showFlowYellowSpace = isYellow && isFocus;

                  // Handle character-level highlights within the sentence
                  let content: React.ReactNode = restOfSent;
                  if (highlightedRanges && highlightedRanges.length > 0) {
                      const offset = sentStart + arrowPart.length;
                      const relevantRanges = highlightedRanges.filter(r => r.start < offset + restOfSent.length && r.end > offset);
                      
                      if (relevantRanges.length > 0) {
                          const elements: React.ReactNode[] = [];
                          let lastIndex = 0;
                          const sortedRanges = [...relevantRanges].sort((a, b) => a.start - b.start);

                          sortedRanges.forEach((range, i) => {
                              const start = Math.max(0, range.start - offset);
                              const end = Math.min(restOfSent.length, range.end - offset);

                              if (start > lastIndex) {
                                  elements.push(<span key={`text-${i}`}>{restOfSent.slice(lastIndex, start)}</span>);
                              }
                              if (end > start) {
                                  let className = "bg-yellow-200 rounded";
                                  if (range.type === 'red-highlight') className = "bg-red-200 rounded";
                                  if (range.type === 'blue-highlight') className = "bg-blue-200 rounded";
                                  if (range.type === 'yellow-highlight') className = "bg-yellow-200 rounded";
                                  elements.push(
                                      <span key={`highlight-${i}`} className={className}>
                                          {restOfSent.slice(start, end)}
                                      </span>
                                  );
                              }
                              lastIndex = end;
                          });
                          if (lastIndex < restOfSent.length) {
                              elements.push(<span key="text-end">{restOfSent.slice(lastIndex)}</span>);
                          }
                          content = <>{elements}</>;
                      }
                  }

                  const isFirstInPart = !sentenceLabels?.[currentPartId]?.includes(globalIdx - 1);
                  const isLastInPart = !sentenceLabels?.[currentPartId]?.includes(globalIdx + 1);
                  const isEndingPart = currentPartId.includes('conclusion') || currentPartId.includes('zinger') || currentPartId.includes('restate') || currentPartId.includes('bang');
                  
                  // Topic sentence is orange only in counterargument paragraphs
                  const isCounterPara = currentParagraphType === 'body3' && bp3RevisionType === 'counter';
                  const isThesis = currentPartId === 'thesis';
                  const isTopicSentence = currentPartId === 'topic_sentence';
                  const isOrangePart = (isTopicSentence && isCounterPara) || currentPartId.includes('evidence_counter');
                  
                  const partColor = isOrangePart ? 'border-orange-500' : 'border-indigo-600';
                  const partBg = isOrangePart ? 'bg-orange-50' : 'bg-indigo-50';
                  const labelBg = isOrangePart ? 'bg-orange-600' : 'bg-indigo-700';

                  const showVisualArrow = arrowIndex === globalIdx;

                  return (
                    <React.Fragment key={sIdx}>
                      {(arrowPart || showVisualArrow) && (
                        <span className={`${activeLabelingPart || showVisualArrow ? 'text-indigo-600' : 'text-transparent'} select-none font-bold mr-1`}>
                          ➜
                        </span>
                      )}
                      <span 
                        className={`
                            ${bgColor} transition-all duration-200 relative
                            ${activeLabelingPart ? 'cursor-pointer hover:bg-indigo-100' : ''}
                            ${isLabeledForCurrent ? `${partBg} shadow-sm z-10 border-t-2 border-b-2 ${partColor}` : ''}
                            ${isLabeledForCurrent && isFirstInPart ? `border-l-2 rounded-l-sm ml-0.5 pl-0.5` : ''}
                            ${isLabeledForCurrent && isLastInPart ? `border-r-2 rounded-r-sm mr-0.5 pr-0.5` : ''}
                            ${isLabeledForAny && !isLabeledForCurrent ? 'opacity-60' : ''}
                            ${isThesis && isLabeledForCurrent ? 'text-sm' : ''}
                        `}
                        onClick={(e) => {
                            if (activeLabelingPart) {
                                e.preventDefault();
                                e.stopPropagation();
                                onSentenceClick?.(globalIdx);
                            }
                        }}
                      >
                        {showPartLabels && labelMnemonic && (
                            <span className={`absolute -top-6 left-0 ${labelBg} text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-md z-20 animate-fadeIn border border-white/20`}>
                                {labelMnemonic}
                            </span>
                        )}
                        {content}
                      </span>
                      {showFlowYellowSpace && <span className="bg-yellow-200">&nbsp;&nbsp;</span>}
                    </React.Fragment>
                  );
                })}
            </div>
          );
          return renderedPara;
        })}
      </>
    );
  }, [draftText, highlightedRanges, highlightedSentenceIndexes, isRevisionMode, sentenceLabels, activeLabelingPart, showPartLabels, stepIdToMnemonic, currentParagraphType, bodyParaRevisionType, bp3RevisionType, fontSize]);

  const commonStyles: React.CSSProperties = {
      fontFamily: getFontFamilyValue(fontFamily),
      fontSize: getFontSizeValue(fontSize),
      lineHeight: getLineHeightValue(fontSize),
      padding: '1.5rem 1.5rem 12rem 1.5rem', 
      letterSpacing: '0px', 
      wordWrap: 'break-word',
      overflowWrap: 'break-word',
      whiteSpace: 'pre-wrap',
      overflowY: 'scroll', 
      scrollbarGutter: 'stable', 
      border: 'none',
      margin: 0,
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
            {onArchive && (
                <button 
                  onClick={() => {
                    if (essayDraft) {
                      onArchive(essayDraft.id, true);
                    }
                  }} 
                  className="text-xs font-bold text-slate-400 hover:text-amber-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 hover:bg-amber-50 transition-colors group" 
                  title="Archive this draft"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 group-hover:scale-110 transition-transform"><path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" /></svg>
                </button>
            )}
            <button onClick={onSaveAndMenu} className="text-xs font-bold text-white bg-indigo-600 px-3 py-1.5 rounded border border-indigo-700 hover:bg-indigo-700 transition-colors shadow-sm">Save & Menu</button>
        </div>
      </div>

      <div className="flex-grow relative overflow-hidden bg-white">
        {writingMode === 'type' ? (
          <div className="absolute inset-0 flex flex-col">
            <div className="relative flex-grow max-w-3xl mx-auto w-full">
              <div 
                ref={backdropRef}
                className={`absolute top-0 left-0 hide-scrollbar ${activeLabelingPart ? 'z-30 pointer-events-auto text-slate-800' : 'z-10 pointer-events-none text-transparent'}`}
                style={{ 
                    ...commonStyles, 
                    position: 'absolute', 
                    overflowY: 'scroll', 
                    scrollbarGutter: 'stable'
                }}
              >
                {renderedContent}
              </div>
              <textarea
                ref={textareaRef}
                spellCheck="true"
                className={`absolute inset-0 w-full h-full bg-transparent resize-none outline-none border-none focus:ring-0 z-20 ${activeLabelingPart ? 'opacity-0' : 'opacity-100'}`}
                style={{ ...commonStyles, color: 'rgb(31, 41, 55)', caretColor: 'rgb(79, 70, 229)', position: 'absolute' }}
                value={draftText}
                onChange={(e) => { onDraftChange(e.target.value); }}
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