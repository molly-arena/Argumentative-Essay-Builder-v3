import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from 'react';
import { speak, stopSpeech, subscribe } from '../services/speechService';
import { SpeakerWaveIcon } from './icons';
import { glossary } from '../services/contentService';

interface TextAsImageProps {
  text: string;
  hideAudioIcon?: boolean;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
}

const SmartPopup: React.FC<{ 
    children: React.ReactNode; 
    className: string; 
    arrowClassName: string; 
}> = ({ children, className, arrowClassName }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [adjustX, setAdjustX] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    useLayoutEffect(() => {
        if (ref.current) {
            const rect = ref.current.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const margin = 12;
            let delta = 0;
            if (rect.left < margin) delta = margin - rect.left;
            else if (rect.right > viewportWidth - margin) delta = (viewportWidth - margin) - rect.right;
            if (delta !== 0) setAdjustX(delta);
            if (rect.top < margin) setIsFlipped(true);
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
            className={getContainerClass()} 
            style={{ transform: `translateX(calc(-50% + ${adjustX}px))` }}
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

const TextAsImage: React.FC<TextAsImageProps> = ({ text, hideAudioIcon = false, fontSize = 'base' }) => {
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
      return (
         <SmartPopup 
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-white border border-slate-200 text-slate-800 text-sm p-4 rounded-lg shadow-xl z-50 animate-fadeIn pointer-events-none text-left"
            arrowClassName="absolute top-full border-4 border-transparent border-t-white drop-shadow-sm"
         >
             <div className="font-bold text-slate-500 text-xs uppercase mb-3 border-b border-slate-100 pb-2">Choose one option:</div>
             <ul className="space-y-3">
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
                             {definition && <span className="text-slate-900 block">{definition}</span>}
                         </li>
                     );
                 })}
             </ul>
         </SmartPopup>
      );
  };

  const renderContent = () => {
    // Regex explained: 
    // 1. (_{2,}) matches multiple underscores (blanks)
    // 2. link_thesaurus matches the special link token
    // 3. __[^_]+__ matches double-underscore bold text
    // 4. _[^_]+_ matches single-underscore italic text
    // 5. pick-one matches interactive choices
    // 6. placeholder_... matches interactive placeholder words
    // 7. [a-zA-Z0-9'-~%]+ matches standard words (excluding _) - added % to word chars
    const parts = processedText.split(/(_{2,}|link_thesaurus|__[^_]+__|_[^_]+_|\({1,2}pick one:.+?\)\)|placeholder_[a-zA-Z0-9~]+|[a-zA-Z0-9'-~%]+)/i); 
    let firstWordFound = false;
    
    return parts.map((part, index) => {
        if (!part) return null;

        // Thesaurus link
        if (part === 'link_thesaurus') {
            return (
                <a key={index} href="https://www.thesaurus.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold hover:underline mx-1">
                    thesaurus.com ↗
                </a>
            );
        }

        // Blanks (multiple underscores)
        if (/^_{2,}$/.test(part)) {
            firstWordFound = true; // Blanks act as a word for sentence capitalization purposes
            return <span key={index}>{part}</span>;
        }

        // Italic: _text_
        if (part.startsWith('_') && part.endsWith('_') && !part.startsWith('__')) {
            const inner = part.slice(1, -1);
            return <i key={index} className="italic">{inner}</i>;
        }

        // Extra Bold: __text__
        if (part.startsWith('__') && part.endsWith('__')) {
            const inner = part.slice(2, -2);
            return <b key={index} className="font-black text-indigo-950">{inner}</b>;
        }

        const pickOneMatch = part.match(/\({1,2}pick one:\s*(.+?)\)\)/i);
        if (pickOneMatch) {
            const optionsString = pickOneMatch[1];
            const isActive = activePickOneIndex === index;
            return (
                 <span key={index} className="relative inline-block mx-1">
                     <button
                        type="button"
                        onClick={(e) => togglePickOne(index, e)}
                        onBlur={() => setTimeout(() => setActivePickOneIndex(null), 200)} 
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
        
        // Case-insensitive check for placeholder prefix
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

        // Any word in this list will ONLY trigger a definition if it is prefixed with placeholder_
        const essayComps = ['topic', 'claim', 'reason', 'thesis', 'someone', 'word', 'number'];
        const descriptivePlaceholders = ['idea', 'detail', 'similar idea', 'flaw', 'restate key point from quote'];
        
        const isDescriptive = descriptivePlaceholders.includes(lower);
        const shouldInteractive = !!definition && (!essayComps.includes(lower) || isPlaceholder || isDescriptive);

        if (shouldInteractive && /^[a-zA-Z0-9]/.test(displayWord)) { 
             const isActive = activeWordIndex === index;
             const isItalic = isPlaceholder || isDescriptive;
             return (
                 <span key={index} className="relative inline-block">
                     <button
                        type="button"
                        onClick={(e) => toggleDefinition(index, e)}
                        onBlur={() => setTimeout(() => setActiveWordIndex(null), 200)} 
                        className={`mx-0.5 px-0.5 rounded font-semibold transition-colors border-b-2 ${isItalic ? 'animate-pulse' : ''} ${isActive ? 'bg-indigo-100 text-indigo-800 border-indigo-500' : 'text-indigo-700 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-400'} ${isItalic ? 'italic' : ''}`}
                        aria-label={`Define ${displayWord}`}
                        title="Click for definition"
                     >
                        {displayWord}
                     </button>
                     {isActive && (
                         <SmartPopup
                             className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-800 text-white text-sm p-3 rounded-lg shadow-xl z-50 animate-fadeIn pointer-events-none text-center"
                             arrowClassName="absolute top-full border-4 border-transparent border-t-slate-800"
                         >
                             <div className="font-bold mb-1 capitalize border-b border-slate-600 pb-1">{displayWord}</div>
                             <div className="leading-snug">{definition}</div>
                         </SmartPopup>
                     )}
                 </span>
             );
        }
        return <span key={index}>{displayWord}</span>;
    });
  }

  return (
    <div className="relative">
      <div 
        className={`select-none text-indigo-900 font-medium leading-relaxed break-words whitespace-pre-wrap ${getFontSizeClass(fontSize)} ${!hideAudioIcon ? 'pr-10' : ''}`}
        aria-label={`Suggestion text`}
      >
        {renderContent()}
      </div>
      
      {!hideAudioIcon && (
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