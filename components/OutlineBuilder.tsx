import React, { useState, useEffect, useRef } from 'react';
import { WritingMode, OutlineDraft, OutlineRow, OutlineEvidence } from '../types';
import { saveOutline, formatEssayForExport } from '../services/draftService';
import { speak, stopSpeech, subscribe } from '../services/speechService';
import { SpeakerWaveIcon, GoogleDocsIcon } from './icons';
import { saveTextToGoogleDoc, googleDocUrl } from '../services/googleDocsService';
import OutlineExample from './OutlineExample';

interface OutlineBuilderProps {
    onBack: () => void;
    onComplete: () => void;
    onViewDrafts: () => void;
    onViewOutlines: () => void;
    autoAudio: boolean;
}

const AutoResizeTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { fontSize?: string }> = ({ fontSize, ...props }) => {
    const ref = useRef<HTMLTextAreaElement>(null);
    
    const getFontSizeClass = (size: string) => {
        switch(size) {
            case 'sm': return 'text-lg';
            case 'base': return 'text-xl';
            case 'lg': return 'text-2xl';
            case 'xl': return 'text-3xl';
            default: return 'text-xl';
        }
    };

    useEffect(() => {
        if (ref.current) {
            ref.current.style.height = 'auto';
            ref.current.style.height = (ref.current.scrollHeight + 4) + 'px';
        }
    }, [props.value, fontSize]);

    return <textarea {...props} ref={ref} rows={2} className={`resize-none overflow-hidden min-h-[3.5rem] transition-all duration-200 ${getFontSizeClass(fontSize || 'base')} ${props.className}`} />;
};

const EXAMPLE_INTRO = "First, look at this example outline. Notice how short it is. An outline is a plan, not the essay.";

const OutlineBuilder: React.FC<OutlineBuilderProps> = ({ onBack, onComplete, onViewDrafts, onViewOutlines, autoAudio }) => {
    const [mode, setMode] = useState<WritingMode | null>(null);
    const [step, setStep] = useState(0); 
    const [topic, setTopic] = useState('');
    const [thesis, setThesis] = useState('');
    const [outlineId, setOutlineId] = useState<number>(0);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [showExitWarning, setShowExitWarning] = useState(false);
    // Google Doc this outline is saved to. The first save makes the doc; later saves rewrite the same one.
    const [googleDocId, setGoogleDocId] = useState<string | null>(null);
    const googleDocIdRef = useRef<string | null>(null);
    const [googleStatus, setGoogleStatus] = useState<'idle' | 'saving' | 'error'>('idle');
    const [googleError, setGoogleError] = useState('');
    const [googleSyncedText, setGoogleSyncedText] = useState<string | null>(null); // what the doc held after the last save
    const [googleSyncedParagraphs, setGoogleSyncedParagraphs] = useState(0);       // finished paragraphs at the last save
    const [showBP3Warning, setShowBP3Warning] = useState(false);
    const [showMiniOutline, setShowMiniOutline] = useState(false);
    // The example outline: shown once before the student starts, then on request.
    const [exampleSeen, setExampleSeen] = useState(false);
    const [showExample, setShowExample] = useState(false);
    const [playingText, setPlayingText] = useState<string | null>(null);
    const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
    
    // Drag and Drop state
    const [draggedParaIndex, setDraggedParaIndex] = useState<number | null>(null);
    const [draggedEvidenceIndex, setDraggedEvidenceIndex] = useState<{row: number, ev: number} | null>(null);

    useEffect(() => {
        const savedSize = localStorage.getItem('editorFontSize');
        if (savedSize) setFontSize(savedSize as any);
        
        const unsub = subscribe((playing, text) => setPlayingText(playing ? text : null));
        return unsub;
    }, []);

    useEffect(() => {
        if (autoAudio) {
            let textToSpeak = "";
            if (mode === null) textToSpeak = "How will you plan your essay? Type it here, or on paper.";
            else if (!exampleSeen) textToSpeak = EXAMPLE_INTRO;
            else if (step === 0) textToSpeak = "What is the topic of your essay?";
            else if (step === 1) textToSpeak = "What is your thesis statement? This is the main point of your essay.";
            else if (step === 2) textToSpeak = "Plan your body paragraphs. Add reasons and evidence for each one.";
            
            if (textToSpeak) speak(textToSpeak);
        }
    }, [autoAudio, mode, step, exampleSeen]);

    const handleFontSizeChange = (size: 'sm' | 'base' | 'lg' | 'xl') => {
        setFontSize(size);
        localStorage.setItem('editorFontSize', size);
    };

    const getFontSizeClass = (size: string) => {
        switch(size) {
            case 'sm': return 'text-lg';
            case 'base': return 'text-xl';
            case 'lg': return 'text-2xl';
            case 'xl': return 'text-3xl';
            default: return 'text-xl';
        }
    };

    const getHeadingSizeClass = (size: string) => {
        switch(size) {
            case 'sm': return 'text-2xl';
            case 'base': return 'text-3xl';
            case 'lg': return 'text-4xl';
            case 'xl': return 'text-5xl';
            default: return 'text-3xl';
        }
    };

    const getSubHeadingSizeClass = (size: string) => {
        switch(size) {
            case 'sm': return 'text-2xl';
            case 'base': return 'text-3xl';
            case 'lg': return 'text-4xl';
            case 'xl': return 'text-5xl';
            default: return 'text-3xl';
        }
    };

    const getLabelSizeClass = (size: string) => {
        switch(size) {
            case 'sm': return 'text-sm';
            case 'base': return 'text-base';
            case 'lg': return 'text-lg';
            case 'xl': return 'text-xl';
            default: return 'text-base';
        }
    };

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
        { key: 'revised', label: 'Was it created after you read the sources?' }
    ];

    const [thesisChecks, setThesisChecks] = useState<Record<string, boolean>>({
        answer: false, clear: false, reasons: false, concise: false, revised: false
    });
    const [showEvidenceAlert, setShowEvidenceAlert] = useState(false);

    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Closing the tab or window: keep the work on this computer no matter what, and have the
    // browser ask "Leave site?" when something is unsaved or the Google Doc is out of date.
    // (Browsers only allow their own standard message here, not a custom one.)
    const unloadCheck = useRef<() => boolean>(() => false);
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (unloadCheck.current()) {
                e.preventDefault();
                e.returnValue = '';
                return '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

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
            googleDocId: googleDocIdRef.current || undefined
        };
        saveOutline(outlineToSave);
        setIsDirty(false);
        return currentId;
    };

    const saveStateRef = useRef(saveCurrentState);
    saveStateRef.current = saveCurrentState; // always the newest version, for use after a wait

    const handleManualSave = () => {
        saveCurrentState();
        setLastSaved(new Date());
        setTimeout(() => setLastSaved(null), 2000);
    };

    const buildOutlineText = () => {
        let content = `THESIS STATEMENT:\n${thesis}\n\n`;
        rows.forEach(row => {
            content += `[${row.section}]\nTopic/Reason: ${row.topic}\n`;
            row.evidenceLines.forEach((ev, i) => {
                if (ev.cite) content += `Evidence ${i+1}: ${ev.cite}\n`;
                if (ev.rebuttal) content += `Rebuttal Note: ${ev.rebuttal}\n`;
            });
            if (row.analysis) content += `Notes: ${row.analysis}\n`;
            content += `\n`;
        });
        return content;
    };

    const handleDownload = () => {
        const title = topic || "Essay Outline";
        const content = `${title}\n\n${buildOutlineText()}`;

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_outline.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // A paragraph counts as filled in once it has its topic/reason and two pieces of evidence.
    const completedParagraphs = rows.filter(r => r.topic.trim().length > 0 && r.evidenceLines.filter(ev => ev.cite.trim().length > 0).length >= 2).length;
    const outlineText = buildOutlineText();
    const googleUpToDate = !!googleDocId && googleSyncedText === outlineText;
    // Reminder: a paragraph has been finished since the Google Doc was last saved.
    const googleReminder = googleStatus !== 'saving' && !googleUpToDate && completedParagraphs > googleSyncedParagraphs;

    // Saves the outline to its Google Doc. Must start from a click, because Google's
    // permission pop-up may need to open.
    const saveToGoogleDoc = async () => {
        if (googleStatus === 'saving') return;
        const content = outlineText;
        const paragraphsNow = completedParagraphs;
        setGoogleStatus('saving');
        setGoogleError('');
        try {
            const result = await saveTextToGoogleDoc(topic || "Essay Outline", content, googleDocIdRef.current);
            googleDocIdRef.current = result.documentId;
            setGoogleDocId(result.documentId);
            setGoogleSyncedText(content);
            setGoogleSyncedParagraphs(paragraphsNow);
            setGoogleStatus('idle');
            saveStateRef.current(); // also keeps the doc's ID with the outline saved on this computer
        } catch (error: any) {
            console.error("Google Doc save failed", error);
            setGoogleError("Could not save to Google Doc. Try again.");
            setGoogleStatus('error');
        }
    };

    unloadCheck.current = () => {
        if (mode !== 'type') return false;
        const hasWork = topic.trim().length > 0 || thesis.trim().length > 0 || rows.some(r => r.topic.trim().length > 0 || r.evidenceLines.some(ev => ev.cite.trim().length > 0));
        const unsaved = isDirty;
        if (unsaved && hasWork) saveCurrentState();
        return hasWork && (unsaved || (!!googleDocId && !googleUpToDate));
    };

    const handleNext = () => {
        saveCurrentState();
        // Once the outline has a Google Doc, each Next also updates it.
        if (googleDocIdRef.current && !googleUpToDate) void saveToGoogleDoc();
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
        const isCounterPara = newRows[rowIndex].type === 'counter';
        newRows[rowIndex].evidenceLines.push({ cite: '', quote: '', isOtherSide: isCounterPara });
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
        if (rowIndex === 2 && rows[rowIndex].type === 'counter' && (newType === 'reason' || newType === 'mixed' || newType === 'standard')) {
            setShowBP3Warning(true);
            return;
        }

        const newRows = [...rows];
        newRows[rowIndex].type = newType;
        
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
            newRows[rowIndex].evidenceLines = [
                { cite: '', quote: '' },
                { cite: '', quote: '' }
            ];
        }

        setRows(newRows);
        setIsDirty(true);
    };

    const confirmReason3Switch = () => {
        const newRows = [...rows];
        newRows[2].type = 'mixed';
        newRows[2].evidenceLines = [
            { cite: '', quote: '', isOtherSide: true },
            { cite: '', quote: '' },
            { cite: '', quote: '' }
        ];
        setRows(newRows);
        setIsDirty(true);
        setShowBP3Warning(false);
    };

    const handleExitClick = () => {
        if (isDirty) setShowExitWarning(true);
        else onBack();
    };

    // --- Audio Logic ---
    const handleAudio = (text: string) => {
        if (playingText === text) stopSpeech();
        else speak(text);
    };

    useEffect(() => {
        if (showBP3Warning && autoAudio) {
            handleAudio("Wait! Are you sure? If you choose this option, make sure you write mixed paragraphs that bring up counterarguments and knock them down.");
        }
    }, [showBP3Warning, autoAudio]);

    useEffect(() => {
        if (showExitWarning && autoAudio) {
            handleAudio("Unsaved Work. Do you want to save your progress before exiting?");
        }
    }, [showExitWarning, autoAudio]);

    useEffect(() => {
        if (showEvidenceAlert && autoAudio) {
            handleAudio("Requirements Check. Warning: You need evidence from 3 or more sources. Make sure to cite them: Source #");
        }
    }, [showEvidenceAlert, autoAudio]);

    const LabelWithAudio = ({ text, className = "" }: { text: string, className?: string }) => (
        <div className={`flex items-center gap-2 ${className}`}>
            <span>{text}</span>
            <button 
                onClick={(e) => { e.preventDefault(); handleAudio(text); }}
                className={`transition-colors p-1 rounded-full ${playingText === text ? 'bg-indigo-100 text-indigo-600' : 'text-indigo-300 hover:text-indigo-600 hover:bg-indigo-50'}`}
            >
                <SpeakerWaveIcon className="w-4 h-4" />
            </button>
        </div>
    );

    // --- Drag and Drop Handlers ---
    const handleParaDragStart = (e: React.DragEvent, index: number) => {
        setDraggedParaIndex(index);
    };
    const handleParaDrop = (e: React.DragEvent, index: number) => {
        if (draggedParaIndex === null || draggedParaIndex === index) return;
        const newRows = [...rows];
        const [removed] = newRows.splice(draggedParaIndex, 1);
        newRows.splice(index, 0, removed);
        
        // Renaming body paragraphs to match their new positions
        newRows.forEach((row, i) => {
            row.section = `Body Paragraph ${i + 1}`;
        });

        setRows(newRows);
        setDraggedParaIndex(null);
    };

    const handleEvidenceDragStart = (e: React.DragEvent, rowIdx: number, evIdx: number) => {
        setDraggedEvidenceIndex({row: rowIdx, ev: evIdx});
    };
    const handleEvidenceDrop = (e: React.DragEvent, rowIdx: number, evIdx: number) => {
        if (!draggedEvidenceIndex || draggedEvidenceIndex.row !== rowIdx || draggedEvidenceIndex.ev === evIdx) return;
        const newRows = [...rows];
        const [removed] = newRows[rowIdx].evidenceLines.splice(draggedEvidenceIndex.ev, 1);
        newRows[rowIdx].evidenceLines.splice(evIdx, 0, removed);
        setRows(newRows);
        setDraggedEvidenceIndex(null);
    };

    const MnemonicCircle = ({ mnemonic, isOrange = false }: { mnemonic: string, isOrange?: boolean }) => (
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shadow-sm ${isOrange ? 'bg-orange-500' : 'bg-indigo-600'} text-white`}>
            {mnemonic}
        </div>
    );

    if (!mode) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl p-8 max-w-lg w-full text-center relative">
                    <div className="flex justify-center gap-2 mb-8 -mt-2">
                        <button onClick={onViewOutlines} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Outlines</button>
                        <button onClick={onViewDrafts} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Drafts</button>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-8">
                        <LabelWithAudio text="How do you want to create your outline?" className="justify-center" />
                    </h2>
                    <div className="flex flex-col gap-4">
                        <button onClick={() => setMode('type')} className="bg-indigo-600 text-white px-6 py-4 rounded-lg hover:bg-indigo-700 transition-colors text-xl font-bold">Type it here</button>
                        <button onClick={() => setMode('handwrite')} className="bg-white text-slate-700 border-2 border-slate-300 px-6 py-4 rounded-lg hover:bg-slate-50 transition-colors text-xl font-bold">Hand-write on paper</button>
                    </div>
                    <button onClick={onBack} className="mt-6 text-slate-500 underline">Back</button>
                </div>
            </div>
        );
    }

    if (!exampleSeen) {
        return (
            <div className="fixed inset-0 bg-slate-100 overflow-y-auto">
                <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-xl p-6 sm:p-8 my-8">
                    <h2 className="text-3xl font-black text-slate-800 mb-1">
                        <LabelWithAudio text="First, look at this example outline" />
                    </h2>
                    <p className="text-lg text-slate-600 font-medium mb-6">Notice how short it is. Yours should be this short too.</p>
                    <OutlineExample />
                    <p className="mt-6 text-slate-500 font-medium text-center">You can open this example again at any time with the “See example” button.</p>
                    <div className="mt-4 flex justify-between items-center">
                        <button onClick={() => { stopSpeech(); setMode(null); }} className="text-slate-500 underline">Back</button>
                        <button onClick={() => { stopSpeech(); setExampleSeen(true); }} className="bg-indigo-600 text-white px-8 py-4 rounded-lg font-bold text-xl hover:bg-indigo-700 shadow-md">Got it. Start my outline</button>
                    </div>
                </div>
            </div>
        );
    }

    const exampleButton = (
        <button onClick={() => setShowExample(true)} className="text-sm font-bold bg-amber-100 text-amber-900 border border-amber-300 px-3 py-2 rounded-lg hover:bg-amber-200 transition-colors flex-shrink-0">See example</button>
    );

    const exampleModal = showExample && (
        <div className="fixed inset-0 bg-slate-900/70 flex justify-center items-start z-[150] p-4 overflow-y-auto" onClick={() => setShowExample(false)}>
            <div role="dialog" aria-label="Example outline" className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl p-6 sm:p-8 my-4" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-2xl font-black text-slate-800">Example outline</h3>
                    <button onClick={() => setShowExample(false)} className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-indigo-700">Back to my outline</button>
                </div>
                <OutlineExample />
                <div className="mt-6 text-right">
                    <button onClick={() => setShowExample(false)} className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-indigo-700">Back to my outline</button>
                </div>
            </div>
        </div>
    );

    if (mode === 'handwrite') {
        return (
            <div className="fixed inset-0 bg-slate-100 overflow-y-auto">
                <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-8 relative my-8">
                    <div className="absolute top-4 right-8 flex gap-2 items-center">
                         {exampleButton}
                         <button onClick={onViewOutlines} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Outlines</button>
                         <button onClick={onViewDrafts} className="text-xs font-bold text-slate-500 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 transition-colors">View Drafts</button>
                    </div>
                    <div className="flex justify-between items-center mb-6 mt-6">
                        <h2 className="text-2xl font-bold text-slate-800">
                             <LabelWithAudio text="Outline Guide (Handwriting)" />
                        </h2>
                        <button onClick={onComplete} className="text-indigo-600 font-bold hover:underline">I'm Done</button>
                    </div>
                    <div className="space-y-8">
                        <section className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                            <h3 className="text-xl font-bold text-indigo-800 mb-2"><LabelWithAudio text="1. The Topic" /></h3>
                            <p className="text-lg mb-4">Write down the argumentative topic/question at the top of your paper.</p>
                        </section>
                        <section className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                            <h3 className="text-xl font-bold text-indigo-800 mb-2"><LabelWithAudio text="2. Thesis Statement" /></h3>
                            <p className="text-lg mb-4">Write a thesis statement that answers the question with a <strong>CLAIM</strong> and <strong>2 REASONS</strong>.</p>
                            <div className="bg-white p-4 rounded border border-slate-300">
                                <h4 className="font-bold mb-2">Checklist: A great thesis statement should...</h4>
                                <ul className="list-disc pl-6 space-y-2">
                                    <li>answer the question</li>
                                    <li>take a clear, debatable side (an opinion, not a fact)</li>
                                    <li>include 2 reasons</li>
                                    <li>be concise and well-worded</li>
                                    <li>be created after you read the sources</li>
                                </ul>
                            </div>
                        </section>
                        <section className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                            <h3 className="text-xl font-bold text-indigo-800 mb-2"><LabelWithAudio text="3. Mini Outline Table" /></h3>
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
                {exampleModal}
            </div>
        );
    }

    const hasPopulation = topic.length > 3 || thesis.length > 5 || rows.some(r => r.topic.length > 2);

    return (
        <div ref={scrollContainerRef} className="fixed inset-0 bg-slate-100 overflow-y-auto scroll-smooth">
            <div className={`min-h-screen p-4 flex justify-center items-start pb-20 w-full`}>
                <div className={`${step >= 2 ? 'max-w-[98%]' : 'max-w-3xl'} w-full mt-4 space-y-8 relative`}>
                    <div className={`sticky top-0 z-50 bg-slate-100/95 backdrop-blur-sm py-2 rounded-lg border-b border-slate-200 shadow-sm flex flex-wrap justify-between items-center transition-all mb-4 px-4 gap-x-4 gap-y-2 ${step >= 2 ? 'xl:pr-44' : ''}`}>
                        <button onClick={handleExitClick} className="text-slate-500 font-bold hover:text-slate-700 px-2 py-1 rounded hover:bg-slate-200 transition-colors flex-shrink-0">← Back to Menu</button>
                        
                        {exampleButton}

                        <div className="flex items-center gap-3 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 hidden sm:block">Text Size</span>
                            <div className="flex bg-slate-100 rounded-md p-0.5">
                                <button onClick={() => handleFontSizeChange('sm')} className={`px-2 py-1 text-xs font-bold rounded transition-colors ${fontSize === 'sm' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>S</button>
                                <button onClick={() => handleFontSizeChange('base')} className={`px-2 py-1 text-xs font-bold rounded transition-colors ${fontSize === 'base' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>M</button>
                                <button onClick={() => handleFontSizeChange('lg')} className={`px-2 py-1 text-xs font-bold rounded transition-colors ${fontSize === 'lg' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>L</button>
                                <button onClick={() => handleFontSizeChange('xl')} className={`px-2 py-1 text-xs font-bold rounded transition-colors ${fontSize === 'xl' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>XL</button>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-3 ml-auto">
                             <button onClick={onViewOutlines} className="text-sm bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg hover:bg-indigo-100 transition-colors font-medium hidden md:block">View Outlines</button>
                             <button onClick={onViewDrafts} className="text-sm bg-slate-100 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-200 transition-colors font-medium hidden md:block">View Drafts</button>
                             {lastSaved && <span className="text-green-600 text-sm font-bold animate-fadeIn">Saved!</span>}
                             <button onClick={handleManualSave} className="bg-white text-indigo-600 border border-indigo-200 px-4 py-2 rounded-lg font-bold hover:bg-indigo-50 transition-colors shadow-sm">Save Progress</button>
                             <div className="relative flex items-center gap-2">
                                 <button
                                     onClick={saveToGoogleDoc}
                                     disabled={googleStatus === 'saving'}
                                     className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-colors shadow-sm ${
                                         googleStatus === 'saving' ? 'bg-blue-100 text-blue-400 cursor-wait'
                                         : googleReminder ? 'bg-amber-500 text-white hover:bg-amber-600 ring-4 ring-amber-200 animate-pulse'
                                         : googleUpToDate ? 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
                                         : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                 >
                                     {googleStatus === 'saving'
                                         ? <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                                         : <GoogleDocsIcon className="w-4 h-4" />}
                                     {googleStatus === 'saving' ? 'Saving...' : googleUpToDate ? 'Saved to Google Doc ✓' : 'Save to Google Doc'}
                                 </button>
                                 {googleDocId && (
                                     <a href={googleDocUrl(googleDocId)} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-blue-700 underline hover:text-blue-900 flex-shrink-0">Open Doc</a>
                                 )}
                                 {(googleReminder || googleStatus === 'error') && (
                                     <div role="status" className={`absolute top-full right-0 mt-3 w-64 text-white text-sm font-bold p-3 rounded-2xl shadow-2xl text-center z-[60] ${googleStatus === 'error' ? 'bg-red-600' : 'bg-amber-500'}`}>
                                         <div className={`absolute bottom-full right-10 border-[10px] border-transparent ${googleStatus === 'error' ? 'border-b-red-600' : 'border-b-amber-500'}`} />
                                         {googleStatus === 'error' ? googleError : 'You finished a paragraph. Save it to your Google Doc.'}
                                     </div>
                                 )}
                             </div>
                        </div>
                    </div>

                    <div className={`${step >= 2 ? 'max-w-3xl mx-auto' : ''} bg-white rounded-lg shadow-xl p-8 animate-fadeIn`}>
                        <h2 className={`font-black text-slate-800 mb-4 transition-all duration-200 ${getHeadingSizeClass(fontSize)}`}>
                             <LabelWithAudio text="Step 1: The Topic" />
                        </h2>
                        <AutoResizeTextarea fontSize={fontSize} className="w-full border-2 border-slate-300 rounded-lg p-4 focus:border-indigo-500 outline-none" placeholder="e.g., Should schools require uniforms?" value={topic} onChange={e => { setTopic(e.target.value); setIsDirty(true); }} />
                        {step === 0 && (
                            <div className="mt-6 text-right">
                                <button onClick={handleNext} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors shadow-md">Next: Thesis Statement</button>
                            </div>
                        )}
                    </div>

                    {step >= 1 && (
                        <div className={`${step >= 2 ? 'max-w-3xl mx-auto' : ''} bg-white rounded-lg shadow-xl p-8 animate-fadeIn`}>
                            <h2 className={`font-black text-slate-800 mb-4 transition-all duration-200 ${getHeadingSizeClass(fontSize)}`}>
                                <LabelWithAudio text="Step 2: Thesis Statement" />
                            </h2>
                            <AutoResizeTextarea fontSize={fontSize} className="w-full border-2 border-slate-300 rounded-lg p-4 focus:border-indigo-500 outline-none h-32 mb-6" placeholder="Your thesis statement..." value={thesis} onChange={e => { setThesis(e.target.value); setIsDirty(true); }} />
                            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 relative">
                                <h4 className={`font-black text-indigo-900 mb-3 transition-all duration-200 ${getSubHeadingSizeClass(fontSize)}`}><LabelWithAudio text="Checklist:" /></h4>
                                <div className="space-y-3">
                                    {thesisCheckItems.map(item => (
                                        <label key={item.key} className="flex items-start gap-3 cursor-pointer group">
                                            <input 
                                                type="checkbox" 
                                                checked={thesisChecks[item.key]} 
                                                onChange={e => { setThesisChecks(prev => ({ ...prev, [item.key]: e.target.checked })); setHasWarnedChecklist(false); }} 
                                                className="w-5 h-5 text-indigo-600 rounded mt-0.5 flex-shrink-0 cursor-pointer" 
                                            />
                                            <span className={`text-slate-700 leading-snug group-hover:text-indigo-900 transition-colors font-medium ${getFontSizeClass(fontSize)}`}>{item.label}</span>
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
                                <h2 className={`font-black text-indigo-900 tracking-tight transition-all duration-200 ${getHeadingSizeClass(fontSize)}`}>
                                    <LabelWithAudio text="Step 3: Mini Outline" />
                                </h2>
                                <span className={`text-slate-500 font-bold uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>* means required</span>
                            </div>

                            <div className="mb-10 p-6 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                                <p className={`text-slate-700 font-bold leading-relaxed italic transition-all duration-200 ${getFontSizeClass(fontSize)}`}>
                                    <LabelWithAudio text="Standard body paragraphs focus on evidence for your side, related to one reason. Mixed body paragraphs include evidence for your side AND knock down evidence from the other side, still related to one reason. You may drag evidence or paragraphs around to get the order right." />
                                </p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                                {rows.map((row, idx) => {
                                    const isBP3 = idx === 2;
                                    const isCounterPara = row.type === 'counter';
                                    const isReason3Para = isBP3 && (row.type === 'reason' || row.type === 'mixed');
                                    const isMixed = row.type === 'mixed';
                                    const reasonNumber = idx + 1;
                                    
                                    // BP3 Colors
                                    const cardBorder = isCounterPara ? 'border-orange-200 hover:border-orange-300' : 'border-indigo-100 hover:border-indigo-200';
                                    const headingColor = isCounterPara ? 'text-orange-600' : 'text-indigo-700';
                                    
                                    return (
                                        <div 
                                            key={idx} 
                                            draggable
                                            onDragStart={(e) => handleParaDragStart(e, idx)}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => handleParaDrop(e, idx)}
                                            className={`bg-white p-6 rounded-2xl border-2 transition-all h-full flex flex-col shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing ${cardBorder}`}
                                        >
                                            <div className="flex justify-between items-center mb-6">
                                                <h3 className={`font-black uppercase tracking-tight transition-all duration-200 ${getSubHeadingSizeClass(fontSize)} ${headingColor}`}>
                                                    <LabelWithAudio text={row.section} />
                                                </h3>
                                                
                                                {!isBP3 ? (
                                                    <div className="flex bg-slate-100 rounded-lg p-1">
                                                        <button 
                                                            onClick={() => changeParagraphType(idx, 'standard')}
                                                            className={`px-3 py-1.5 font-black uppercase rounded-md transition-all ${getLabelSizeClass(fontSize)} ${row.type === 'standard' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                        >
                                                            Standard
                                                        </button>
                                                        <button 
                                                            onClick={() => changeParagraphType(idx, 'mixed')}
                                                            className={`px-3 py-1.5 font-black uppercase rounded-md transition-all ${getLabelSizeClass(fontSize)} ${row.type === 'mixed' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                        >
                                                            Mixed
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col gap-1 items-end">
                                                        <div className="flex bg-slate-100 rounded-lg p-1">
                                                            <button 
                                                                onClick={() => changeParagraphType(idx, 'reason')}
                                                                className={`px-3 py-1.5 font-black uppercase rounded-md transition-all ${getLabelSizeClass(fontSize)} ${isReason3Para ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                            >
                                                                Reason 3
                                                            </button>
                                                            <button 
                                                                onClick={() => changeParagraphType(idx, 'counter')}
                                                                className={`px-3 py-1.5 font-black uppercase rounded-md transition-all ${getLabelSizeClass(fontSize)} ${isCounterPara ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                                                            >
                                                                Counterargument
                                                            </button>
                                                        </div>
                                                        {isReason3Para && (
                                                            <div className="flex gap-2">
                                                                <button onClick={() => changeParagraphType(idx, 'mixed')} className={`font-black uppercase px-2 py-0.5 rounded border transition-all ${getLabelSizeClass(fontSize)} ${isMixed ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>Mixed</button>
                                                                <button onClick={() => changeParagraphType(idx, 'standard')} className={`font-black uppercase px-2 py-0.5 rounded border transition-all ${getLabelSizeClass(fontSize)} ${row.type === 'standard' ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}>Standard</button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mb-8">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <MnemonicCircle mnemonic="T" isOrange={isCounterPara} />
                                                    <label className={`block font-black text-slate-500 uppercase tracking-widest transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>
                                                        {isCounterPara ? <LabelWithAudio text="Topic: Counterclaim: Other people think...*" /> : (
                                                            <LabelWithAudio text={`Topic: Reason ${reasonNumber}*`} />
                                                        )}
                                                    </label>
                                                </div>
                                                <AutoResizeTextarea 
                                                    fontSize={fontSize}
                                                    placeholder={isCounterPara ? "State the opposing view..." : `Main reason ${reasonNumber}...get it from your thesis!`}
                                                    className={`w-full border-2 rounded-xl p-4 shadow-inner focus:ring-0 transition-all outline-none font-medium ${isCounterPara ? 'border-orange-50 focus:border-orange-400' : 'border-slate-100 focus:border-indigo-400'}`} 
                                                    value={row.topic} 
                                                    onChange={e => handleTopicChange(idx, e.target.value)} 
                                                />
                                            </div>

                                            <div className="space-y-4 mb-8 flex-grow">
                                                <div className="flex items-center gap-3 mb-1">
                                                    <MnemonicCircle mnemonic="I" isOrange={isCounterPara} />
                                                    <LabelWithAudio text="Important Evidence & Citations" className={`font-black text-slate-500 uppercase tracking-widest transition-all duration-200 ${getLabelSizeClass(fontSize)}`} />
                                                </div>
                                                {row.evidenceLines.map((ev, evIdx) => {
                                                    const isOtherSide = ev.isOtherSide || isCounterPara;
                                                    const isRequired = evIdx === 0;
                                                    const citeLabel = isOtherSide 
                                                        ? `Cite Source # and Line # for evidence ${evIdx + 1} from the other side${isRequired ? '*' : ''}`
                                                        : `Cite Source # and Line # for Evidence ${evIdx + 1}${isRequired ? '*' : ''}`;

                                                    return (
                                                        <div 
                                                            key={evIdx} 
                                                            draggable
                                                            onDragStart={(e) => handleEvidenceDragStart(e, idx, evIdx)}
                                                            onDragOver={(e) => e.preventDefault()}
                                                            onDrop={(e) => handleEvidenceDrop(e, idx, evIdx)}
                                                            className={`p-4 rounded-xl border border-slate-100 animate-fadeIn cursor-grab active:cursor-grabbing ${isOtherSide ? 'bg-orange-50/50' : 'bg-slate-50'}`}
                                                        >
                                                            <div className="space-y-4">
                                                                <div>
                                                                    <LabelWithAudio text={citeLabel} className={`font-black uppercase tracking-widest mb-1 transition-all duration-200 ${getLabelSizeClass(fontSize)} ${isOtherSide ? 'text-orange-600' : 'text-indigo-400'}`} />
                                                                    <AutoResizeTextarea 
                                                                        fontSize={fontSize}
                                                                        placeholder="Source 1, line 4..."
                                                                        className={`w-full border border-slate-200 rounded-lg p-3 focus:outline-none shadow-sm ${isOtherSide ? 'focus:border-orange-300' : 'focus:border-indigo-300'}`} 
                                                                        value={ev.cite} 
                                                                        onChange={e => handleEvidenceChange(idx, evIdx, 'cite', e.target.value)} 
                                                                    />
                                                                </div>
                                                                {isMixed && isOtherSide && (
                                                                    <div className="pt-2 border-t border-orange-100/50">
                                                                         <div className="flex items-center gap-2 mb-1">
                                                                            <MnemonicCircle mnemonic="D" />
                                                                            <LabelWithAudio text={`Detailed Rebuttal Notes: why is evidence ${evIdx+1} wrong?*`} className={`font-black text-indigo-400 uppercase tracking-widest transition-all duration-200 ${getLabelSizeClass(fontSize)}`} />
                                                                         </div>
                                                                         <AutoResizeTextarea 
                                                                            fontSize={fontSize}
                                                                            placeholder="Briefly state why this point is weak..." 
                                                                            className="w-full border border-indigo-100 bg-white rounded-lg p-3 outline-none shadow-sm italic" 
                                                                            value={ev.rebuttal || ''} 
                                                                            onChange={e => handleEvidenceChange(idx, evIdx, 'rebuttal', e.target.value)} 
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                
                                                <button 
                                                    onClick={() => addEvidenceLine(idx)}
                                                    className={`w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-black uppercase tracking-widest hover:border-indigo-300 hover:text-indigo-400 transition-all bg-slate-50/50 ${getLabelSizeClass(fontSize)}`}
                                                >
                                                    + Add more evidence?
                                                </button>
                                            </div>

                                            <div className="mt-auto pt-6 border-t-2 border-slate-50">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <MnemonicCircle mnemonic="D" />
                                                    <label className={`block font-black text-slate-500 uppercase tracking-widest transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>
                                                        {isCounterPara ? <LabelWithAudio text="Detailed Rebuttal Notes: how is the argument wrong or weak? How will you knock down the other side?*" /> : <LabelWithAudio text="Detailed analysis notes (optional)" />}
                                                    </label>
                                                </div>
                                                <AutoResizeTextarea 
                                                    fontSize={fontSize}
                                                    placeholder="Quick notes (doesn't have to be complete sentences)..." 
                                                    className={`w-full border-2 rounded-xl p-4 shadow-inner outline-none transition-all italic ${isCounterPara ? 'border-orange-50 focus:border-orange-400' : 'border-slate-100 focus:border-indigo-400'}`} 
                                                    value={row.analysis} 
                                                    onChange={e => handleAnalysisChange(idx, e.target.value)} 
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Show Mini Outline Section */}
                            <div className="mt-16 flex flex-col items-center">
                                {!showMiniOutline ? (
                                    <button 
                                        onClick={() => setShowMiniOutline(true)}
                                        className={`px-8 py-4 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center gap-3 ${hasPopulation ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
                                        disabled={!hasPopulation}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>
                                        See Your Mini Outline
                                    </button>
                                ) : (
                                    <div className="w-full bg-slate-50 rounded-[2rem] p-8 border-2 border-slate-200 shadow-inner overflow-hidden animate-fadeIn">
                                        <h3 className={`font-black text-slate-800 mb-6 flex justify-between items-center transition-all duration-200 ${getHeadingSizeClass(fontSize)}`}>
                                            <LabelWithAudio text="Your Mini Outline" />
                                            <div className="flex gap-2">
                                                 <button onClick={() => setShowMiniOutline(false)} className={`font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 px-3 py-2 transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>Hide</button>
                                                 <button
                                                    onClick={saveToGoogleDoc}
                                                    disabled={googleStatus === 'saving'}
                                                    className={`flex items-center gap-2 font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow-sm ${getLabelSizeClass(fontSize)} ${googleStatus === 'saving' ? 'bg-blue-100 text-blue-400 cursor-wait' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                                >
                                                    {googleStatus === 'saving' ? (
                                                        <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                                                    ) : (
                                                        <GoogleDocsIcon className="w-4 h-4" />
                                                    )}
                                                    {googleStatus === 'saving' ? 'Saving...' : 'Google Doc'}
                                                </button>
                                                <button
                                                    onClick={handleDownload}
                                                    className={`flex items-center gap-2 font-black uppercase tracking-widest bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-xl transition-all shadow-sm ${getLabelSizeClass(fontSize)}`}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                                                    Download .txt
                                                </button>
                                            </div>
                                        </h3>

                                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-fadeIn">
                                            <div className="p-6 border-b border-slate-100 bg-indigo-50/30">
                                                <div className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-4">
                                                    <span className={`font-black text-indigo-400 uppercase tracking-widest pt-1 transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>Topic:</span>
                                                    <span className={`font-bold text-slate-800 ${getFontSizeClass(fontSize)}`}>{topic || <span className="text-slate-300 italic font-normal">Enter your topic...</span>}</span>
                                                    
                                                    <span className={`font-black text-indigo-400 uppercase tracking-widest pt-1 transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>Thesis:</span>
                                                    <span className={`font-medium text-slate-700 italic ${getFontSizeClass(fontSize)}`}>{thesis || <span className="text-slate-300 italic font-normal">Enter your thesis...</span>}</span>
                                                </div>
                                            </div>

                                            <div className="overflow-x-auto">
                                                <table className="w-full border-collapse text-sm">
                                                    <thead>
                                                        <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                                                            <th className={`p-4 text-left font-black uppercase tracking-widest w-1/4 transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>Section</th>
                                                            <th className={`p-4 text-left font-black uppercase tracking-widest w-1/3 transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>Evidence / Citations</th>
                                                            <th className={`p-4 text-left font-black uppercase tracking-widest transition-all duration-200 ${getLabelSizeClass(fontSize)}`}>Notes</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {rows.map((row, rIdx) => {
                                                            const isCounter = row.type === 'counter';
                                                            return (
                                                                <tr key={rIdx} className={`border-b last:border-0 hover:bg-slate-50/50 transition-colors ${isCounter ? 'border-orange-100' : 'border-slate-50'}`}>
                                                                    <td className="p-4 align-top">
                                                                        <div className={`font-black uppercase mb-1 transition-all duration-200 ${getLabelSizeClass(fontSize)} ${isCounter ? 'text-orange-600' : 'text-indigo-700'}`}>{row.section}</div>
                                                                        <div className={`text-slate-600 font-medium leading-relaxed ${getFontSizeClass(fontSize)}`}>{row.topic || <span className="text-slate-200 italic font-normal">No topic entered</span>}</div>
                                                                    </td>
                                                                    <td className="p-4 align-top">
                                                                        <ul className="space-y-3">
                                                                            {row.evidenceLines.map((ev, eIdx) => (
                                                                                <li key={eIdx} className="flex flex-col gap-1">
                                                                                    <div className="flex items-start gap-2">
                                                                                        <div className={`w-4 h-4 rounded-full flex items-center justify-center font-black mt-1 shrink-0 transition-all duration-200 ${getLabelSizeClass(fontSize)} ${ev.isOtherSide ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>{eIdx + 1}</div>
                                                                                        <span className={`text-slate-700 ${getFontSizeClass(fontSize)}`}>{ev.cite || <span className="text-slate-200 italic">No citation</span>}</span>
                                                                                    </div>
                                                                                    {ev.rebuttal && (
                                                                                        <div className={`ml-6 pl-2 border-l-2 border-orange-100 text-orange-700 italic transition-all duration-200 ${getFontSizeClass(fontSize)}`}>Rebuttal: {ev.rebuttal}</div>
                                                                                    )}
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                    </td>
                                                                    <td className="p-4 align-top">
                                                                        <div className={`text-slate-500 italic leading-relaxed transition-all duration-200 ${getFontSizeClass(fontSize)}`}>{row.analysis || <span className="text-slate-200">No notes</span>}</div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {showEvidenceAlert && (
                                <div className="bg-red-50 border-2 border-red-100 p-6 rounded-2xl mt-12 text-red-800 font-bold text-center max-w-2xl mx-auto shadow-sm animate-bounce">
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                                        <span className="uppercase tracking-widest text-xs font-black">Requirements Check</span>
                                        <button 
                                            onClick={() => handleAudio("Requirements Check. Warning: You need evidence from 3 or more sources. Make sure to cite them: Source #")}
                                            className={`transition-colors p-1 rounded-full ${playingText?.includes("Requirements Check") ? 'bg-red-200 text-red-800' : 'text-red-300 hover:text-red-800 hover:bg-red-100'}`}
                                        >
                                            <SpeakerWaveIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                    Warning: You need evidence from 3 or more sources. <br/> Make sure to cite them: "Source #"
                                </div>
                            )}

                            <div className="mt-16 text-center pb-10 max-w-2xl mx-auto">
                                <button onClick={handleNext} className="bg-indigo-600 text-white px-12 py-5 rounded-[1.5rem] font-black text-xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all hover:scale-105 active:scale-95 w-full">
                                    {showEvidenceAlert ? "I fixed it / Continue anyway" : "Finish Outline & Start Writing"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {exampleModal}

                {showBP3Warning && (
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex justify-center items-center z-[200] p-4">
                         <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md p-10 text-center border-4 border-amber-100">
                             <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10 text-amber-600"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                            </div>
                            <div className="flex items-center justify-center gap-3 mb-4">
                                <h3 className="text-2xl font-black text-slate-900">Wait! Are you sure?</h3>
                                <button 
                                    onClick={() => handleAudio("Wait! Are you sure? If you choose this option, make sure you write mixed paragraphs that bring up counterarguments and knock them down.")}
                                    className={`transition-colors p-2 rounded-full ${playingText?.includes("Wait! Are you sure?") ? 'bg-indigo-100 text-indigo-600' : 'text-indigo-300 hover:text-indigo-600 hover:bg-slate-100'}`}
                                >
                                    <SpeakerWaveIcon className="w-6 h-6" />
                                </button>
                            </div>
                            <p className="mb-8 text-slate-600 font-bold leading-relaxed">
                                If you choose this option, make sure you write "mixed" paragraphs that bring up counterarguments and knock them down.
                            </p>
                            <div className="flex flex-col gap-4">
                                <button onClick={confirmReason3Switch} className="bg-indigo-600 text-white py-4 rounded-xl font-black hover:bg-indigo-700 shadow-lg">Yes, I'll write mixed paragraphs</button>
                                <button onClick={() => setShowBP3Warning(false)} className="bg-white border-2 border-slate-200 py-4 rounded-xl font-black text-slate-500">Wait, go back</button>
                            </div>
                         </div>
                    </div>
                )}

                {showExitWarning && (
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex justify-center items-center z-[100] p-4">
                        <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md p-10 text-center">
                            <div className="flex items-center justify-center gap-3 mb-2">
                                <h3 className="text-2xl font-black text-indigo-900">Unsaved Work</h3>
                                <button 
                                    onClick={() => handleAudio("Unsaved Work. Do you want to save your progress before exiting?")}
                                    className={`transition-colors p-2 rounded-full ${playingText?.includes("Unsaved Work") ? 'bg-indigo-100 text-indigo-600' : 'text-indigo-300 hover:text-indigo-600 hover:bg-slate-100'}`}
                                >
                                    <SpeakerWaveIcon className="w-6 h-6" />
                                </button>
                            </div>
                            <p className="mb-8 text-slate-600 font-bold">Do you want to save your progress before exiting?</p>
                            <div className="flex flex-col gap-4">
                                <button onClick={() => { saveCurrentState(); if (googleDocIdRef.current && !googleUpToDate) void saveToGoogleDoc(); onBack(); }} className="bg-indigo-600 text-white py-4 rounded-xl font-black hover:bg-indigo-700 shadow-lg">Save & Exit</button>
                                <button onClick={onBack} className="bg-white border-2 border-slate-200 py-4 rounded-xl font-black hover:bg-slate-50 text-slate-500">Exit Without Saving</button>
                                <button onClick={() => setShowExitWarning(false)} className="text-slate-400 font-bold hover:text-slate-600 text-sm mt-2">Cancel</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes confetti-fall {
                    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
                    100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
                }
                .animate-confetti { animation: confetti-fall linear forwards; }
                .shake-container { animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both; }
            `}} />
        </div>
    );
};

export default OutlineBuilder;