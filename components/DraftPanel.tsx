import React, { useRef, useEffect, useState } from 'react';
import { getSentences, cleanArrows } from '../services/textUtils';
import { WritingMode, EssayDraft, NextNudge } from '../types';
import { SpeakerWaveIcon } from './icons';
import { speakBrowserOnly, stopSpeech, pauseBrowserSpeech, resumeBrowserSpeech, subscribe } from '../services/speechService';
import RichDraftEditor, { RichDraftEditorHandle } from './RichDraftEditor';
import { analyzeMarked, hasMarks, stripMarks, F_BOLD, F_ITALIC, F_UNDERLINE, F_QUOTE, F_INLINE, F_HIDDEN, BLOCK_QUOTE_INDENT } from '../services/richText';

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
  onRecoverWork?: () => void;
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
  nextNudge?: NextNudge | null;
  onNextPart?: () => void;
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
  onRecoverWork,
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
  bp3RevisionType,
  nextNudge,
  onNextPart
}) => {
  const textareaRef = useRef<HTMLDivElement | null>(null); // the draft box (it scrolls)
  const editorRef = useRef<RichDraftEditorHandle>(null);
  const [activeFormats, setActiveFormats] = useState(0);
  // The box is locked until the student picks "Give me ideas" or "I'll write it myself".
  const draftLocked = nextNudge?.level === 'locked' && !activeLabelingPart;
  const [lockFlash, setLockFlash] = useState(false);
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
      textToRead = editorRef.current?.getSelectedText() ?? "";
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
    // This layer sits exactly under the draft box, so it has to lay text out the
    // same way: the same bold / italic / underline, and block quotes indented.
    const hasFmt = hasMarks(draftText);
    const fmt = analyzeMarked(draftText);

    // draftText[a, b) with its styles applied (markers are not drawn).
    const styled = (a: number, b: number, key: string): React.ReactNode => {
        if (!hasFmt) return draftText.slice(a, b);
        const out: React.ReactNode[] = [];
        let i = a;
        while (i < b) {
            if (fmt[i] & F_HIDDEN) { i++; continue; }
            const f = fmt[i] & F_INLINE;
            let text = draftText[i];
            let j = i + 1;
            while (j < b && ((fmt[j] & F_HIDDEN) || (fmt[j] & F_INLINE) === f)) {
                if (!(fmt[j] & F_HIDDEN)) text += draftText[j];
                j++;
            }
            out.push(f
                ? <span key={`${key}-s${i}`} style={{ fontWeight: f & F_BOLD ? 700 : undefined, fontStyle: f & F_ITALIC ? 'italic' : undefined, textDecoration: f & F_UNDERLINE ? 'underline' : undefined }}>{text}</span>
                : <React.Fragment key={`${key}-s${i}`}>{text}</React.Fragment>);
            i = j;
        }
        return out;
    };

    // Block quotes: each is a run of whole lines.
    const quoteRanges: { start: number; end: number }[] = [];
    if (hasFmt) {
        for (let i = 0; i < fmt.length; i++) {
            if (fmt[i] & F_QUOTE) {
                const last = quoteRanges[quoteRanges.length - 1];
                if (last && last.end === i) last.end = i + 1;
                else quoteRanges.push({ start: i, end: i + 1 });
            }
        }
    }
    // Cuts [a, b) wherever a block quote starts or ends. q is the quote's number, or -1.
    const pieces = (a: number, b: number): { a: number; b: number; q: number }[] => {
        if (quoteRanges.length === 0 || a >= b) return [{ a, b, q: -1 }];
        const out: { a: number; b: number; q: number }[] = [];
        let pos = a;
        quoteRanges.forEach((r, q) => {
            if (r.end <= pos || r.start >= b) return;
            if (r.start > pos) out.push({ a: pos, b: r.start, q: -1 });
            out.push({ a: Math.max(pos, r.start), b: Math.min(b, r.end), q });
            pos = Math.min(b, r.end);
        });
        if (pos < b) out.push({ a: pos, b, q: -1 });
        return out;
    };
    type Item = { q: number; node: React.ReactNode };
    // Puts neighbouring pieces of the same block quote inside one indented block.
    const grouped = (items: Item[], key: string): React.ReactNode[] => {
        const out: React.ReactNode[] = [];
        let i = 0;
        while (i < items.length) {
            const q = items[i].q;
            if (q < 0) { out.push(items[i].node); i++; continue; }
            const group: React.ReactNode[] = [];
            while (i < items.length && items[i].q === q) group.push(items[i++].node);
            out.push(<span key={`${key}-bq${q}-${i}`} style={{ display: 'block', marginLeft: BLOCK_QUOTE_INDENT }}>{group}</span>);
        }
        return out;
    };
    const flatItems = (items: Item[], a: number, b: number, key: string, className?: string) => {
        pieces(a, b).forEach((p, n) => {
            items.push({ q: p.q, node: <span key={`${key}-${n}`} className={className}>{styled(p.a, p.b, `${key}-${n}`)}</span> });
        });
    };

    if (highlightedRanges && highlightedRanges.length > 0 && !isRevisionMode) {
        const sortedRanges = [...highlightedRanges].sort((a, b) => a.start - b.start);
        const items: Item[] = [];
        let lastIndex = 0;
        sortedRanges.forEach((range, i) => {
            const start = Math.min(range.start, draftText.length);
            const end = Math.min(range.end, draftText.length);
            if (start > lastIndex) {
                flatItems(items, lastIndex, start, `text-${i}`);
            }
            if (end > start) {
                let className = "bg-yellow-200 rounded";
                if (range.type === 'red-highlight') className = "bg-red-200 rounded";
                if (range.type === 'blue-highlight') className = "bg-blue-200 rounded";
                if (range.type === 'yellow-highlight') className = "bg-yellow-200 rounded";
                flatItems(items, start, end, `highlight-${i}`, className);
            }
            lastIndex = end;
        });
        if (lastIndex < draftText.length) {
            flatItems(items, lastIndex, draftText.length, 'text-end');
        }
        return <>{grouped(items, 'flat')}</>;
    }
    
    if ((highlightedSentenceIndexes === undefined || highlightedSentenceIndexes === null) && !isRevisionMode && !draftText.includes('➜')) {
      if (!hasFmt) return <span>{draftText}</span>;
      const items: Item[] = [];
      flatItems(items, 0, draftText.length, 'all');
      return <>{grouped(items, 'all')}</>;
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
          const showFocusOutline = isFocus && isRevisionMode && hasContent;

          let currentSentStart = paraStart;
          const paraItems: Item[] = [];

          const renderedPara = (
            <div
              key={pIdx}
              ref={isFocus ? focusParaRef : null}
              className={`transition-all duration-300 w-full p-0 rounded-xl ${showFocusOutline ? 'bg-indigo-100/60 shadow-[0_0_0_2px_rgba(99,102,241,0.9)]' : ''}`}
              style={{ 
                  display: 'block', 
                  position: 'relative',
                  marginBottom: pIdx < paragraphs.length - 1 ? lineHeight : 0
              }}
            >
                {(() => { sentences.forEach((sent, sIdx) => {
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
                  else if (isFocus) bgColor = "bg-indigo-100/50";
                  else if (arrowPart) bgColor = "";
                  
                  // Flow check special highlight for space after sentence
                  const showFlowYellowSpace = isYellow && isFocus;

                  // The sentence's text, with character-level highlights inside it.
                  // (a and b are positions in the whole draft.)
                  const contentFor = (a: number, b: number, key: string): React.ReactNode => {
                      const relevantRanges = (highlightedRanges || []).filter(r => r.start < b && r.end > a);
                      if (relevantRanges.length === 0) return styled(a, b, key);
                      const elements: React.ReactNode[] = [];
                      let lastIndex = a;
                      const sortedRanges = [...relevantRanges].sort((x, y) => x.start - y.start);

                      sortedRanges.forEach((range, i) => {
                          const start = Math.max(a, range.start);
                          const end = Math.min(b, range.end);

                          if (start > lastIndex) {
                              elements.push(<span key={`text-${i}`}>{styled(lastIndex, start, `${key}-t${i}`)}</span>);
                          }
                          if (end > start) {
                              let className = "bg-yellow-200 rounded";
                              if (range.type === 'red-highlight') className = "bg-red-200 rounded";
                              if (range.type === 'blue-highlight') className = "bg-blue-200 rounded";
                              if (range.type === 'yellow-highlight') className = "bg-yellow-200 rounded";
                              elements.push(
                                  <span key={`highlight-${i}`} className={className}>
                                      {styled(start, end, `${key}-h${i}`)}
                                  </span>
                              );
                          }
                          lastIndex = end;
                      });
                      if (lastIndex < b) {
                          elements.push(<span key="text-end">{styled(lastIndex, b, `${key}-e`)}</span>);
                      }
                      return <>{elements}</>;
                  };
                  const contentStart = sentStart + arrowPart.length;
                  // A sentence that runs into or out of a block quote is drawn in pieces.
                  const sentPieces = pieces(contentStart, contentStart + restOfSent.length);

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

                  if (arrowPart || showVisualArrow) {
                      paraItems.push({ q: sentPieces[0].q, node: (
                        <span key={`${sIdx}-arrow`} className={`${activeLabelingPart || showVisualArrow ? 'text-indigo-600' : 'text-transparent'} select-none font-bold mr-1`}>
                          ➜
                        </span>
                      ) });
                  }
                  sentPieces.forEach((piece, pieceIdx) => {
                      const isFirstPiece = pieceIdx === 0;
                      const isLastPiece = pieceIdx === sentPieces.length - 1;
                      paraItems.push({ q: piece.q, node: (
                      <span 
                        key={`${sIdx}-p${pieceIdx}`}
                        className={`
                            ${bgColor} transition-all duration-200 relative
                            ${activeLabelingPart ? 'cursor-pointer hover:bg-indigo-100' : ''}
                            ${isLabeledForCurrent ? `${partBg} shadow-sm z-10 border-t-2 border-b-2 ${partColor}` : ''}
                            ${isLabeledForCurrent && isFirstInPart && isFirstPiece ? `border-l-2 rounded-l-sm ml-0.5 pl-0.5` : ''}
                            ${isLabeledForCurrent && isLastInPart && isLastPiece ? `border-r-2 rounded-r-sm mr-0.5 pr-0.5` : ''}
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
                        {isFirstPiece && showPartLabels && labelMnemonic && (
                            <span className={`absolute -top-6 left-0 ${labelBg} text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-md z-20 animate-fadeIn border border-white/20`}>
                                {labelMnemonic}
                            </span>
                        )}
                        {contentFor(piece.a, piece.b, `${sIdx}-p${pieceIdx}`)}
                      </span>
                      ) });
                  });
                  if (showFlowYellowSpace) {
                      paraItems.push({ q: sentPieces[sentPieces.length - 1].q, node: <span key={`${sIdx}-flow`} className="bg-yellow-200">&nbsp;&nbsp;</span> });
                  }
                }); return grouped(paraItems, `p${pIdx}`); })()}
            </div>
          );
          return renderedPara;
        })}
      </>
    );
  }, [draftText, highlightedRanges, highlightedSentenceIndexes, isRevisionMode, sentenceLabels, activeLabelingPart, showPartLabels, stepIdToMnemonic, currentParagraphType, bodyParaRevisionType, bp3RevisionType, fontSize]);

  const shortcutKey = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘' : 'Ctrl+';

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
      <div className="flex-shrink-0 p-3 border-b border-slate-200 flex flex-row flex-wrap gap-2 justify-between items-center bg-white z-20">
        <div className="flex items-center gap-3">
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
                    {/* onMouseDown is cancelled so the selection in the draft box is not lost when a button is clicked */}
                    <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200" role="toolbar" aria-label="Text formatting">
                        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editorRef.current?.toggleFormat(F_BOLD)} aria-pressed={!!(activeFormats & F_BOLD)} aria-label="Bold" title={`Bold (${shortcutKey}B)`} className={`w-7 py-1 text-xs font-black rounded-md transition-colors ${activeFormats & F_BOLD ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>B</button>
                        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editorRef.current?.toggleFormat(F_ITALIC)} aria-pressed={!!(activeFormats & F_ITALIC)} aria-label="Italic" title={`Italic (${shortcutKey}I)`} className={`w-7 py-1 text-xs font-bold italic font-serif rounded-md transition-colors ${activeFormats & F_ITALIC ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>I</button>
                        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editorRef.current?.toggleFormat(F_UNDERLINE)} aria-pressed={!!(activeFormats & F_UNDERLINE)} aria-label="Underline" title={`Underline (${shortcutKey}U)`} className={`w-7 py-1 text-xs font-bold underline rounded-md transition-colors ${activeFormats & F_UNDERLINE ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>U</button>
                        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => editorRef.current?.toggleBlockQuote()} aria-pressed={!!(activeFormats & F_QUOTE)} title="Block quote: select a long quote, then click here" className={`px-2 py-1 text-xs font-bold rounded-md transition-colors whitespace-nowrap ${activeFormats & F_QUOTE ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>Block quote</button>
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
                    onMouseDown={(e) => e.preventDefault()}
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
            {onRecoverWork && <button onClick={onRecoverWork} title="Get back writing that was deleted" className="text-xs font-bold text-amber-700 hover:text-amber-900 bg-amber-50 px-3 py-1.5 rounded border border-amber-200 transition-colors">Lost work?</button>}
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
              {stripMarks(draftText).trim().length === 0 && (
                <div aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none text-slate-400" style={{ ...commonStyles, position: 'absolute', overflowY: 'hidden' }}>
                  {draftLocked ? 'Click "Give me ideas" or "I\'ll write it myself" to start typing.' : 'Start typing your paragraph here...'}
                </div>
              )}
              <RichDraftEditor
                ref={editorRef}
                scrollRef={textareaRef}
                ariaLabel="Your draft"
                className={`absolute inset-0 w-full h-full bg-transparent outline-none border-none focus:ring-0 z-20 cursor-text ${activeLabelingPart ? 'opacity-0' : 'opacity-100'}`}
                style={{ ...commonStyles, color: 'rgb(31, 41, 55)', caretColor: 'rgb(79, 70, 229)', position: 'absolute' }}
                value={draftText}
                onChange={onDraftChange}
                onActiveFormatsChange={setActiveFormats}
                onScroll={handleScroll}
                readOnly={draftLocked}
              />
              {draftLocked && (
                <div
                  className="absolute inset-0 z-30 cursor-not-allowed"
                  title={'Click "Give me ideas" or "I\'ll write it myself" first.'}
                  onMouseDown={(e) => { e.preventDefault(); setLockFlash(true); window.setTimeout(() => setLockFlash(false), 1200); }}
                />
              )}
            </div>
            {nextNudge && !activeLabelingPart && (() => {
              const { level, prompt, buttonLabel, isLastStep, showNext, warning } = nextNudge;
              const needsPunctuation = warning === 'punctuation';
              const amber = level === 'extra' || needsPunctuation;
              const tone = amber
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : level === 'ready'
                  ? 'bg-indigo-600 border-indigo-700 text-white'
                  : level === 'locked'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700';
              const button = amber
                ? 'bg-amber-500 text-white hover:bg-amber-600 ring-4 ring-amber-200 animate-pulse'
                : level === 'ready'
                  ? 'bg-white text-indigo-700 hover:bg-indigo-50 ring-4 ring-indigo-300 animate-pulse'
                  : 'bg-indigo-600 text-white hover:brightness-110';
              return (
                <div role="status" aria-live="polite" className={`relative flex-shrink-0 border-t-2 px-4 pt-3 pb-7 flex items-center gap-4 transition-colors ${tone} ${lockFlash ? 'ring-4 ring-inset ring-indigo-400' : ''}`}>
                  {amber && <div aria-hidden="true" className="absolute inset-0 bg-amber-200 animate-pulse" />}
                  <div className="relative flex-grow min-w-0 font-bold text-base leading-snug">
                    {needsPunctuation ? 'Add end punctuation ( .  !  ? ) to your last sentence first.' : prompt}
                  </div>
                  {showNext && onNextPart && (
                    <div className="relative flex-shrink-0">
                      {warning === 'runon' && (
                        <div className="absolute bottom-full right-0 mb-4 w-64 bg-amber-500 text-white p-3 rounded-2xl shadow-2xl text-center animate-bounce ring-4 ring-amber-100 z-[100]">
                          <div className="text-xs font-black mb-1 uppercase tracking-widest">Sentence getting long?</div>
                          <div className="text-sm mt-1">Consider breaking it into two shorter sentences.</div>
                          <div className="absolute top-full right-6 border-[12px] border-transparent border-t-amber-500" />
                        </div>
                      )}
                      <button
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={onNextPart}
                        className={`px-6 py-3 text-base rounded-lg font-black shadow-md transition-all ${button}`}
                      >
                        {buttonLabel}{isLastStep ? '' : ' →'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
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