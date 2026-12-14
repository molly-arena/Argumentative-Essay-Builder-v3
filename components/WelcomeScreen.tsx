import React, { useState, useEffect, useRef } from 'react';
import { EssayDraft, ParagraphType } from '../types';
import { content } from '../services/contentService';
import { importFromGoogleDocs } from '../services/googleDocsService';
import { speak } from '../services/speechService';

interface WelcomeScreenProps {
    onNavigate: (view: 'outline' | 'essay') => void;
    onViewDrafts: () => void;
    onViewOutlines: () => void;
    onStartRevision: (type: ParagraphType, text: string) => void;
    onStartFullRevision: (parts: Partial<Record<ParagraphType, string>>) => void;
    onStartReviseFlow: () => void;
    onStartWritingPara: (type: ParagraphType) => void;
    onBackToTimerConfig: () => void;
    onResetEssayDraft: () => void;
    onShowHelp: () => void;
    initialStep?: 'entry' | 'initial' | 'offer_help' | 'revise_select' | 'revise_paste' | 'revise_source' | 'revise_parts_selection' | 'revise_paste_full' | 'revise_label_paragraphs';
    initialSelectedType?: ParagraphType | null;
    essayDraft?: EssayDraft | null;
    autoAudio?: boolean;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ 
    onNavigate, 
    onViewDrafts, 
    onViewOutlines, 
    onStartRevision,
    onStartFullRevision,
    onStartReviseFlow,
    onStartWritingPara,
    onBackToTimerConfig,
    onResetEssayDraft,
    onShowHelp,
    initialStep = 'entry',
    initialSelectedType = null,
    essayDraft = null,
    autoAudio = false
}) => {
    const [step, setStep] = useState<'entry' | 'initial' | 'offer_help' | 'revise_select' | 'revise_paste' | 'revise_source' | 'revise_parts_selection' | 'revise_paste_full' | 'revise_label_paragraphs'>(initialStep);
    const [selectedType, setSelectedType] = useState<ParagraphType | null>(initialSelectedType);
    const [pasteText, setPasteText] = useState('');
    const [isImporting, setIsImporting] = useState(false);
    const [importError, setImportError] = useState<string | null>(null);
    const [selectedParts, setSelectedParts] = useState<Set<ParagraphType>>(new Set());
    const [fullEssayChecked, setFullEssayChecked] = useState(false);
    const [detectedParagraphs, setDetectedParagraphs] = useState<string[]>([]);
    const [paragraphLabels, setParagraphLabels] = useState<Record<number, ParagraphType | 'none'>>({});
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fullTextareaRef = useRef<HTMLTextAreaElement>(null);

    const allParts: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];

    const lastSpokenStep = useRef<string | null>(null);

    useEffect(() => {
        if (autoAudio && step !== lastSpokenStep.current) {
            let textToSpeak = "";
            if (step === 'entry') textToSpeak = "What would you like to do? Write a new paragraph, plan, or revise a draft.";
            if (step === 'initial') textToSpeak = "Which paragraph are you writing?";
            if (step === 'offer_help') textToSpeak = "Do you want help with your paragraph?";
            if (step === 'revise_source') textToSpeak = "How would you like to start? Use a saved draft in my browser, upload from Google Drive, or paste in your essay.";
            if (step === 'revise_parts_selection') textToSpeak = "What does your draft include? Full essay, introduction, body paragraphs, or conclusion.";
            if (step === 'revise_paste_full') textToSpeak = "Paste your essay below. Make sure there are double spaces between your paragraphs!";
            if (step === 'revise_label_paragraphs') textToSpeak = "Label your paragraphs. We've guessed the labels. Please fix any that are incorrect!";
            if (step === 'revise_select') textToSpeak = "Which paragraph would you like to revise?";
            if (step === 'revise_paste') textToSpeak = `Paste your ${content[selectedType!]?.title.toLowerCase() || 'paragraph'} below.`;
            
            if (textToSpeak) {
                speak(textToSpeak);
                lastSpokenStep.current = step;
            }
        }
    }, [step, autoAudio, selectedType]);

    useEffect(() => {
        setStep(initialStep);
        if (initialSelectedType) setSelectedType(initialSelectedType);
    }, [initialStep, initialSelectedType]);

    useEffect(() => {
        if (selectedType && essayDraft && essayDraft.parts[selectedType]) {
            setPasteText(essayDraft.parts[selectedType] || '');
        }
    }, [selectedType, essayDraft]);

    const handleGoogleDriveUpload = async () => {
        try {
            setImportError(null);
            setIsImporting(true);
            const doc = await importFromGoogleDocs();
            if (doc && doc.content) {
                onResetEssayDraft();
                setPasteText(doc.content);
                setStep('revise_parts_selection');
            }
        } catch (err: any) {
            if (err.message !== "Selection cancelled.") {
                console.error("Google Drive import error:", err);
                setImportError(`Failed to import from Google Drive: ${err.message}`);
            }
        } finally {
            setIsImporting(false);
        }
    };

    // Auto-resize paste textarea with a scrolling limit
    useEffect(() => {
        if (step === 'entry') {
            setPasteText('');
            setSelectedType(null);
        }
        if (step === 'revise_paste' && textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const newHeight = Math.min(window.innerHeight * 0.5, textareaRef.current.scrollHeight);
            textareaRef.current.style.height = `${Math.max(192, newHeight)}px`;
        }
        if (step === 'revise_paste_full' && fullTextareaRef.current) {
            fullTextareaRef.current.style.height = 'auto';
            const newHeight = Math.min(window.innerHeight * 0.5, fullTextareaRef.current.scrollHeight);
            fullTextareaRef.current.style.height = `${Math.max(300, newHeight)}px`;
        }
    }, [pasteText, step]);

    const handleTogglePart = (type: ParagraphType) => {
        const newParts = new Set(selectedParts);
        if (newParts.has(type)) {
            newParts.delete(type);
            setFullEssayChecked(false);
        } else {
            newParts.add(type);
            if (allParts.every(p => newParts.has(p))) {
                setFullEssayChecked(true);
            }
        }
        setSelectedParts(newParts);
    };

    const handleToggleFullEssay = (checked: boolean) => {
        setFullEssayChecked(checked);
        if (checked) {
            setSelectedParts(new Set(allParts));
        } else {
            setSelectedParts(new Set());
        }
    };

    const handlePartsSelectionNext = () => {
        if (selectedParts.size === 0) return;
        
        if (essayDraft) {
            // If we already have a draft (from saved drafts), we can proceed directly
            const partsToRevise: Partial<Record<ParagraphType, string>> = {};
            selectedParts.forEach(part => {
                partsToRevise[part] = essayDraft.parts[part] || '';
            });
            onStartFullRevision(partsToRevise);
        } else if (pasteText) {
            // If we have text (from Drive or Paste), we need to label it
            const paras = pasteText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
            setDetectedParagraphs(paras);
            
            // Initial guess for labels
            const initialLabels: Record<number, ParagraphType | 'none'> = {};
            const sortedSelectedParts = allParts.filter(p => selectedParts.has(p));
            
            paras.forEach((_, idx) => {
                if (idx < sortedSelectedParts.length) {
                    initialLabels[idx] = sortedSelectedParts[idx];
                } else {
                    initialLabels[idx] = 'none';
                }
            });
            
            setParagraphLabels(initialLabels);
            setStep('revise_label_paragraphs');
        } else {
            // No text yet, go to paste screen
            setStep('revise_paste_full');
        }
    };

    const handleStartFullRevisionFromLabels = () => {
        const parts: Partial<Record<ParagraphType, string>> = {};
        detectedParagraphs.forEach((text, idx) => {
            const label = paragraphLabels[idx];
            if (label && label !== 'none') {
                parts[label] = (parts[label] ? parts[label] + '\n\n' : '') + text;
            }
        });
        onStartFullRevision(parts);
    };

    const ParagraphButton = ({ type }: { type: ParagraphType }) => (
        <button 
            onClick={() => {
                if (essayDraft?.parts[type]) {
                    onStartRevision(type, essayDraft.parts[type]!);
                } else {
                    onStartWritingPara(type);
                }
            }} 
            className={`p-6 sm:p-8 w-full rounded-xl shadow-md hover:shadow-xl hover:scale-105 transition-all font-black text-lg border-2 flex items-center justify-center text-center h-full ${
                essayDraft?.parts[type] 
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:border-indigo-400' 
                : 'bg-white text-slate-400 border-transparent hover:border-indigo-100'
            }`}
        >
            <div className="flex flex-col items-center gap-2">
                <span>{(content[type]?.title || type).replace(' Paragraph', '')}</span>
                {essayDraft?.parts[type] && (
                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Ready to Revise</span>
                )}
            </div>
        </button>
    );

    if (step === 'revise_source') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
                <div className="bg-white rounded-[2rem] shadow-2xl p-10 max-w-2xl w-full text-center relative">
                    <button onClick={() => { onResetEssayDraft(); setImportError(null); setStep('entry'); }} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                    <h2 className="text-3xl font-black text-indigo-900 mb-8 mt-4">How would you like to start?</h2>
                    {importError && (
                        <div className="mb-6 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-bold flex items-center justify-between gap-3 text-left">
                            <span>{importError}</span>
                            <button onClick={() => setImportError(null)} className="text-red-500 hover:text-red-800 text-xs font-black uppercase flex-shrink-0">Dismiss</button>
                        </div>
                    )}
                    <div className="flex flex-col gap-4">
                        <button 
                            onClick={onViewDrafts} 
                            className="bg-indigo-600 text-white px-8 py-6 rounded-xl hover:bg-indigo-700 transition-all text-xl font-black shadow-lg flex items-center gap-4"
                        >
                            <div className="bg-white/20 p-2 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-19.5 0A2.25 2.25 0 0 0 4.5 15h15a2.25 2.25 0 0 0 2.25-2.25m-19.5 0v.25A2.25 2.25 0 0 0 4.5 17.5h15a2.25 2.25 0 0 0 2.25-2.25v-.25m-19.5 0V12a2.25 2.25 0 0 1 2.25-2.25h15A2.25 2.25 0 0 1 21.75 12v.75m-19.5 0A2.25 2.25 0 0 0 4.5 15h15a2.25 2.25 0 0 0 2.25-2.25m-19.5 0v.25A2.25 2.25 0 0 0 4.5 17.5h15a2.25 2.25 0 0 0 2.25-2.25v-.25" /></svg>
                            </div>
                            Use a saved draft in my browser
                        </button>
                        <button 
                            onClick={handleGoogleDriveUpload} 
                            disabled={isImporting}
                            className="bg-white text-slate-700 border-4 border-slate-100 px-8 py-6 rounded-xl hover:bg-slate-50 transition-all text-xl font-black shadow-md flex items-center gap-4 disabled:opacity-50"
                        >
                            <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className={`w-6 h-6 ${isImporting ? 'animate-spin' : ''}`}><path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" /></svg>
                            </div>
                            {isImporting ? 'Importing...' : 'Upload from Google Drive'}
                        </button>
                        <button 
                            onClick={() => { onResetEssayDraft(); setImportError(null); setPasteText(''); setStep('revise_parts_selection'); }} 
                            className="bg-white text-slate-700 border-4 border-slate-100 px-8 py-6 rounded-xl hover:bg-slate-50 transition-all text-xl font-black shadow-md flex items-center gap-4"
                        >
                            <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.25c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 1.927-.184" /></svg>
                            </div>
                            Paste in your essay
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'revise_parts_selection') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
                <div className="bg-white rounded-[2rem] shadow-2xl p-10 max-w-2xl w-full text-center relative">
                    <button onClick={() => { 
                        // If we are clearing a saved draft choice, go back to source choice
                        // otherwise if we just came from paste, stay in revise_parts_selection sub-flow?
                        // Actually, if they click back from here, they probably want to change the SOURCE.
                        onResetEssayDraft();
                        setPasteText('');
                        setStep('revise_source'); 
                    }} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                    <h2 className="text-3xl font-black text-indigo-900 mb-8 mt-4">What does your draft include?</h2>
                    
                    <div className="flex flex-col gap-4 text-left max-w-md mx-auto mb-10">
                        <label className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl cursor-pointer hover:bg-indigo-100 transition-all border-2 border-transparent has-[:checked]:border-indigo-500">
                            <input 
                                type="checkbox" 
                                checked={fullEssayChecked}
                                onChange={(e) => handleToggleFullEssay(e.target.checked)}
                                className="w-6 h-6 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="text-xl font-black text-indigo-900">Full essay</span>
                        </label>
                        
                        <div className="grid grid-cols-1 gap-3 pl-4 border-l-4 border-indigo-100">
                            {allParts.map(part => (
                                <label key={part} className="flex items-center gap-4 p-3 bg-white rounded-lg cursor-pointer hover:bg-slate-50 transition-all border border-slate-200 has-[:checked]:border-indigo-300">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedParts.has(part)}
                                        onChange={() => handleTogglePart(part)}
                                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="text-lg font-bold text-slate-700">{content[part].title}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={handlePartsSelectionNext}
                        disabled={selectedParts.size === 0}
                        className="bg-indigo-600 text-white px-10 py-5 rounded-xl hover:bg-indigo-700 transition-all text-xl font-black shadow-lg disabled:opacity-50 disabled:cursor-not-allowed w-full"
                    >
                        Next
                    </button>
                </div>
            </div>
        );
    }

    if (step === 'revise_paste_full') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative overflow-y-auto">
                <div className="bg-white rounded-[2rem] shadow-2xl p-10 max-w-4xl w-full text-center relative my-8">
                    <button onClick={() => setStep('revise_parts_selection')} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                    <h2 className="text-3xl font-black text-indigo-900 mb-6 mt-4">Paste your essay below:</h2>
                    <p className="text-slate-500 font-bold mb-6">Make sure there are double spaces between your paragraphs!</p>
                    <textarea 
                        ref={fullTextareaRef}
                        className="w-full p-6 border-2 border-slate-200 rounded-2xl focus:border-indigo-500 outline-none text-lg mb-8 shadow-inner resize-none overflow-y-auto min-h-[300px]" 
                        placeholder="Paste your full essay here..." 
                        value={pasteText} 
                        onChange={(e) => setPasteText(e.target.value)} 
                    />
                    <button 
                        onClick={() => {
                            if (pasteText.trim()) {
                                // Split by double-newlines (allowing for spaces in between) to find individual paragraphs
                                // or if no double-newlines, fall back to single newlines if there are many.
                                let paras = pasteText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
                                if (paras.length === 1 && pasteText.split('\n').length > 3) {
                                    // Heuristic: if they have many single newlines but no double ones, assume single newlines are paragraphs
                                    paras = pasteText.split('\n').filter(p => p.trim().length > 0);
                                }
                                setDetectedParagraphs(paras);
                                
                                const initialLabels: Record<number, ParagraphType | 'none'> = {};
                                const sortedSelectedParts = allParts.filter(p => selectedParts.has(p));
                                paras.forEach((_, idx) => {
                                    if (idx < sortedSelectedParts.length) initialLabels[idx] = sortedSelectedParts[idx];
                                    else initialLabels[idx] = 'none';
                                });
                                setParagraphLabels(initialLabels);
                                setStep('revise_label_paragraphs');
                            }
                        }} 
                        disabled={!pasteText.trim()} 
                        className="bg-indigo-600 text-white px-10 py-5 rounded-xl hover:bg-indigo-700 transition-all text-xl font-black shadow-lg disabled:opacity-50 disabled:cursor-not-allowed w-full"
                    >
                        Next: Label Paragraphs
                    </button>
                </div>
            </div>
        );
    }

    if (step === 'revise_label_paragraphs') {
        return (
            <div className="min-h-screen bg-slate-100 flex flex-col items-center p-4 sm:p-8 overflow-y-auto">
                <div className="max-w-4xl w-full">
                    <div className="bg-white rounded-[2rem] shadow-2xl p-8 sm:p-12 mb-8 relative">
                        <button onClick={() => setStep(pasteText ? 'revise_paste_full' : 'revise_parts_selection')} className="absolute top-6 left-6 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                        <h2 className="text-3xl font-black text-indigo-900 mb-4 mt-6 text-center">Label your paragraphs</h2>
                        <p className="text-slate-500 font-bold mb-10 text-center">We've guessed the labels. Please fix any that are incorrect!</p>
                        
                        <div className="space-y-8">
                            {detectedParagraphs.map((para, idx) => (
                                <div key={idx} className="bg-slate-50 rounded-2xl p-6 border-2 border-slate-100 relative group transition-all hover:border-indigo-200">
                                    <div className="absolute -top-4 left-6 bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-black shadow-md">
                                        Paragraph {idx + 1}
                                    </div>
                                    
                                    <div className="mb-6 pt-2">
                                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">This is the...</label>
                                        <div className="flex flex-wrap gap-2">
                                            {allParts.map(part => (
                                                <button
                                                    key={part}
                                                    onClick={() => setParagraphLabels(prev => ({ ...prev, [idx]: part }))}
                                                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all border-2 ${
                                                        paragraphLabels[idx] === part 
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                                                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                                                    }`}
                                                >
                                                    {content[part].title.replace(' Paragraph', '')}
                                                </button>
                                            ))}
                                            <button
                                                onClick={() => setParagraphLabels(prev => ({ ...prev, [idx]: 'none' }))}
                                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all border-2 ${
                                                    paragraphLabels[idx] === 'none' 
                                                    ? 'bg-slate-600 text-white border-slate-600 shadow-md' 
                                                    : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                                                }`}
                                            >
                                                Ignore
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-white p-4 rounded-xl border border-slate-200 text-slate-700 leading-relaxed italic text-lg">
                                        {para.length > 300 ? para.substring(0, 300) + '...' : para}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 pt-8 border-t border-slate-100">
                            <button 
                                onClick={handleStartFullRevisionFromLabels}
                                className="bg-indigo-600 text-white px-10 py-5 rounded-xl hover:bg-indigo-700 transition-all text-xl font-black shadow-lg w-full"
                            >
                                Confirm Labels
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'revise_select') {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white rounded-lg shadow-xl p-10 max-w-4xl w-full text-center relative">
                    <button onClick={() => { onResetEssayDraft(); setPasteText(''); setStep('entry'); }} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                    <h2 className="text-3xl font-black text-indigo-900 mb-8 mt-4">Which paragraph would you like to revise?</h2>
                    
                    <div className="flex flex-col gap-6 w-full mb-8">
                        <div className="flex justify-center"><div className="w-full sm:w-1/3"><ParagraphButton type="introduction" /></div></div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6"><ParagraphButton type="body1" /><ParagraphButton type="body2" /><ParagraphButton type="body3" /></div>
                        <div className="flex justify-center"><div className="w-full sm:w-1/3"><ParagraphButton type="conclusion" /></div></div>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'revise_paste' && selectedType) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative overflow-y-auto">
                <div className="bg-white rounded-lg shadow-xl p-10 max-w-4xl w-full text-center relative my-8">
                    <button onClick={() => setStep('revise_select')} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back</button>
                    <h2 className="text-2xl font-black text-indigo-900 mb-6">Paste your {content[selectedType].title.toLowerCase()} below:</h2>
                    <textarea 
                        ref={textareaRef}
                        className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-lg mb-6 shadow-inner resize-none overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200" 
                        placeholder="Paste your text here..." 
                        value={pasteText} 
                        onChange={(e) => setPasteText(e.target.value)} 
                    />
                    <button onClick={() => { if (pasteText.trim()) onStartRevision(selectedType, pasteText.trim()); }} disabled={!pasteText.trim()} className="bg-indigo-600 text-white px-10 py-4 rounded-xl hover:bg-indigo-700 transition-all text-xl font-black shadow-lg disabled:opacity-50 disabled:cursor-not-allowed w-full">Start Revision</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
            <div className="bg-white rounded-[2rem] shadow-2xl p-10 max-w-2xl w-full text-center relative overflow-hidden">
                <h1 className="text-4xl font-black text-indigo-900 mb-2 tracking-tight mt-6">Argumentative Essay Builder</h1>
                <p className="text-slate-500 font-bold mb-10">Write, Plan, or Revise?</p>
                
                <div className="flex flex-col gap-4 justify-center mb-10">
                    <button 
                        onClick={() => onNavigate('essay')} 
                        className="bg-indigo-600 text-white px-8 py-5 rounded-xl hover:bg-indigo-700 transition-all text-xl font-black shadow-lg hover:scale-105 active:scale-95 w-full text-left flex items-center gap-4"
                    >
                        <div className="bg-white/20 p-2 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" /></svg>
                        </div>
                        Write a new paragraph. (My thesis statement and outline are ready.)
                    </button>
                    <button 
                        onClick={() => onNavigate('outline')} 
                        className="bg-indigo-50 text-slate-700 border-4 border-indigo-100 px-8 py-5 rounded-xl hover:bg-indigo-100 transition-all text-xl font-black shadow-md w-full text-left flex items-center gap-4"
                    >
                        <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" /></svg>
                        </div>
                        Plan. I need a thesis statement and/or outline.
                    </button>
                    <button 
                        onClick={() => onStartReviseFlow()} 
                        className="bg-white text-slate-700 border-4 border-slate-100 px-8 py-5 rounded-xl hover:bg-slate-50 transition-all text-xl font-black shadow-md hover:border-indigo-100 w-full text-left flex items-center gap-4"
                    >
                        <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>
                        </div>
                        Revise. I have a draft already.
                    </button>
                    <button 
                        onClick={onShowHelp} 
                        className="bg-slate-800 text-white px-8 py-5 rounded-xl hover:bg-slate-900 transition-all text-xl font-black shadow-lg hover:scale-105 active:scale-95 w-full text-left flex items-center gap-4 mt-2"
                    >
                        <div className="bg-white/10 p-2 rounded-lg text-slate-300">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                            </svg>
                        </div>
                        Learn how the app works.
                    </button>
                </div>
                <div className="pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button onClick={onViewOutlines} className="p-4 bg-slate-50 rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200">Saved Outlines</button>
                    <button onClick={onViewDrafts} className="p-4 bg-slate-50 rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200">Saved Drafts</button>
                </div>
            </div>
        </div>
    );
};
export default WelcomeScreen;