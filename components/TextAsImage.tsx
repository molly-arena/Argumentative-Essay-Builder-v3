import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from 'react';
import { speak, stopSpeech, subscribe } from '../services/speechService';
import { SpeakerWaveIcon } from './icons';
import { glossary } from '../services/contentService';

interface TextAsImageProps {
  text: string;
  hideAudioIcon?: boolean;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
  isNested?: boolean;
}

const SmartPopup: React.FC<{ 
    children: React.ReactNode; 
    className: string; 
    arrowClassName: string; 
    onMouseLeave?: () => void;
}> = ({ children, className, arrowClassName, onMouseLeave }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [adjustX, setAdjustX] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    useLayoutEffect(() => {
        if (ref.current) {
            const rect = ref.current.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const margin = 12;
            
            // Horizontal adjustment
            let delta = 0;
            if (rect.left < margin) delta = margin - rect.left;
            else if (rect.right > viewportWidth - margin) delta = (viewportWidth - margin) - rect.right;
            if (delta !== 0) setAdjustX(delta);
            
            // Vertical flip logic: If top is cut off by viewport
            if (rect.top < margin) {
                setIsFlipped(true);
            }
        }
    }, []); 

    const getContainerClass = () => {
        if (!isFlipped) return className;
        return className.replace('bottom-full', 'top-full').replace('mb-2', 'mt-2').replace('mb-1', 'mt-1');
    };

    const getArrowClass = () => {
        if (!isFlipped) return arrowClassName;
        return arrowClassName.replace('top-full', 'bottom-full').replace('border-t-', 'border-b-');
    };

    return (
        <div 
            ref={ref} 
            className={`${getContainerClass()} max-h-[60vh] overflow-y-auto`} 
            style={{ transform: `translateX(calc(-50% + ${adjustX}px))` }}
            onMouseLeave={onMouseLeave}
        >
            {children}
            <div 
                className={getArrowClass()}
                style={{ 
                    left: '50%',
                    transform: `translateX(calc(-50% - ${adjustX}px))` 
                }}
            />
        </div>
    );
};

const TextAsImage: React.FC<TextAsImageProps> = ({ text, hideAudioIcon = false, fontSize = 'base', isNested = false }) => {
  const processedText = useMemo(() => {
      let t = text;
      // Normalize various formats to a consistent placeholder_ prefix
      t = t.replace(/(_{2,}\s*)\(?(topic|claim|reasons?|thesis)\)?/gi, "placeholder_$2");
      t = t.replace(/\((topic|claim|reasons?|thesis)\)/gi, "placeholder_$1");
      
      // Ensure multi-word glossary terms are connected by ~ to prevent splitting
      const phraseKeys = Object.keys(glossary).filter(k => k.includes(' '));
      phraseKeys.sort((a, b) => b.length - a.length);
      phraseKeys.forEach(phrase => {
          const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
          t = t.replace(regex, (match) => match.replace(/\s+/g, '~'));
      });
      return t;
  }, [text]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [activePickOneIndex, setActivePickOneIndex] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = subscribe((playing, currentText) => {
        if (playing && currentText && (currentText === text || currentText.includes(text.substring(0, 20)))) {
            setIsPlaying(true);
        } else {
            setIsPlaying(false);
        }
    });
    return unsubscribe;
  }, [text]);

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      stopSpeech();
    } else {
        speak(text); 
    }
  };

  const toggleDefinition = (index: number, e: React.MouseEvent) => {
      e.stopPropagation();
      setActiveWordIndex(activeWordIndex === index ? null : index);
      setActivePickOneIndex(null);
  }

  const togglePickOne = (index: number, e: React.MouseEvent) => {
      e.stopPropagation();
      setActivePickOneIndex(activePickOneIndex === index ? null : index);
      setActiveWordIndex(null);
  }

  const capitalize = (s: string) => {
      if (!s) return s;
      return s.charAt(0).toUpperCase() + s.slice(1);
  };

  const getFontSizeClass = (size: string) => {
      switch(size) {
          case 'sm': return 'text-base';
          case 'base': return 'text-lg';
          case 'lg': return 'text-xl';
          case 'xl': return 'text-2xl';
          default: return 'text-lg';
      }
  };

  const renderPickOnePopup = (optionsString: string) => {
      const options = optionsString.split('/').map(s => s.trim());
      const useGrid = options.length > 4;
      return (
         <SmartPopup 
            className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 ${useGrid ? 'w-80 sm:w-96' : 'w-64'} bg-white border border-slate-200 text-slate-800 text-sm p-4 rounded-lg shadow-xl z-50 animate-fadeIn pointer-events-auto text-left`}
            arrowClassName="absolute top-full border-4 border-transparent border-t-white drop-shadow-sm"
            onMouseLeave={() => setActivePickOneIndex(null)}
         >
             <div className="font-bold text-slate-500 text-xs uppercase mb-3 border-b border-slate-100 pb-2">Choose one option:</div>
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

  const renderContent = (content: string) => {
    const parts = content.split(/(\[grid\].*?\[\/grid\]|\[item\].*?\[\/item\]|\[bold\].*?\[\/bold\]|\[italic\].*?\[\/italic\]|\[color:(?:blue|green|red)\].*?\[\/color\]|_{2,}|link_thesaurus|\(\s?\(\s?pick one:\s*.+?\s?\)\s?\)|placeholder_[a-zA-Z0-9~]+|[a-zA-Z0-9'-~%]+)/is); 
    let firstWordFound = false;
    
    return parts.map((part, index) => {
        if (!part) return null;

        // Structured Grid Tag: [grid]...[/grid]
        if (part.startsWith('[grid]') && part.endsWith('[/grid]')) {
            const inner = part.slice(6, -7);
            return <div key={index} className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">{renderContent(inner)}</div>;
        }

        // Structured Item Tag: [item]...[/item]
        if (part.startsWith('[item]') && part.endsWith('[/item]')) {
            const inner = part.slice(6, -7);
            return <div key={index} className="bg-white/10 p-2 rounded border border-white/20 text-xs font-bold text-slate-100 lowercase">{renderContent(inner)}</div>;
        }

        // Custom Bold Tag: [bold]text[/bold]
        if (part.startsWith('[bold]') && part.endsWith('[/bold]')) {
            const inner = part.slice(6, -7);
            return <b key={index} className={isNested ? "font-black text-white" : "font-black text-indigo-950"}>{renderContent(inner)}</b>;
        }

        // Custom Italic Tag: [italic]text[/italic]
        if (part.startsWith('[italic]') && part.endsWith('[/italic]')) {
            const inner = part.slice(8, -9);
            return <i key={index} className="italic">{renderContent(inner)}</i>;
        }

        // Custom Color Tag: [color:X]text[/color]
        const colorMatch = part.match(/^\[color:(blue|green|red)\](.*?)\[\/color\]$/i);
        if (colorMatch) {
            const color = colorMatch[1].toLowerCase();
            const inner = colorMatch[2];
            let colorClass = color === 'blue' ? 'text-blue-600' : color === 'green' ? 'text-green-600' : 'text-red-600';
            if (isNested) {
                colorClass = color === 'blue' ? 'text-blue-300' : color === 'green' ? 'text-green-300' : 'text-red-300';
            }
            return <span key={index} className={`${colorClass} font-bold`}>{renderContent(inner)}</span>;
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

        const pickOneMatch = part.match(/\(\s?\(\s?pick one:\s*(.+?)\s?\)\s?\)/i);
        if (pickOneMatch) {
            const optionsString = pickOneMatch[1];
            const isActive = activePickOneIndex === index;
            return (
                 <span key={index} className="relative inline-block mx-1">
                     <button
                        type="button"
                        onClick={(e) => togglePickOne(index, e)}
                        className={`px-1 rounded font-semibold transition-colors italic border-b-2 animate-pulse ${isActive ? 'bg-indigo-100 text-indigo-800 border-indigo-500' : 'text-indigo-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-400'}`}
                        title="Click to see options"
                     >
                        pick one
                     </button>
                     {isActive && renderPickOnePopup(optionsString)}
                 </span>
            );
        }

        let isPlaceholder = false;
        let displayWord = part.replace(/~/g, ' ');
        
        if (part.toLowerCase().startsWith('placeholder_')) {
            isPlaceholder = true;
            displayWord = part.substring(12).replace(/~/g, ' ');
        }

        const isWordToken = /^[a-zA-Z0-9]/.test(displayWord);
        if (isWordToken && !firstWordFound) {
            displayWord = capitalize(displayWord);
            firstWordFound = true;
        }

        let lower = displayWord.toLowerCase().replace(/[^a-z0-9\s]/g, '');
        if (lower === 'reasons') lower = 'reason';
        const definition = glossary[lower];

        const essayComps = ['topic', 'claim', 'reason', 'thesis', 'someone', 'word', 'number'];
        const descriptivePlaceholders = ['idea', 'detail', 'similar idea', 'flaw', 'restate key point from quote'];
        
        const isDescriptive = descriptivePlaceholders.includes(lower);
        // Special case: don't link 'evidence' inside 'evidence type' definition to avoid recursion issues
        const isSelfLink = isNested && (lower === 'evidence' || lower === 'type');
        const shouldInteractive = !!definition && !isSelfLink && (!essayComps.includes(lower) || isPlaceholder || isDescriptive);

        if (shouldInteractive && /^[a-zA-Z0-9]/.test(displayWord)) { 
             const isActive = activeWordIndex === index;
             const isItalic = isPlaceholder || isDescriptive;
             
             // Dynamic styling based on whether we are in a popup or the main view
             const idleTextColor = isNested ? 'text-indigo-300' : 'text-indigo-700';
             const idleBorderColor = isNested ? 'border-white/30' : 'border-indigo-200';
             const hoverBgColor = isNested ? 'hover:bg-white/10' : 'hover:bg-indigo-50';
             const activeBgColor = isNested ? 'bg-indigo-900/50' : 'bg-indigo-100';
             const activeTextColor = isNested ? 'text-white' : 'text-indigo-800';

             return (
                 <span key={index} className="relative inline-block">
                     <button
                        type="button"
                        onClick={(e) => toggleDefinition(index, e)}
                        className={`mx-0.5 px-0.5 rounded font-semibold transition-colors border-b-2 ${isItalic ? 'animate-pulse' : ''} ${isActive ? `${activeBgColor} ${activeTextColor} border-indigo-500` : `${idleTextColor} ${idleBorderColor} ${hoverBgColor} hover:border-indigo-400`} ${isItalic ? 'italic' : ''}`}
                        aria-label={`Define ${displayWord}`}
                        title="Click for definition"
                     >
                        {displayWord}
                     </button>
                     {isActive && (
                         <SmartPopup
                             className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 ${lower === 'evidence type' ? 'w-[calc(100vw-48px)] max-w-lg' : 'w-64'} bg-slate-800 text-white text-sm p-4 rounded-lg shadow-2xl z-[100] animate-fadeIn pointer-events-auto text-center`}
                             arrowClassName="absolute top-full border-4 border-transparent border-t-slate-800"
                             onMouseLeave={() => setActiveWordIndex(null)}
                         >
                             <div className="font-bold mb-2 capitalize border-b border-slate-600 pb-1 flex justify-between items-center">
                                 <span>{displayWord}</span>
                                 <button onClick={() => setActiveWordIndex(null)} className="text-slate-400 hover:text-white">&times;</button>
                             </div>
                             <div className="leading-relaxed text-left">
                                 <TextAsImage text={definition} isNested={true} hideAudioIcon={true} fontSize="sm" />
                             </div>
                         </SmartPopup>
                     )}
                 </span>
             );
        }
        return <span key={index}>{displayWord}</span>;
    });
  }

  return (
    <div className={`relative ${isNested ? 'inline' : 'block'}`}>
      <div 
        className={`select-none ${isNested ? 'text-slate-100' : 'text-indigo-900'} font-medium leading-relaxed break-words whitespace-pre-wrap ${getFontSizeClass(fontSize)} ${(!hideAudioIcon && !isNested) ? 'pr-10' : ''} ${isNested ? 'inline' : ''}`}
        aria-label={`Suggestion text`}
      >
        {renderContent(processedText)}
      </div>
      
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