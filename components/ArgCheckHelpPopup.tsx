
import React, { useState, useEffect } from 'react';
import { SpeakerWaveIcon, ChevronDownIcon } from './icons';
import { speak, stopSpeech, subscribe } from '../services/speechService';

interface ArgCheckHelpPopupProps {
    isOpen: boolean;
    onClose: () => void;
    autoAudio: boolean;
}

const helpSteps = [
    {
        title: "Step 1: Placement",
        content: "Quotation marks go right at the start of the copied words and right at the end. Don't leave space after the first quotation mark or before the last one.",
        examples: (
            <div className="space-y-3 mt-4 text-left">
                <div className="p-3 bg-green-50 border border-green-200 rounded text-sm">
                    <span className="font-bold text-green-700 block text-xs uppercase mb-1">Correct:</span>
                    <span className="font-mono">"This is an example quote."</span>
                </div>
                <div className="p-3 bg-red-50 border border-red-200 rounded text-sm">
                    <span className="font-bold text-red-700 block text-xs uppercase mb-1">Wrong:</span>
                    <span className="font-mono">" This is an example quote. "</span>
                </div>
            </div>
        )
    },
    {
        title: "Step 2: Boundaries",
        content: "Make sure you don't put your own words inside the quotation marks. And, don't leave any of the source's words outside of the quotation marks.",
        examples: (
            <div className="space-y-3 mt-4 text-left">
                <div className="p-3 bg-green-50 border border-green-200 rounded text-sm">
                    <span className="font-bold text-green-700 block text-xs uppercase mb-1">Correct:</span>
                    As the author of Source 1 said, <span className="font-mono">"Blah, blah, blah."</span>
                </div>
                <div className="p-3 bg-red-50 border border-red-200 rounded text-sm">
                    <span className="font-bold text-red-700 block text-xs uppercase mb-1">Wrong:</span>
                    As the author of <span className="font-mono">"Source 1 said, Blah, blah, blah."</span>
                </div>
            </div>
        )
    },
    {
        title: "Step 3: Citations",
        content: "A citation states where the quote came from. Add the source number and line number or numbers. It can be part of your sentence OR it can go at the end in parentheses. Only use parentheses if the info is coming at the end of the sentence, like a side note.",
        examples: (
            <div className="space-y-3 mt-4 text-left">
                <div className="p-3 bg-green-50 border border-green-200 rounded text-sm">
                    <span className="font-bold text-green-700 block text-xs uppercase mb-1">Correct:</span>
                    As the author of Source 1 said, "Blah, blah, blah" (lines 32-33).
                </div>
                <div className="p-3 bg-green-50 border border-green-200 rounded text-sm">
                    <span className="font-bold text-green-700 block text-xs uppercase mb-1">Correct:</span>
                    One important note is, "Blah, blah, blah" (Source 1, lines 32-33).
                </div>
                <div className="p-3 bg-red-50 border border-red-200 rounded text-sm">
                    <span className="font-bold text-red-700 block text-xs uppercase mb-1">Wrong:</span>
                    As the author of (Source 1, lines 32-33) said, "Blah, blah, blah."
                </div>
            </div>
        )
    },
    {
        title: "Step 4: Rephrasing",
        content: "It is also a great idea to cite a source if you did NOT copy out an idea word for word, but you put it in your own words. You can still give them credit for the idea by adding (Source #, line #) at the end of your rephrased sentence.",
        examples: null
    }
];

const ArgCheckHelpPopup: React.FC<ArgCheckHelpPopupProps> = ({ isOpen, onClose, autoAudio }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        if (isOpen && autoAudio) {
            const step = helpSteps[currentIndex];
            if (step) {
                speak(`${step.title}. ${step.content}`);
            }
        }
    }, [isOpen, currentIndex, autoAudio]);

    useEffect(() => {
        if (isOpen) {
            setCurrentIndex(0);
            stopSpeech();
            setIsPlaying(false);
        }
    }, [isOpen]);

    useEffect(() => {
        const unsubscribe = subscribe((playing) => setIsPlaying(playing));
        return unsubscribe;
    }, []);

    if (!isOpen) return null;

    const currentStep = helpSteps[currentIndex];
    const isLastStep = currentIndex === helpSteps.length - 1;

    const handleAudio = () => {
        if (isPlaying) {
            stopSpeech();
        } else {
            speak(currentStep.content);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[200] p-4 animate-fadeIn">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[95vh]">
                <div className="bg-indigo-600 p-4 flex justify-between items-center">
                    <h3 className="text-white font-bold text-lg">Quotation & Citation Help</h3>
                    <div className="flex gap-2">
                        <button onClick={handleAudio} className={`p-2 rounded-full transition-colors ${isPlaying ? 'bg-white text-indigo-600' : 'bg-indigo-500 text-white hover:bg-indigo-400'}`}><SpeakerWaveIcon /></button>
                        <button onClick={() => { stopSpeech(); onClose(); }} className="text-indigo-200 hover:text-white font-bold text-xl px-2">&times;</button>
                    </div>
                </div>
                
                <div className="p-8 flex-grow overflow-y-auto">
                    <div className="text-center">
                        <h4 className="font-black text-slate-800 text-xl mb-4">{currentStep.title}</h4>
                        <p className="text-slate-600 text-lg leading-relaxed mb-6">{currentStep.content}</p>
                        {currentStep.examples}
                    </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
                    <button 
                        onClick={() => { stopSpeech(); setCurrentIndex(prev => prev - 1); }} 
                        disabled={currentIndex === 0}
                        className={`px-4 py-2 rounded-lg font-bold transition-colors ${currentIndex === 0 ? 'text-slate-300 pointer-events-none' : 'text-slate-600 hover:bg-slate-200'}`}
                    >
                        Back
                    </button>
                    <div className="flex gap-1">
                        {helpSteps.map((_, idx) => (
                            <div key={idx} className={`w-2 h-2 rounded-full ${idx === currentIndex ? 'bg-indigo-600' : 'bg-slate-300'}`} />
                        ))}
                    </div>
                    <button 
                        onClick={() => { stopSpeech(); if (isLastStep) onClose(); else setCurrentIndex(prev => prev + 1); }}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700"
                    >
                        {isLastStep ? "Got it!" : "Next"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ArgCheckHelpPopup;
