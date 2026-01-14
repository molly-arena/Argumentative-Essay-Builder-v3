import React, { useState, useEffect, useRef } from 'react';
import { WritingMode, OutlineDraft, OutlineRow } from '../types';
import { saveOutline } from '../services/draftService';

interface OutlineBuilderProps {
    onBack: () => void;
    onComplete: () => void;
    onViewDrafts: () => void;
    onViewOutlines: () => void;
}

const AutoResizeTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => {
    const ref = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
        if (ref.current) {
            ref.current.style.height = 'auto';
            ref.current.style.height = ref.current.scrollHeight + 'px';
        }
    }, [props.value]);
    return <textarea {...props} ref={ref} rows={3} className={`resize-none overflow-hidden ${props.className}`} />;
};

const OutlineBuilder: React.FC<OutlineBuilderProps> = ({ onBack, onComplete, onViewDrafts, onViewOutlines }) => {
    const [mode, setMode] = useState<WritingMode | null>(null);
    const [step, setStep] = useState(0); 
    const [topic, setTopic] = useState('');
    const [thesis, setThesis] = useState('');
    const [body3Type, setBody3Type] = useState<'counter' | 'reason' | null>(null);
    const [outlineId, setOutlineId] = useState<number>(0);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [showExitWarning, setShowExitWarning] = useState(false);
    
    const [rows, setRows] = useState<OutlineRow[]>([
        { section: 'Body Paragraph 1', claim: '', evidence1: '', citation1: '', evidence2: '', citation2: '', evidence3: '', citation3: '', analysis: '' },
        { section: 'Body Paragraph 2', claim: '', evidence1: '', citation1: '', evidence2: '', citation2: '', evidence3: '', citation3: '', analysis: '' },
        { section: 'Body Paragraph 3', claim: '', evidence1: '', citation1: '', evidence2: '', citation2: '', evidence3: '', citation3: '', analysis: '' },
    ]);

    const thesisCheckItems = [
        { key: 'answer', label: 'Does it answer the question?' },
        { key: 'clear', label: 'Does it take a clear, debatable side (an opinion, not a fact)?' },
        { key: 'reasons', label: 'Does it include 2 reasons?' },
        { key: 'concise', label: 'Is it concise and well-worded?' },
        { key: 'revised', label: 'Was it created after you read the texts?' }
    ];

    const [thesisChecks, setThesisChecks] = useState<Record<string, boolean>>({
        answer: false, clear: false, reasons: false, concise: false, revised: false
    });
    const [showThesisAlert, setShowThesisAlert] = useState(false);
    const [showEvidenceAlert, setShowEvidenceAlert] = useState(false);
    const [showThirdReasonWarning, setShowThirdReasonWarning] = useState(false);

    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Warn before closing tab if there are unsaved changes in the outline
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = ''; // Standard for Chrome/Firefox
                return ''; // Standard for older browsers
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    useEffect(() => {
        if (step > 0 && scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({ top: scrollContainerRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [step]);

    const saveCurrentState = () => {
        let currentId = outlineId;
        if (currentId === 0) {
            currentId = Date.now();
            setOutlineId(currentId);
        }
        const outlineToSave = {
            id: currentId,
            topic: topic || "Untitled Outline",
            thesis,
            rows,
            body3Type: body3Type || undefined
        };
        saveOutline(outlineToSave);
        setIsDirty(false);
        return currentId;
    };

    const handleManualSave = () => {
        saveCurrentState();
        setLastSaved(new Date());
        setTimeout(() => setLastSaved(null), 2000);
    };

    const handleNext = () => {
        saveCurrentState();
        if (step === 1) { 
            const allChecked = thesisCheckItems.every(item => thesisChecks[item.key]);
            if (!allChecked && !showThesisAlert) {
                setShowThesisAlert(true);
                return; 
            }
            setShowThesisAlert(false);
            setStep(step + 1);
        } else if (step === 2) { 
            const allText = rows.map(r => 
                [r.evidence1, r.citation1, r.evidence2, r.citation2, r.evidence3, r.citation3].join(" ")
            ).join(" ");
            
            const foundTexts = new Set();
            for (let i = 1; i <= 20; i++) {
                if (new RegExp(`Text ${i}\\b`, 'i').test(allText) || new RegExp(`Source ${i}\\b`, 'i').test(allText)) {
                    foundTexts.add(i);
                }
            }

            if (foundTexts.size < 3 && !showEvidenceAlert) {
                setShowEvidenceAlert(true);
                return;
            }
            onComplete();
        } else {
            setStep(step + 1);
        }
    };

    const handleRowChange = (index: number, field: keyof OutlineRow, value: string) => {
        const newRows = [...rows];
        newRows[index] = { ...newRows[index], [field]: value };
        setRows(newRows);
        setIsDirty(true);
        setShowEvidenceAlert(false);
    };

    const handleBody3Selection = (type: 'counter' | 'reason') => {
        if (type === 'reason') setShowThirdReasonWarning(true);
        else setBody3Type('counter');
        setIsDirty(true);
    };

    const confirmThirdReason = () => {
        setBody3Type('reason');
        setShowThirdReasonWarning(false);
    };

    const handleExitClick = () => {
        if (isDirty) setShowExitWarning(true);
        else onBack();
    };

    if (!mode) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl p-8 max-w-lg w-full text-center relative">
                    <div className="absolute top-4 right-4 flex gap-2">
                        <button onClick={onViewOutlines} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Outlines</button>
                        <button onClick={onViewDrafts} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Drafts</button>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">How do you want to create your outline?</h2>
                    <div className="flex flex-col gap-4">
                        <button onClick={() => setMode('type')} className="bg-indigo-600 text-white px-6 py-4 rounded-lg hover:bg-indigo-700 transition-colors text-xl font-bold">Type it here</button>
                        <button onClick={() => setMode('handwrite')} className="bg-white text-slate-700 border-2 border-slate-300 px-6 py-4 rounded-lg hover:bg-slate-50 transition-colors text-xl font-bold">Hand-write on paper</button>
                    </div>
                    <button onClick={onBack} className="mt-6 text-slate-500 underline">Back</button>
                </div>
            </div>
        );
    }

    if (mode === 'handwrite') {
        return (
            <div className="fixed inset-0 bg-slate-100 overflow-y-auto">
                <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-8 relative my-8">
                    <div className="absolute top-4 right-8 flex gap-2">
                         <button onClick={onViewOutlines} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Outlines</button>
                         <button onClick={onViewDrafts} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Drafts</button>
                    </div>
                    <div className="flex justify-between items-center mb-6 mt-6">
                        <h2 className="text-2xl font-bold text-slate-800">Outline Guide (Handwriting)</h2>
                        <button onClick={onComplete} className="text-indigo-600 font-bold hover:underline">I'm Done</button>
                    </div>
                    <div className="space-y-8">
                        <section className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                            <h3 className="text-xl font-bold text-indigo-800 mb-2">1. The Topic</h3>
                            <p className="text-lg mb-4">Write down the argumentative topic/question at the top of your paper.</p>
                        </section>
                        <section className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                            <h3 className="text-xl font-bold text-indigo-800 mb-2">2. Thesis Statement</h3>
                            <p className="text-lg mb-4">Write a thesis statement that answers the question with a <strong>CLAIM</strong> and <strong>2 REASONS</strong>.</p>
                            <div className="bg-white p-4 rounded border border-slate-300">
                                <h4 className="font-bold mb-2">Checklist: A great thesis statement should...</h4>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li>answer the question</li>
                                    <li>take a clear, debatable side (an opinion, not a fact)</li>
                                    <li>include 2 reasons</li>
                                    <li>be concise and well-worded</li>
                                    <li>be created after you read the texts</li>
                                </ul>
                            </div>
                        </section>
                        <section className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                            <h3 className="text-xl font-bold text-indigo-800 mb-2">3. Mini Outline Table</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse border border-slate-400">
                                    <thead>
                                        <tr className="bg-slate-200">
                                            <th className="border border-slate-400 p-2 w-1/3">Body Paragraph 1</th>
                                            <th className="border border-slate-400 p-2 w-1/3">Body Paragraph 2</th>
                                            <th className="border border-slate-400 p-2 w-1/3">Body Paragraph 3</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="h-32"><td className="border border-slate-400 p-2 align-top text-sm">2+ pieces of evidence</td><td className="border border-slate-400 p-2 align-top text-sm">2+ pieces of evidence</td><td className="border border-slate-400 p-2 align-top text-sm">2+ pieces of evidence</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </div>
                    <div className="mt-8 flex justify-between">
                        <button onClick={onBack} className="text-slate-500">Back</button>
                        <button onClick={onComplete} className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700">I'm Finished</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div ref={scrollContainerRef} className="fixed inset-0 bg-slate-100 overflow-y-auto scroll-smooth">
            <div className="min-h-screen p-4 flex justify-center items-start pb-20 w-full">
                <div className="max-w-3xl w-full mt-4 space-y-8 relative">
                    <div className="sticky top-0 z-50 bg-slate-100/95 backdrop-blur-sm py-2 rounded-lg border-b border-slate-200 shadow-sm flex justify-between items-center transition-all mb-4">
                        <button onClick={handleExitClick} className="text-slate-500 font-bold hover:text-slate-700 px-2 py-1 rounded hover:bg-slate-200 transition-colors">← Back to Menu</button>
                        <div className="flex items-center gap-3">
                             <button onClick={onViewOutlines} className="text-sm bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg hover:bg-indigo-100 transition-colors font-medium">View Outlines</button>
                             <button onClick={onViewDrafts} className="text-sm bg-slate-100 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-200 transition-colors font-medium">View Drafts</button>
                             {lastSaved && <span className="text-green-600 text-sm font-bold animate-fadeIn">Saved!</span>}
                             <button onClick={handleManualSave} className="bg-white text-indigo-600 border border-indigo-200 px-4 py-2 rounded-lg font-bold hover:bg-indigo-50 transition-colors shadow-sm">Save Progress</button>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-xl p-8 animate-fadeIn">
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Step 1: The Topic</h2>
                        <input type="text" className="w-full border-2 border-slate-300 rounded-lg p-4 text-lg focus:border-indigo-500 outline-none" placeholder="e.g., Should schools require uniforms?" value={topic} onChange={e => { setTopic(e.target.value); setIsDirty(true); }} />
                        {step === 0 && (
                            <div className="mt-6 text-right">
                                <button onClick={handleNext} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-md">Next: Thesis Statement</button>
                            </div>
                        )}
                    </div>

                    {step >= 1 && (
                        <div className="bg-white rounded-lg shadow-xl p-8 animate-fadeIn">
                            <h2 className="text-2xl font-bold text-slate-800 mb-4">Step 2: Thesis Statement</h2>
                            <textarea className="w-full border-2 border-slate-300 rounded-lg p-4 text-lg focus:border-indigo-500 outline-none h-32 mb-6" placeholder="Your thesis statement..." value={thesis} onChange={e => { setThesis(e.target.value); setShowThesisAlert(false); setIsDirty(true); }} />
                            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                                <h4 className="font-bold text-indigo-900 mb-3">Checklist:</h4>
                                <div className="space-y-3">
                                    {thesisCheckItems.map(item => (
                                        <label key={item.key} className="flex items-start gap-3 cursor-pointer group">
                                            <input 
                                                type="checkbox" 
                                                checked={thesisChecks[item.key]} 
                                                onChange={e => setThesisChecks(prev => ({ ...prev, [item.key]: e.target.checked }))} 
                                                className="w-5 h-5 text-indigo-600 rounded mt-0.5 flex-shrink-0 cursor-pointer" 
                                            />
                                            <span className="text-slate-700 leading-snug group-hover:text-indigo-900 transition-colors">{item.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            {showThesisAlert && <p className="text-red-600 font-bold mt-4 text-center">Please check all items before continuing.</p>}
                            {step === 1 && (
                                <div className="mt-6 text-right">
                                    <button onClick={handleNext} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-md">Next: Outline</button>
                                </div>
                            )}
                        </div>
                    )}

                    {step >= 2 && (
                        <div className="bg-white rounded-lg shadow-xl p-8 animate-fadeIn pb-12">
                            <h2 className="text-2xl font-bold text-slate-800 mb-4">Step 3: Mini Outline</h2>
                            <div className="space-y-6">
                                {rows.map((row, idx) => {
                                    if (idx === 2 && !body3Type) {
                                        return (
                                            <div key={idx} className="bg-slate-50 p-6 rounded-lg border border-slate-200 text-center animate-fadeIn">
                                                <h3 className="font-bold text-indigo-700 mb-4 text-xl text-slate-900">Body Paragraph 3</h3>
                                                <div className="flex gap-4 justify-center">
                                                    <button onClick={() => handleBody3Selection('counter')} className="bg-white text-slate-700 border-2 border-slate-300 px-6 py-3 rounded-lg font-bold hover:bg-slate-50">Counterargument</button>
                                                    <button onClick={() => handleBody3Selection('reason')} className="bg-white text-slate-700 border-2 border-slate-300 px-6 py-3 rounded-lg font-bold hover:bg-slate-50">Third Reason</button>
                                                </div>
                                            </div>
                                        );
                                    }
                                    return (
                                        <div key={idx} className="bg-slate-50 p-6 rounded-lg border border-slate-200 shadow-sm">
                                            <div className="flex justify-between items-center mb-2">
                                                <h3 className="font-bold text-indigo-700 text-lg">{row.section}</h3>
                                                {idx === 2 && <button onClick={() => setBody3Type(null)} className="text-xs text-indigo-600 hover:underline">Change Type</button>}
                                            </div>
                                            <div className="mb-4">
                                                <AutoResizeTextarea placeholder="Topic/Claim" className="w-full border border-slate-300 rounded p-3" value={row.claim} onChange={e => handleRowChange(idx, 'claim', e.target.value)} />
                                            </div>
                                            <div className="space-y-3 mb-4">
                                                <div className="flex gap-2">
                                                    <AutoResizeTextarea placeholder="Evidence 1" className="w-[70%] border border-slate-300 rounded p-2 text-sm" value={row.evidence1} onChange={e => handleRowChange(idx, 'evidence1', e.target.value)} />
                                                    <AutoResizeTextarea placeholder="Cite Text # or Source #" className="w-[30%] border border-slate-300 rounded p-2 text-sm" value={row.citation1} onChange={e => handleRowChange(idx, 'citation1', e.target.value)} />
                                                </div>
                                                <div className="flex gap-2">
                                                    <AutoResizeTextarea placeholder="Evidence 2" className="w-[70%] border border-slate-300 rounded p-2 text-sm" value={row.evidence2} onChange={e => handleRowChange(idx, 'evidence2', e.target.value)} />
                                                    <AutoResizeTextarea placeholder="Cite Text # or Source #" className="w-[30%] border border-slate-300 rounded p-2 text-sm" value={row.citation2} onChange={e => handleRowChange(idx, 'citation2', e.target.value)} />
                                                </div>
                                            </div>
                                            <AutoResizeTextarea placeholder="Analysis Notes" className="w-full border border-slate-300 rounded p-3" value={row.analysis} onChange={e => handleRowChange(idx, 'analysis', e.target.value)} />
                                        </div>
                                    );
                                })}
                            </div>
                            {showEvidenceAlert && (
                                <div className="bg-red-50 border border-red-200 p-4 rounded-lg mt-6 text-red-800 font-bold text-center">
                                    Warning: You need evidence from 3 or more texts. <br/> Make sure to cite them: "Text #" or "Source #"
                                </div>
                            )}
                            <div className="mt-8 text-right pb-10">
                                <button onClick={handleNext} className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md">
                                    {showEvidenceAlert ? "I fixed it / Continue anyway" : "Finish Outline"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {showExitWarning && (
                    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[100] p-4">
                        <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 text-center">
                            <h3 className="text-xl font-bold mb-2 text-slate-900">Unsaved Work</h3>
                            <p className="mb-6 text-slate-700">Do you want to save your progress before exiting?</p>
                            <div className="flex flex-col gap-3">
                                <button onClick={() => { saveCurrentState(); onBack(); }} className="bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700">Save & Exit</button>
                                <button onClick={onBack} className="bg-white border-2 border-slate-200 py-3 rounded-lg font-bold hover:bg-slate-50 text-slate-700">Exit Without Saving</button>
                                <button onClick={() => setShowExitWarning(false)} className="text-slate-500 underline text-sm">Cancel</button>
                            </div>
                        </div>
                    </div>
                )}

                {showThirdReasonWarning && (
                    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[100] p-4">
                        <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 text-center">
                            <h3 className="text-xl font-bold mb-4 text-slate-900">Are you sure?</h3>
                            <p className="mb-6 text-slate-700 leading-relaxed">Only choose "Third Reason" if you have been including counterarguments and rebuttals throughout your other body paragraphs.</p>
                            <div className="flex flex-col gap-3">
                                <button onClick={confirmThirdReason} className="bg-indigo-600 text-white py-3 rounded-lg font-bold hover:bg-indigo-700">Yes, I'm sure</button>
                                <button onClick={() => setShowThirdReasonWarning(false)} className="bg-white border border-slate-300 py-3 rounded-lg font-bold hover:bg-slate-50 text-slate-700">Cancel</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OutlineBuilder;