
import React, { useState } from 'react';

interface WelcomeScreenProps {
    onNavigate: (view: 'outline' | 'essay') => void;
    onViewDrafts: () => void;
    onViewOutlines: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onNavigate, onViewDrafts, onViewOutlines }) => {
    const [step, setStep] = useState<'initial' | 'offer_help'>('initial');

    if (step === 'initial') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
                <div className="bg-white rounded-lg shadow-xl p-10 max-w-2xl w-full text-center">
                    <h1 className="text-4xl font-black text-indigo-900 mb-8 tracking-tight">Argumentative Essay Tool</h1>
                    
                    <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 mb-8">
                        <p className="text-xl text-slate-700 leading-relaxed">
                            Before you write your essay, you need a thesis statement and outline so you know where you're going. <br/><br/>
                            <strong>Do you have a finished thesis statement and outline for this essay?</strong>
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                        <button 
                            onClick={() => onNavigate('essay')} 
                            className="bg-indigo-600 text-white px-8 py-5 rounded-xl hover:bg-indigo-700 transition-all text-2xl font-black shadow-lg hover:scale-105 active:scale-95 flex-1"
                        >
                            Yes
                        </button>
                        <button 
                            onClick={() => setStep('offer_help')} 
                            className="bg-white text-slate-700 border-4 border-slate-200 px-8 py-5 rounded-xl hover:bg-slate-50 transition-all text-2xl font-black shadow-md hover:border-indigo-200 flex-1"
                        >
                            No
                        </button>
                    </div>

                    <div className="pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <button 
                            onClick={() => onNavigate('outline')}
                            className="p-4 bg-slate-50 rounded-lg text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200"
                        >
                            Outline Builder
                        </button>
                        <button 
                            onClick={onViewOutlines}
                            className="p-4 bg-slate-50 rounded-lg text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200"
                        >
                            Saved Outlines
                        </button>
                        <button 
                            onClick={onViewDrafts}
                            className="p-4 bg-slate-50 rounded-lg text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200"
                        >
                            Saved Drafts
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
            <div className="bg-white rounded-lg shadow-xl p-10 max-w-2xl w-full text-center animate-fadeIn">
                <h2 className="text-3xl font-black text-indigo-900 mb-6">Need some support?</h2>
                <div className="bg-indigo-50 p-8 rounded-xl border border-indigo-100 mb-8">
                    <p className="text-xl text-slate-700">
                        Do you need help writing a thesis statement and outline before starting your essay?
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                        onClick={() => onNavigate('outline')} 
                        className="bg-indigo-600 text-white px-8 py-5 rounded-xl hover:bg-indigo-700 transition-all text-2xl font-black shadow-lg hover:scale-105 active:scale-95 flex-1"
                    >
                        Yes, Help Me
                    </button>
                    <button 
                        onClick={() => setStep('initial')} 
                        className="bg-white text-slate-700 border-4 border-slate-200 px-8 py-5 rounded-xl hover:bg-slate-50 transition-all text-2xl font-black shadow-md flex-1"
                    >
                        No, Back
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WelcomeScreen;
