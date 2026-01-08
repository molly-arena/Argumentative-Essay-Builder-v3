
import React, { useState } from 'react';
// Corrected import: 'content' is exported from '../services/contentService', not '../types'
import { ParagraphType } from '../types';
import { content } from '../services/contentService';

interface WelcomeScreenProps {
    onNavigate: (view: 'outline' | 'essay') => void;
    onViewDrafts: () => void;
    onViewOutlines: () => void;
    onStartRevision: (type: ParagraphType, text: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onNavigate, onViewDrafts, onViewOutlines, onStartRevision }) => {
    const [step, setStep] = useState<'entry' | 'initial' | 'offer_help' | 'revise_select' | 'revise_paste'>('entry');
    const [selectedType, setSelectedType] = useState<ParagraphType | null>(null);
    const [pasteText, setPasteText] = useState('');

    const ParagraphButton = ({ type }: { type: ParagraphType }) => (
        <button 
            onClick={() => {
                setSelectedType(type);
                setStep('revise_paste');
            }} 
            className="p-6 sm:p-8 w-full bg-white rounded-xl shadow-md hover:shadow-xl hover:scale-105 transition-all font-black text-lg text-indigo-700 border-2 border-transparent hover:border-indigo-100 flex items-center justify-center text-center h-full"
        >
            {(content[type]?.title || type).replace(' Paragraph', '')}
        </button>
    );

    if (step === 'entry') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
                <div className="bg-white rounded-lg shadow-xl p-10 max-w-2xl w-full text-center">
                    <h1 className="text-4xl font-black text-indigo-900 mb-8 tracking-tight">Do you want to...</h1>
                    <div className="flex flex-col gap-4 justify-center mb-12">
                        <button 
                            onClick={() => setStep('initial')} 
                            className="bg-indigo-600 text-white px-8 py-6 rounded-xl hover:bg-indigo-700 transition-all text-2xl font-black shadow-lg hover:scale-105 active:scale-95 w-full"
                        >
                            Write a paragraph
                        </button>
                        <button 
                            onClick={() => setStep('revise_select')} 
                            className="bg-white text-indigo-600 border-4 border-indigo-100 px-8 py-6 rounded-xl hover:bg-slate-50 transition-all text-2xl font-black shadow-md hover:border-indigo-200 w-full"
                        >
                            Revise a paragraph
                        </button>
                    </div>
                    <div className="pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button onClick={onViewOutlines} className="p-4 bg-slate-50 rounded-lg text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200">Saved Outlines</button>
                        <button onClick={onViewDrafts} className="p-4 bg-slate-50 rounded-lg text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200">Saved Drafts</button>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'revise_select') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white rounded-lg shadow-xl p-10 max-w-4xl w-full text-center">
                    <button onClick={() => setStep('entry')} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                    <h2 className="text-3xl font-black text-indigo-900 mb-8 mt-4">Which paragraph would you like to revise?</h2>
                    
                    <div className="flex flex-col gap-6 w-full mb-8">
                        <div className="flex justify-center">
                            <div className="w-full sm:w-1/3">
                                <ParagraphButton type="introduction" />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            <ParagraphButton type="body1" />
                            <ParagraphButton type="body2" />
                            <ParagraphButton type="body3" />
                        </div>
                        <div className="flex justify-center">
                            <div className="w-full sm:w-1/3">
                                <ParagraphButton type="conclusion" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'revise_paste' && selectedType) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
                <div className="bg-white rounded-lg shadow-xl p-10 max-w-2xl w-full text-center">
                    <button onClick={() => setStep('revise_select')} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                    <h2 className="text-2xl font-black text-indigo-900 mb-6">Paste your {content[selectedType].title.toLowerCase()} below:</h2>
                    <textarea 
                        className="w-full h-48 p-4 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-lg mb-6 shadow-inner"
                        placeholder="Paste your text here..."
                        value={pasteText}
                        onChange={(e) => setPasteText(e.target.value)}
                    />
                    <button 
                        onClick={() => {
                            if (pasteText.trim()) onStartRevision(selectedType, pasteText.trim());
                        }} 
                        disabled={!pasteText.trim()}
                        className="bg-indigo-600 text-white px-10 py-4 rounded-xl hover:bg-indigo-700 transition-all text-xl font-black shadow-lg disabled:opacity-50 disabled:cursor-not-allowed w-full"
                    >
                        Start Revision
                    </button>
                </div>
            </div>
        );
    }

    if (step === 'initial') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
                <div className="bg-white rounded-lg shadow-xl p-10 max-w-2xl w-full text-center">
                    <button onClick={() => setStep('entry')} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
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
                <button onClick={() => setStep('initial')} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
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
