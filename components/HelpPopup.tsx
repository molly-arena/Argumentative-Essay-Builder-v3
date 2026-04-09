import React, { useState, useEffect } from 'react';
import { SpeakerWaveIcon, ChevronDownIcon } from './icons';
import { speak, stopSpeech, subscribe } from '../services/speechService';

interface HelpPopupProps {
    isOpen: boolean;
    onClose: () => void;
    autoAudio: boolean;
}

const helpSteps = [
    {
        question: "What do I do?",
        questionJsx: "What do I do?",
        answer: "Look through the sentence starter ideas by clicking \"New Idea.\" Find a sentence starter you like. Copy it into the box, then fill in any blanks.",
        answerJsx: <p className="text-slate-600 text-lg leading-relaxed">Look through the sentence starter ideas by clicking "New Idea." Find a sentence starter you like. Copy it into the box, then fill in any blanks.</p>
    },
    {
        question: "Why can't I copy-paste the sentence starters?",
        questionJsx: "Why can't I copy-paste the sentence starters?",
        answer: "You will learn and remember them better if you have to type them yourself. Actually, hand-writing them is even better for your memory, according to research!",
        answerJsx: <p className="text-slate-600 text-lg leading-relaxed">You will learn and remember them better if you have to type them yourself. (Actually, hand-writing them is even better for your memory, according to research!)</p>
    },
    {
        question: "Why do some words look like this?",
        questionJsx: <>Why do some words look like <span className="mx-0.5 px-0.5 rounded font-semibold border-b-2 text-indigo-700 border-indigo-200">this</span>?</>,
        answer: "You can click on those words to learn what they mean.",
        answerJsx: <p className="text-slate-600 text-lg leading-relaxed">You can click on those words to learn what they mean.</p>
    },
    {
        question: "Why do other words look like this?",
        questionJsx: <>Why do other words look like <span className="mx-0.5 px-0.5 rounded font-semibold border-b-2 text-indigo-700 border-indigo-200 italic animate-pulse">this</span>?</>,
        answer: "You can click on those words to see what to replace them with. For example, you would replace \"Someone\" with an author's name or speaker's name.",
        answerJsx: <p className="text-slate-600 text-lg leading-relaxed">You can click on those words to see what to replace them with. For example, you would replace <span className="italic font-bold">Someone</span> with an author's name or speaker's name.</p>
    },
    {
        question: "How much should I write?",
        questionJsx: "How much should I write?",
        answer: "Write at least 1 sentence for each section, but if you need more than 1 sentence to do what you need to do, then go ahead!",
        answerJsx: <p className="text-slate-600 text-lg leading-relaxed">Write at least 1 sentence for each section, but if you need more than 1 sentence to do what you need to do, then go ahead!</p>
    }
];

const HelpPopup: React.FC<HelpPopupProps> = ({ isOpen, onClose, autoAudio }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        if (isOpen && autoAudio) {
            const step = helpSteps[currentIndex];
            if (step) {
                speak(`${step.question}. ${step.answer}`);
            }
        }
    }, [isOpen, currentIndex, autoAudio]);

    // Reset index when opening
    useEffect(() => {
        if (isOpen) {
            setCurrentIndex(0);
            stopSpeech();
            setIsPlaying(false);
        }
    }, [isOpen]);

    // Track speech state
    useEffect(() => {
        const unsubscribe = subscribe((playing, text) => {
            // Check if playing and text matches current step content
            if (!playing) {
                setIsPlaying(false);
            } else {
                setIsPlaying(true);
            }
        });
        return unsubscribe;
    }, [currentIndex]);

    if (!isOpen) return null;

    const currentStep = helpSteps[currentIndex];
    const isLastStep = currentIndex === helpSteps.length - 1;

    const handleAudio = () => {
        const textToRead = `${currentStep.question} ${currentStep.answer}`;
        
        if (isPlaying) {
            stopSpeech();
            setIsPlaying(false);
        } else {
            speak(textToRead);
            setIsPlaying(true);
        }
    };

    const handleNext = () => {
        stopSpeech();
        setIsPlaying(false);
        if (isLastStep) {
            onClose();
        } else {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handleBack = () => {
        stopSpeech();
        setIsPlaying(false);
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[100] p-4 animate-fadeIn">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden relative flex flex-col max-h-[90vh]">
                <div className="bg-indigo-600 p-4 flex justify-between items-center flex-shrink-0">
                    <h3 className="text-white font-bold text-lg flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
                        </svg>
                        Help & Directions
                    </h3>
                    <div className="flex gap-2">
                        <button 
                            onClick={handleAudio}
                            className={`p-2 rounded-full transition-colors ${isPlaying ? 'bg-white text-indigo-600' : 'bg-indigo-500 text-white hover:bg-indigo-400'}`}
                            title="Read aloud"
                        >
                            <SpeakerWaveIcon />
                        </button>
                        <button onClick={() => { stopSpeech(); onClose(); }} className="text-indigo-200 hover:text-white font-bold text-xl px-2">
                            &times;
                        </button>
                    </div>
                </div>
                
                <div className="p-8 flex-grow overflow-y-auto flex flex-col justify-center min-h-[300px]">
                    <div className="text-center space-y-6">
                        <h4 className="font-bold text-slate-800 text-2xl">
                            {currentStep.questionJsx}
                        </h4>
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-100">
                            {currentStep.answerJsx}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center flex-shrink-0">
                    <div className="flex gap-2">
                        {currentIndex > 0 ? (
                            <button 
                                onClick={handleBack}
                                className="bg-white text-slate-600 border border-slate-300 px-4 py-2 rounded-lg font-bold hover:bg-slate-50 transition-colors"
                            >
                                Back
                            </button>
                        ) : (
                            <div className="w-[70px]"></div> // Spacer
                        )}
                    </div>

                    <div className="flex gap-1">
                        {helpSteps.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`w-2 h-2 rounded-full ${idx === currentIndex ? 'bg-indigo-600' : 'bg-slate-300'}`}
                            />
                        ))}
                    </div>

                    <button 
                        onClick={handleNext}
                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
                    >
                        {isLastStep ? "Got it!" : "Next"}
                        {!isLastStep && <ChevronDownIcon className="w-4 h-4 -rotate-90" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default HelpPopup;