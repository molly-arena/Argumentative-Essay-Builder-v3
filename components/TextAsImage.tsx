import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { speak, stopSpeech, subscribe } from '../services/speechService';
import { SpeakerWaveIcon } from './icons';
import { glossary, placeholderGlossary } from '../services/contentService';
import { ExamplePair } from '../types';

interface TextAsImageProps {
  text: string;
  example?: string | ExamplePair;
  hideAudioIcon?: boolean;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
  isNested?: boolean;
  hideReference?: boolean;
  /** Overrides the text colour/weight (default: indigo, medium) and font size, e.g. for the amber revision-question box. */
  textClassName?: string;
  /** Also define core essay terms (claim, thesis, reason...) when they appear as ordinary words, e.g. in revision questions. */
  defineCoreTerms?: boolean;
}

const SmartPopup: React.FC<{ 
    children: React.ReactNode; 
    className: string; 
    arrowClassName: string; 
    onMouseLeave?: () => void;
}> = ({ children, className, arrowClassName, onMouseLeave }) => {
    // The popup is drawn in a portal on <body> with fixed positioning, so a scrolling
    // or overflow-hidden panel (e.g. the guidance panel) can never cut it off.
    const anchorRef = useRef<HTMLSpanElement>(null);
    const ref = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState<{ left: number; top: number; arrowLeft: number; flipped: boolean } | null>(null);

    useLayoutEffect(() => {
        const handlePosition = () => {
            const trigger = anchorRef.current?.parentElement;
            if (!ref.current || !trigger) return;
            // offsetWidth/Height avoid transform-induced inaccuracies during animations
            const width = ref.current.offsetWidth;
            const height = ref.current.offsetHeight;
            const t = trigger.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const margin = 12;
            const gap = 12; // space for the arrow

            const centerX = t.left + t.width / 2;
            let left = centerX - width / 2;
            if (left + width > vw - margin) left = vw - margin - width;
            if (left < margin) left = margin;

            const spaceAbove = t.top - gap - margin;
            const spaceBelow = vh - t.bottom - gap - margin;
            const flipped = height > spaceAbove && spaceBelow > spaceAbove;
            let top = flipped ? t.bottom + gap : t.top - gap - height;
            if (top + height > vh - margin) top = vh - margin - height;
            if (top < margin) top = margin;

            const arrowLeft = Math.min(Math.max(centerX - left, 12), width - 12);
            setPos(prev => (prev && prev.left === left && prev.top === top && prev.arrowLeft === arrowLeft && prev.flipped === flipped)
                ? prev : { left, top, arrowLeft, flipped });
        };

        handlePosition();
        window.addEventListener('resize', handlePosition);
        window.addEventListener('scroll', handlePosition, true);
        return () => {
            window.removeEventListener('resize', handlePosition);
            window.removeEventListener('scroll', handlePosition, true);
        };
    }, [children]);

    // Positioning is done here, so drop the old absolute-positioning classes.
    const boxClass = className
        .split(/\s+/)
        .filter(c => !['absolute', 'bottom-full', 'top-full', 'left-1/2', '-translate-x-1/2', 'mb-1', 'mb-2', 'mb-4'].includes(c))
        .join(' ');
    const arrowClass = pos?.flipped
        ? arrowClassName.replace('top-full', 'bottom-full').replace('border-t-', 'border-b-')
        : arrowClassName;

    return (
        <>
            <span ref={anchorRef} style={{ display: 'none' }} />
            {createPortal(
                <div
                    ref={ref}
                    className={boxClass}
                    style={{
                        position: 'fixed',
                        left: pos ? pos.left : 0,
                        top: pos ? pos.top : 0,
                        visibility: pos ? 'visible' : 'hidden',
                        zIndex: 999999,
                        maxWidth: 'calc(100vw - 24px)',
                        padding: 0,
                        overflow: 'visible',
                        display: 'flex',
                        flexDirection: 'column',
                        maxHeight: 'none' // We set maxHeight on the inner div
                    }}
                    onMouseLeave={onMouseLeave}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div
                        className="overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent"
                        style={{ maxHeight: 'calc(min(70vh, 500px, 100vh - 24px))' }}
                    >
                        {children}
                    </div>
                    <div
                        className={arrowClass}
                        style={{ left: pos ? pos.arrowLeft : '50%', transform: 'translateX(-50%)', zIndex: 10 }}
                    />
                </div>,
                document.body
            )}
        </>
    );
};

// Core essay terms whose definitions live in placeholderGlossary (written for blanks in
// sentence starters, so they begin "Replace with ..."). In running text such as revision
// questions they are shown as plain definitions instead.
const CORE_TERMS = ['claim', 'counterclaim', 'thesis statement', 'thesis', 'reason', 'counterargument'];
const coreTermDefinition = (term: string): string | undefined => {
    if (!CORE_TERMS.includes(term)) return undefined;
    const raw = placeholderGlossary[term];
    if (!raw) return undefined;
    const d = raw.replace(/^Replace with\s+/i, '');
    return d.charAt(0).toUpperCase() + d.slice(1);
};

const TextAsImage: React.FC<TextAsImageProps> = ({ text, example, hideAudioIcon = false, fontSize = 'base', isNested = false, hideReference = false, textClassName, defineCoreTerms = false }) => {
  // Join spaces in multi-word glossary phrases with ~ so the tokeniser keeps them together
  const preprocessForRender = (raw: string): string => {
      if (!raw) return "";
      let t = raw;
      const phraseKeys = [...Object.keys(glossary), ...Object.keys(placeholderGlossary)].filter(k => k.includes(' '));
      phraseKeys.sort((a, b) => b.length - a.length);
      phraseKeys.forEach(phrase => {
          const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
          t = t.replace(regex, (match) => match.replace(/\s+/g, '~'));
      });
      return t;
  };

  const processedText = useMemo(() => preprocessForRender(text), [text]);

  const [playingText, setPlayingText] = useState<string | null>(null);
  const [activeWordIndex, setActiveWordIndex] = useState<string | null>(null);
  const [activePickOneIndex, setActivePickOneIndex] = useState<string | null>(null);
  const [showExample, setShowExample] = useState(false);

  // A new sentence starter (New Idea, Next, a different step) starts with its example hidden.
  useEffect(() => { setShowExample(false); }, [text]);

  // Track global playing state to highlight the correct audio button
  useEffect(() => {
    const unsubscribe = subscribe((playing, currentText) => {
        setPlayingText(playing ? currentText : null);
    });
    return unsubscribe;
  }, []);

  // Close popups on click outside
  useEffect(() => {
    if (activeWordIndex === null && activePickOneIndex === null) return;

    const handleWindowClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Keep open if clicking the textarea (drafting) or if clicking inside a popup
      const isTextArea = target.tagName === 'TEXTAREA';
      const isInsidePopup = target.closest('.pointer-events-auto');
      
      if (isTextArea || isInsidePopup) return;

      setActiveWordIndex(null);
      setActivePickOneIndex(null);
    };

    // Use capture phase to catch clicks before they trigger other things if needed, 
    // but here we just want to close if it's "outside".
    // We add a small delay to prevent the opening click from immediately closing it.
    const timeout = setTimeout(() => {
        window.addEventListener('click', handleWindowClick);
    }, 10);

    return () => {
        clearTimeout(timeout);
        window.removeEventListener('click', handleWindowClick);
    };
  }, [activeWordIndex, activePickOneIndex]);

  // Check if main text or part of it is playing
  const isPlaying = useMemo(() => {
      if (!playingText || !text) return false;
      return playingText === text || playingText.includes(text.substring(0, 20));
  }, [playingText, text]);

  // Defined handleAudioToggle to fix the reference error and support toggling playback
  const handleAudioToggle = (textToPlay: string) => {
    if (playingText === textToPlay) {
      stopSpeech();
    } else {
      speak(textToPlay);
    }
  };

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleAudioToggle(text);
  };

  const toggleDefinition = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setActiveWordIndex(activeWordIndex === id ? null : id);
      setActivePickOneIndex(null);
  }

  const togglePickOne = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setActivePickOneIndex(activePickOneIndex === id ? null : id);
      setActiveWordIndex(null);
  }

  const capitalize = (s: string) => {
      if (!s) return s;
      return s.charAt(0).toUpperCase() + s.slice(1);
  };

  const getFontSizeClass = (size: string) => {
      switch(size) {
          case 'sm': return 'text-lg'; // Was base
          case 'base': return 'text-xl'; // Was lg
          case 'lg': return 'text-2xl'; // Was xl
          case 'xl': return 'text-3xl'; // New Top
          default: return 'text-xl';
      }
  };

  const renderPickOnePopup = (optionsString: string) => {
      const options = optionsString.split('/').map(s => s.trim());
      const useGrid = options.length > 4;
      return (
         <SmartPopup 
            className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 ${useGrid ? 'w-80 sm:w-96' : 'w-64'} bg-white border border-slate-200 text-slate-800 text-base p-4 rounded-lg shadow-xl z-[9999] animate-fadeIn pointer-events-auto text-left`}
            arrowClassName="absolute top-full border-4 border-transparent border-t-white drop-shadow-sm"
         >
             <div className="font-bold text-slate-500 text-xs uppercase mb-3 border-b border-slate-100 pb-2 flex justify-between items-center">
                 <span>Choose one option:</span>
                 <button onClick={() => setActivePickOneIndex(null)} className="text-slate-400 hover:text-indigo-600 p-1 rounded-full hover:bg-slate-50 transition-all font-bold">&times;</button>
             </div>
             <ul className={`gap-3 ${useGrid ? 'grid grid-cols-2' : 'space-y-3'}`}>
                 {options.map((opt, i) => {
                     let cleanOpt = opt.replace(/[^a-zA-Z0-9\s-]/g, '').toLowerCase(); 
                     let definition = glossary[cleanOpt];
                     if (!definition) {
                         const phraseKeys = Object.keys(glossary).filter(k => k.includes(' '));
                         const matchedPhrase = phraseKeys.find(pk => cleanOpt.includes(pk));
                         if (matchedPhrase) definition = glossary[matchedPhrase];
                     }
                     if (!definition) {
                         const words = cleanOpt.split(/\s+/);
                         for (const w of words) {
                             if (glossary[w]) {
                                 definition = glossary[w];
                                 break;
                             }
                         }
                     }
                     return (
                         <li key={i} className="leading-snug">
                             <span className="font-bold text-indigo-600 block mb-0.5">{opt}</span>
                             {definition && <span className="text-slate-900 block text-[11px] leading-tight">{definition}</span>}
                         </li>
                     );
                 })}
             </ul>
         </SmartPopup>
      );
  };

  const renderContent = (content: string, suppressAutoCapitalize = false, scope = 'stem') => {
    // Standardized token matching for all tags and special patterns
    const parts = content.split(/(\[grid\][\s\S]*?\[\/grid\]|\[item\][\s\S]*?\[\/item\]|\[bold\][\s\S]*?\[\/bold\]|\[b\][\s\S]*?\[\/b\]|\[italic\][\s\S]*?\[\/italic\]|\[i\][\s\S]*?\[\/i\]|\[list\][\s\S]*?\[\/list\]|\[ul\][\s\S]*?\[\/ul\]|\[li\][\s\S]*?\[\/li\]|\[color:(?:blue|green|red)\][\s\S]*?\[\/color\]|_{2,}|link_thesaurus|\(\s?\(\s?pick one:\s*.+?\s?\)\s?\)|placeholder_[a-zA-Z0-9~._]+|[a-zA-Z0-9'~%-]+)/i);
    // When called recursively from inside a tag, suppress auto-capitalization so words inside
    // inline tags like [color:green]since[/color] don't get their first letter capitalized.
    let firstWordFound = suppressAutoCapitalize;
    
    return parts.map((part, index) => {
        if (!part) return null;

        // Structured Grid Tag
        let match = part.match(/^\[grid\]([\s\S]*)\[\/grid\]$/i);
        if (match) {
            return <div key={index} className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">{renderContent(match[1], true)}</div>;
        }

        // Structured Item Tag
        match = part.match(/^\[item\]([\s\S]*)\[\/item\]$/i);
        if (match) {
            return <div key={index} className="bg-white/10 p-2 rounded border border-white/20 text-xs font-bold text-slate-100 lowercase">{renderContent(match[1], true)}</div>;
        }

        // Structured List Tag
        match = part.match(/^\[(list|ul)\]([\s\S]*)\[\/(list|ul)\]$/i);
        if (match) {
            return <div key={index} className="flex flex-col gap-2.5 mt-3 mb-1">{renderContent(match[2], true)}</div>;
        }

        // Structured List Item Tag
        match = part.match(/^\[li\]([\s\S]*)\[\/li\]$/i);
        if (match) {
            return (
                <div key={index} className="flex items-start gap-2 text-[17px] leading-snug">
                    <span className="text-indigo-400 mt-1 select-none font-black text-lg">•</span>
                    <div className="flex-1 text-left">{renderContent(match[1], true)}</div>
                </div>
            );
        }

        // Custom Bold Tag
        match = part.match(/^\[(bold|b)\]([\s\S]*)\[\/(bold|b)\]$/i);
        if (match) {
            return <b key={index} className={isNested ? "font-black text-white" : "font-black text-indigo-950"}>{renderContent(match[2], true)}</b>;
        }

        // Custom Italic Tag
        match = part.match(/^\[(italic|i)\]([\s\S]*)\[\/(italic|i)\]$/i);
        if (match) {
            return <i key={index} className="italic">{renderContent(match[2], true)}</i>;
        }

        // Custom Color Tag
        match = part.match(/^\[color:(blue|green|red)\]([\s\S]*?)\[\/color\]$/i);
        if (match) {
            const color = match[1].toLowerCase();
            const inner = match[2];
            let colorClass = color === 'blue' ? 'text-blue-600' : color === 'green' ? 'text-green-600' : 'text-red-600';
            if (isNested) {
                colorClass = color === 'blue' ? 'text-blue-300' : color === 'green' ? 'text-green-300' : 'text-red-300';
            }
            return <span key={index} className={`${colorClass} font-bold`}>{renderContent(inner, true)}</span>;
        }

        // Thesaurus link
        if (part === 'link_thesaurus') {
            return (
                <a key={index} href="https://www.thesaurus.com" target="_blank" rel="noopener noreferrer" className={`${isNested ? 'text-blue-300' : 'text-blue-600'} font-bold hover:underline mx-1`}>
                    thesaurus.com ↗
                </a>
            );
        }

        // Blanks
        if (/^_{2,}$/.test(part)) {
            firstWordFound = true; 
            return <span key={index}>{part}</span>;
        }

        // Pick One Popup
        const pickOneMatch = part.match(/\(\s?\(\s?pick one:\s*(.+?)\s?\)\s?\)/i);
        if (pickOneMatch) {
            const optionsString = pickOneMatch[1];
            const pickId = `${scope}:${index}`;
            const isActive = activePickOneIndex === pickId;
            return (
                 <span key={index} className="relative inline-block mx-1">
                     <button
                        type="button"
                        onClick={(e) => togglePickOne(pickId, e)}
                        className={`px-1 rounded font-semibold transition-colors italic border-b-2 animate-pulse ${isActive ? 'bg-indigo-100 text-indigo-800 border-indigo-500' : 'text-indigo-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-400'}`}
                        title="Click to see options"
                     >
                        pick one
                     </button>
                     {isActive && renderPickOnePopup(optionsString)}
                 </span>
            );
        }

        let displayWord = part.replace(/~/g, ' ');
        let isPlaceholder = false;

        if (part.toLowerCase().startsWith('placeholder_')) {
            isPlaceholder = true;
            displayWord = part.substring(12).replace(/[~_]/g, ' ');
        }

        const isWordToken = /^[a-zA-Z0-9]/.test(displayWord);
        if (isWordToken && !firstWordFound) {
            displayWord = capitalize(displayWord);
            firstWordFound = true;
        }

        let lower = displayWord.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
        if (lower === 'reasons') lower = 'reason';
        if (lower === 'claims') lower = 'claim';
        if (lower === 'topics') lower = 'topic';
        
        const definition = isPlaceholder ? placeholderGlossary[lower] : (glossary[lower] || (defineCoreTerms ? coreTermDefinition(lower) : undefined));

        const isStyleablePlaceholder = isPlaceholder;

        // INTERACTIVITY DISABLED inside popups to prevent height issues
        // Ensure styleable placeholders are ALWAYS interactive/button-ized even if no definition (though most have them)
        const shouldInteractive = !isNested && (!!definition || isPlaceholder);

        if (shouldInteractive && /^[a-zA-Z0-9]/.test(displayWord)) {
             const wordId = `${scope}:${index}`;
             const isActive = activeWordIndex === wordId;

             return (
                 <span key={index} className="relative inline-block">
                     <button
                        type="button"
                        onClick={(e) => toggleDefinition(wordId, e)}
                        className={`mx-0.5 px-0.5 rounded transition-colors border-b-2 ${isStyleablePlaceholder ? 'animate-pulse font-black italic' : 'font-semibold'} ${isActive ? `bg-indigo-100 text-indigo-800 border-indigo-500` : `text-indigo-700 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-400`}`}
                        aria-label={`Define ${displayWord}`}
                        title={definition ? "Click for definition" : undefined}
                     >
                        {displayWord}
                     </button>
                     {isActive && definition && (
                         <SmartPopup
                             className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-4 ${lower === 'evidence type' || lower.startsWith('name strengths of') || lower.includes('weakness of') ? 'w-[calc(100vw-48px)] max-w-lg' : 'w-72'} bg-slate-800 text-white text-base p-5 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[999999] animate-fadeIn pointer-events-auto text-center flex flex-col max-h-[75vh] border-2 border-slate-700`}
                             arrowClassName="absolute top-full border-4 border-transparent border-t-slate-800"
                         >
                             <div className="sticky top-0 bg-slate-800 z-20 font-black mb-4 text-base sm:text-lg capitalize border-b-2 border-slate-600 pb-2 pt-1 flex justify-between items-center">
                                 <span>{displayWord}</span>
                                 <button onClick={() => setActiveWordIndex(null)} className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-slate-700 transition-all font-bold">&times;</button>
                             </div>
                             <div className="leading-relaxed text-left overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-600">
                                 <div className="text-base sm:text-lg italic text-slate-100">
                                     <TextAsImage text={definition} isNested={true} hideAudioIcon={true} fontSize="base" />
                                 </div>
                             </div>
                         </SmartPopup>
                     )}
                 </span>
             );
        }
        return <span key={index}>{displayWord}</span>;
    });
  }

  const renderExampleBox = () => {
    if (!example) return null;
    const isObject = typeof example === 'object';
    const reference = isObject ? (example as ExamplePair).reference : null;
    const referenceLabel = isObject ? (example as ExamplePair).referenceLabel : "Reference Reference";
    const usage = isObject ? (example as ExamplePair).usage : (example as string);

    return (
        <div className="mt-3 p-5 bg-indigo-50/50 border-l-4 border-indigo-400 rounded-r-xl animate-slideDown shadow-inner overflow-visible flex flex-col gap-4">
            <div className="relative">
                <div className="flex justify-between items-start gap-4">
                    <div className="flex-grow">
                        <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Example Usage</div>
                        <div className={`text-indigo-900 leading-relaxed font-bold select-none ${getFontSizeClass(fontSize)}`}>
                            {(() => {
                                // Strip surrounding quotes when there is no in-line citation
                                let displayUsage = usage;
                                if (typeof usage === 'string' && usage.startsWith('"') && usage.endsWith('"')) {
                                    const hasCitation = /\(Text\s+\d+.*line.*\)/i.test(usage) || /\(Source\s+\d+.*line.*\)/i.test(usage);
                                    if (!hasCitation) displayUsage = usage.slice(1, -1);
                                }
                                // Run through renderContent so glossary words become clickable.
                                // Pass scope 'ex' so its indices never collide with the stem's 'stem:N' indices.
                                return renderContent(preprocessForRender(displayUsage), true, 'ex');
                            })()}
                        </div>
                    </div>
                    <button 
                        onClick={() => handleAudioToggle(usage)}
                        className={`p-2 rounded-full transition-colors flex-shrink-0 ${playingText === usage ? 'bg-indigo-200 text-indigo-800 ring-2 ring-indigo-300' : 'text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100'}`}
                    >
                        <SpeakerWaveIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
            {reference && !hideReference && (
                <div className="pt-3 border-t border-indigo-100/50">
                    <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{referenceLabel}</div>
                    <p className={`text-slate-500 italic leading-relaxed font-medium ${referenceLabel.includes('Thesis Statement') ? 'text-xs sm:text-sm' : getFontSizeClass(fontSize)}`}>
                        {reference}
                    </p>
                </div>
            )}
        </div>
    );
  };

  return (
    <div className={`relative ${isNested ? 'inline' : 'block'}`}>
      <div 
        className={`select-none break-words whitespace-pre-wrap ${textClassName ? textClassName : `${isNested ? 'text-slate-100' : 'text-indigo-900'} font-medium leading-relaxed ${getFontSizeClass(fontSize)}`} ${(!hideAudioIcon && !isNested) ? 'pr-10' : ''} ${isNested ? 'inline' : ''}`}
        aria-label={`Suggestion text`}
      >
        {renderContent(processedText)}
      </div>

      {!isNested && example && (
          <div className="mt-4 animate-fadeIn">
              <button 
                onClick={() => setShowExample(!showExample)}
                className={`text-[10px] sm:text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border-2 transition-all flex items-center gap-2 ${showExample ? 'bg-indigo-600 text-white border-indigo-700 shadow-md' : 'bg-indigo-50 text-indigo-500 border-indigo-100 hover:bg-indigo-100'}`}
              >
                  {showExample ? 'Hide Example' : 'See Example'}
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className={`w-3 h-3 transition-transform ${showExample ? 'rotate-180' : ''}`}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
              </button>
              {showExample && renderExampleBox()}
          </div>
      )}
      
      {!hideAudioIcon && !isNested && (
        <div className="absolute top-0 right-0">
            <button 
                onClick={toggleAudio}
                className={`p-1.5 rounded-full transition-colors ${isPlaying ? "text-indigo-800 bg-indigo-100 ring-2 ring-indigo-200" : "text-indigo-300 hover:text-indigo-600 hover:bg-indigo-50"}`}
                title="Read aloud"
            >
                <SpeakerWaveIcon className="w-6 h-6" />
            </button>
        </div>
      )}
    </div>
  );
};

export default TextAsImage;