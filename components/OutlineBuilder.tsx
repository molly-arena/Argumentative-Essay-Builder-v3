import React, { useState, useEffect, useRef } from 'react';
import { WritingMode, OutlineDraft, OutlineRow, OutlineEvidence } from '../types';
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
    return <textarea {...props} ref={ref} rows={2} className={`resize-none overflow-hidden ${props.className}`} />;
};

const OutlineBuilder: React.FC<OutlineBuilderProps> = ({ onBack, onComplete, onViewDrafts, onViewOutlines }) => {
    const [mode, setMode] = useState<WritingMode | null>(null);
    const [step, setStep] = useState(0); 
    const [topic, setTopic] = useState('');
    const [thesis, setThesis] = useState('');
    const [outlineId, setOutlineId] = useState<number>(0);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [showExitWarning, setShowExitWarning] = useState(false);
    
    // Soft checklist blocking state
    const [hasWarnedChecklist, setHasWarnedChecklist] = useState(false);
    const [showChecklistTooltip, setShowChecklistTooltip] = useState(false);

    const [rows, setRows] = useState<OutlineRow[]>([
        { 
            section: 'Body Paragraph 1', 
            type: 'standard', 
            topic: '', 
            evidenceLines: [
                { cite: '', quote: '' },
                { cite: '', quote: '' }
            ], 
            analysis: '' 
        },
        { 
            section: 'Body Paragraph 2', 
            type: 'standard', 
            topic: '', 
            evidenceLines: [
                { cite: '', quote: '' },
                { cite: '', quote: '' }
            ], 
            analysis: '' 
        },
        { 
            section: 'Body Paragraph 3', 
            type: 'counter', 
            topic: '', 
            evidenceLines: [
                { cite: '', quote: '', isOtherSide: true },
                { cite: '', quote: '', isOtherSide: true }
            ], 
            analysis: '' 
        },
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
    const [showEvidenceAlert, setShowEvidenceAlert] = useState(false);

    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
                return '';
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
            rows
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
            const checkedCount = Object.values(thesisChecks).filter(v => v).length;
            const allChecked = checkedCount === thesisCheckItems.length;
            const someChecked = checkedCount > 0;

            if (someChecked && !allChecked && !hasWarnedChecklist) {
                setHasWarnedChecklist(true);
                setShowChecklistTooltip(true);
                setTimeout(() => setShowChecklistTooltip(false), 4000);
                return;
            }
            
            setShowChecklistTooltip(false);
            setStep(step + 1);
        } else if (step === 2) { 
            const allText = rows.map(r => 
                r.evidenceLines.map(el => el.cite).join(" ")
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

    const handleTopicChange = (rowIndex: number, value: string) => {
        const newRows = [...rows];
        newRows[rowIndex].topic = value;
        setRows(newRows);
        setIsDirty(true);
    };

    const handleEvidenceChange = (rowIndex: number, evidenceIndex: number, field: keyof OutlineEvidence, value: string) => {
        const newRows = [...rows];
        newRows[rowIndex].evidenceLines[evidenceIndex] = {
            ...newRows[rowIndex].evidenceLines[evidenceIndex],
            [field]: value
        };
        setRows(newRows);
        setIsDirty(true);
        setShowEvidenceAlert(false);
    };

    const addEvidenceLine = (rowIndex: number) => {
        const newRows = [...rows];
        newRows[rowIndex].evidenceLines.push({ cite: '', quote: '' });
        setRows(newRows);
        setIsDirty(true);
    };

    const handleAnalysisChange = (rowIndex: number, value: string) => {
        const newRows = [...rows];
        newRows[rowIndex].analysis = value;
        setRows(newRows);
        setIsDirty(true);
    };

    const changeParagraphType = (rowIndex: number, newType: 'standard' | 'mixed' | 'counter' | 'reason') => {
        const newRows = [...rows];
        newRows[rowIndex].type = newType;
        
        // Custom setup for mixed/counter
        if (newType === 'mixed') {
            newRows[rowIndex].evidenceLines = [
                { cite: '', quote: '', isOtherSide: true },
                { cite: '', quote: '' },
                { cite: '', quote: '' }
            ];
        } else if (newType === 'counter') {
            newRows[rowIndex].evidenceLines = [
                { cite: '', quote: '', isOtherSide: true },
                { cite: '', quote: '', isOtherSide: true }
            ];
        } else {
            // Revert to standard count
            newRows[rowIndex].evidenceLines = [
                { cite: '', quote: '' },
                { cite: '', quote: '' }
            ];
        }

        setRows(newRows);
        setIsDirty(true);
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
            <div className={`min-h-screen p-4 flex justify-center items-start pb-20 w-full`}>
                <div className={`${step >= 2 ? 'max-w-[98%]' : 'max-w-3xl'} w-full mt-4 space-y-8 relative`}>
                    <div className="sticky top-0 z-50 bg-slate-100/95 backdrop-blur-sm py-2 rounded-lg border-b border-slate-200 shadow-sm flex justify-between items-center transition-all mb-4 px-4">
                        <button onClick={handleExitClick} className="text-slate-500 font-bold hover:text-slate-700 px-2 py-1 rounded hover:bg-slate-200 transition-colors">← Back to Menu</button>
                        <div className="flex items-center gap-3">
                             <button onClick={onViewOutlines} className="text-sm bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg hover:bg-indigo-100 transition-colors font-medium">View Outlines</button>
                             <button onClick={onViewDrafts} className="text-sm bg-slate-100 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-200 transition-colors font-medium">View Drafts</button>
                             {lastSaved && <span className="text-green-600 text-sm font-bold animate-fadeIn">Saved!</span>}
                             <button onClick={handleManualSave} className="bg-white text-indigo-600 border border-indigo-200 px-4 py-2 rounded-lg font-bold hover:bg-indigo-50 transition-colors shadow-sm">Save Progress</button>
                        </div>
                    </div>

                    <div className={`${step >= 2 ? 'max-w-3xl mx-auto' : ''} bg-white rounded-lg shadow-xl p-8 animate-fadeIn`}>
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Step 1: The Topic</h2>
                        <input type="text" className="w-full border-2 border-slate-300 rounded-lg p-4 text-lg focus:border-indigo-500 outline-none" placeholder="e.g., Should schools require uniforms?" value={topic} onChange={e => { setTopic(e.target.value); setIsDirty(true); }} />
                        {step === 0 && (
                            <div className="mt-6 text-right">
                                <button onClick={handleNext} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-md">Next: Thesis Statement</button>
                            </div>
                        )}
                    </div>

                    {step >= 1 && (
                        <div className={`${step >= 2 ? 'max-w-3xl mx-auto' : ''} bg-white rounded-lg shadow-xl p-8 animate-fadeIn`}>
                            <h2 className="text-2xl font-bold text-slate-800 mb-4">Step 2: Thesis Statement</h2>
                            <textarea className="w-full border-2 border-slate-300 rounded-lg p-4 text-lg focus:border-indigo-500 outline-none h-32 mb-6" placeholder="Your thesis statement..." value={thesis} onChange={e => { setThesis(e.target.value); setIsDirty(true); }} />
                            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 relative">
                                <h4 className="font-bold text-indigo-900 mb-3">Checklist:</h4>
                                <div className="space-y-3">
                                    {thesisCheckItems.map(item => (
                                        <label key={item.key} className="flex items-start gap-3 cursor-pointer group">
                                            <input 
                                                type="checkbox" 
                                                checked={thesisChecks[item.key]} 
                                                onChange={e => { setThesisChecks(prev => ({ ...prev, [item.key]: e.target.checked })); setHasWarnedChecklist(false); }} 
                                                className="w-5 h-5 text-indigo-600 rounded mt-0.5 flex-shrink-0 cursor-pointer" 
                                            />
                                            <span className="text-slate-700 leading-snug group-hover:text-indigo-900 transition-colors">{item.label}</span>
                                        </label>
                                    ))}
                                </div>
                                {showChecklistTooltip && (
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 bg-red-600 text-white text-sm font-bold p-3 rounded shadow-xl z-[60] animate-bounce">
                                        Make sure you did everything on the checklist!
                                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-red-600" />
                                    </div>
                                )}
                            </div>
                            {step === 1 && (
                                <div className="mt-6 text-right">
                                    <button onClick={handleNext} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-md">Next: Outline</button>
                                </div>
                            )}
                        </div>
                    )}

                    {step >= 2 && (
                        <div className="bg-white rounded-[2rem] shadow-2xl p-4 sm:p-10 animate-fadeIn pb-12">
                            <div className="flex justify-between items-end mb-8 border-b-2 border-slate-100 pb-4">
                                <h2 className="text-3xl font-black text-indigo-900 tracking-tight">Step 3: Mini Outline</h2>
                                <span className="text-xs text-slate-500 font-bold uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">* means required</span>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                                {rows.map((row, idx) => {
                                    const isBP3 = idx === 2;
                                    const isCounter = row.type === 'counter';
                                    const isMixed = row.type === 'mixed';
                                    const reasonNumber = idx + 1;
                                    
                                    return (
                                        <div key={idx} className={`bg-white p-6 rounded-2xl border-2 transition-all h-full flex flex-col shadow-sm hover:shadow-md ${isBP3 ? 'border-amber-200' : 'border-indigo-100'}`}>
                                            <div className="flex justify-between items-center mb-6">
                                                <h3 className={`font-black text-lg uppercase tracking-tight ${isBP3 ? 'text-amber-600' : 'text-indigo-700'}`}>{row.section}</h3>
                                                
                                                {!isBP3 ? (
                                                    <div className="flex bg-slate-100 rounded-lg p-1">
                                                        <button 
                                                            onClick={() => changeParagraphType(idx, 'standard')}
                                                            className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-md transition-all ${row.type === 'standard' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                        >
                                                            Standard
                                                        </button>
                                                        <button 
                                                            onClick={() => changeParagraphType(idx, 'mixed')}
                                                            className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-md transition-all ${row.type === 'mixed' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                        >
                                                            Mixed
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex bg-slate-100 rounded-lg p-1">
                                                        <button 
                                                            onClick={() => changeParagraphType(idx, 'reason')}
                                                            className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-md transition-all ${row.type === 'reason' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                        >
                                                            Reason 3
                                                        </button>
                                                        <button 
                                                            onClick={() => changeParagraphType(idx, 'counter')}
                                                            className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-md transition-all ${row.type === 'counter' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                        >
                                                            Counterargument
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mb-8">
                                                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                                                    {isCounter ? "Counterclaim: other people think...*" : `Reason ${reasonNumber}*`}
                                                </label>
                                                <AutoResizeTextarea 
                                                    placeholder={isCounter ? "State the opposing view..." : `Main reason ${reasonNumber}...`}
                                                    className="w-full border-2 border-slate-100 rounded-xl p-4 shadow-inner focus:border-indigo-400 focus:ring-0 transition-all outline-none text-lg font-medium" 
                                                    value={row.topic} 
                                                    onChange={e => handleTopicChange(idx, e.target.value)} 
                                                />
                                            </div>

                                            <div className="space-y-4 mb-8 flex-grow">
                                                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1">Evidence & Citations</label>
                                                {row.evidenceLines.map((ev, evIdx) => {
                                                    const isOtherSide = ev.isOtherSide || isCounter;
                                                    const citeLabel = isOtherSide 
                                                        ? `Cite Text # and Line # for evidence ${evIdx + 1} from the other side*`
                                                        : `Cite Text # and Line # for Evidence ${evIdx + 1}*`;

                                                    return (
                                                        <div key={evIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-100 animate-fadeIn">
                                                            <div className="space-y-2">
                                                                <div>
                                                                    <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">{citeLabel}</label>
                                                                    <AutoResizeTextarea 
                                                                        placeholder="Text 1, line 4..." 
                                                                        className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:border-indigo-300 outline-none shadow-sm" 
                                                                        value={ev.cite} 
                                                                        onChange={e => handleEvidenceChange(idx, evIdx, 'cite', e.target.value)} 
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                
                                                <button 
                                                    onClick={() => addEvidenceLine(idx)}
                                                    className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-black uppercase tracking-widest hover:border-indigo-300 hover:text-indigo-400 transition-all text-[10px] bg-slate-50/50"
                                                >
                                                    + Add more evidence?
                                                </button>
                                            </div>

                                            <div className="mt-auto pt-6 border-t-2 border-slate-50">
                                                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                                                    {isCounter ? "Rebuttal Notes: how is the argument wrong or weak? (optional)" : "Analysis Notes (optional)"}
                                                </label>
                                                <AutoResizeTextarea 
                                                    placeholder="Quick notes about your explanation..." 
                                                    className="w-full border-2 border-slate-100 rounded-xl p-4 shadow-inner focus:border-indigo-400 outline-none transition-all text-base italic" 
                                                    value={row.analysis} 
                                                    onChange={e => handleAnalysisChange(idx, e.target.value)} 
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {showEvidenceAlert && (
                                <div className="bg-red-50 border-2 border-red-100 p-6 rounded-2xl mt-12 text-red-800 font-bold text-center max-w-2xl mx-auto shadow-sm animate-bounce">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                                        <span className="uppercase tracking-widest text-xs font-black">Requirements Check</span>
                                    </div>
                                    Warning: You need evidence from 3 or more texts. <br/> Make sure to cite them: "Text #" or "Source #"
                                </div>
                            )}

                            <div className="mt-16 text-center pb-10 max-w-2xl mx-auto">
                                <button onClick={handleNext} className="bg-indigo-600 text-white px-12 py-5 rounded-[1.5rem] font-black text-xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all hover:scale-105 active:scale-95 w-full">
                                    {showEvidenceAlert ? "I fixed it / Continue anyway" : "Finish Outline"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {showExitWarning && (
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex justify-center items-center z-[100] p-4">
                        <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md p-10 text-center">
                            <h3 className="text-2xl font-black text-indigo-900 mb-2">Unsaved Work</h3>
                            <p className="mb-8 text-slate-600 font-bold">Do you want to save your progress before exiting?</p>
                            <div className="flex flex-col gap-4">
                                <button onClick={() => { saveCurrentState(); onBack(); }} className="bg-indigo-600 text-white py-4 rounded-xl font-black hover:bg-indigo-700 shadow-lg">Save & Exit</button>
                                <button onClick={onBack} className="bg-white border-2 border-slate-200 py-4 rounded-xl font-black hover:bg-slate-50 text-slate-500">Exit Without Saving</button>
                                <button onClick={() => setShowExitWarning(false)} className="text-slate-400 font-bold hover:text-slate-600 text-sm mt-2">Cancel</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OutlineBuilder;