import React, { useState, useEffect, useCallback, useRef } from 'react';
import GuidancePanel from './components/GuidancePanel';
import DraftPanel from './components/DraftPanel';
import DraftHistoryModal from './components/DraftHistoryModal';
import OutlineHistoryModal from './components/OutlineHistoryModal';
import WelcomeScreen from './components/WelcomeScreen';
import OutlineBuilder from './components/OutlineBuilder';
import { SpeakerWaveIcon } from './components/icons';
import { 
    content, 
    counterArgumentSteps, 
    thirdReasonSteps, 
    mixedBody1Steps, 
    mixedBody2Steps, 
    standardEvidence3Steps, 
    counterEvidence3Steps, 
    mixedStandardEvidence1,
    mixedCounterEvidence1,
    mixedStandardEvidence2,
    mixedCounterEvidence2,
    mixedForceCounterSteps
} from './services/contentService';
import { getSavedDrafts, saveParagraphToDraft, getSavedOutlines, formatEssayForExport } from './services/draftService';
import { exportToGoogleDocs } from './services/googleDocsService';
import { speak, stopSpeech, subscribe, prefetch } from './services/speechService';
import { ParagraphType, Step, EssayDraft, WritingMode, AppView, OutlineDraft } from './types';
import { getSentences, cleanArrows } from './services/textUtils';

const TideBanner: React.FC<{ steps: Step[], currentStepIndex: number, currentParagraphType: ParagraphType | null }> = ({ steps, currentStepIndex, currentParagraphType }) => {
    const currentStep = steps[currentStepIndex];
    if (!currentStep) return null;
    
    const isBody = currentParagraphType?.startsWith('body');
    const isIntro = currentParagraphType === 'introduction';
    
    if (isIntro) {
        const acronymSteps = steps.map((s, idx) => ({ step: s, index: idx })).filter(item => item.step.acronymLetter);
        return (
            <div className="bg-white rounded-lg shadow-sm p-4 flex justify-center items-center gap-8 sm:gap-12 select-none mb-1">
                {acronymSteps.map((item, idx) => {
                    let isActive = item.index === currentStepIndex;
                    if (item.step.acronymLetter === 'B' && currentStep.id.startsWith('bridge')) isActive = true;
                    return (
                        <div key={idx} className="relative group cursor-help" title={item.step.acronymTooltip}>
                            <span 
                                className={`text-4xl font-black transition-all duration-300 block ${isActive ? 'text-indigo-600 scale-125' : 'text-slate-300'}`}
                            >
                                {item.step.acronymLetter}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    }

    if (isBody) {
        const sequence: { letter: string, index: number, id: string, tooltip: string }[] = [];
        
        const tStepIdx = steps.findIndex(s => s.id === 'topic_sentence');
        const i1StepIdx = steps.findIndex(s => s.id === 'evidence1' || s.id === 'evidence_counter_1' || s.id === 'mixed_evidence_choice_1');
        const d1StepIdx = steps.findIndex(s => s.id === 'analyze1' || s.id === 'rebuttal_1');
        const eStepIdx = steps.findIndex(s => s.stepType === 'conclusion');

        sequence.push({ letter: 'T', index: tStepIdx >= 0 ? tStepIdx : 0, id: 'T', tooltip: 'Topic introduction' });
        sequence.push({ letter: 'I', index: i1StepIdx >= 0 ? i1StepIdx : 1, id: 'I1', tooltip: 'Important evidence' });
        sequence.push({ letter: 'D', index: d1StepIdx >= 0 ? d1StepIdx : 2, id: 'D1', tooltip: 'Detailed explanation' });

        const i2Step = steps.find(s => s.id === 'evidence2' || s.id === 'evidence_counter_2' || s.id === 'mixed_evidence_choice_2');
        const d2Step = steps.find(s => s.id === 'analyze2' || s.id === 'rebuttal_2');
        
        if (i2Step && currentStepIndex >= steps.indexOf(i2Step)) {
            sequence.push({ letter: 'I', index: steps.indexOf(i2Step), id: 'I2', tooltip: 'More evidence' });
            if (d2Step) sequence.push({ letter: 'D', index: steps.indexOf(d2Step), id: 'D2', tooltip: 'More explanation' });
        }

        const i3Step = steps.find(s => s.id === 'evidence3' || s.id === 'evidence_counter_3' || s.id === 'check_mixed_evidence_final');
        const d3Step = steps.find(s => s.id === 'analyze3' || s.id === 'rebuttal_3');

        if (i3Step && currentStepIndex >= steps.indexOf(i3Step)) {
            sequence.push({ letter: 'I', index: steps.indexOf(i3Step), id: 'I3', tooltip: 'Third piece of evidence' });
            if (d3Step) sequence.push({ letter: 'D', index: steps.indexOf(d3Step), id: 'D2', tooltip: 'Final explanation' });
        }

        sequence.push({ letter: 'E', index: eStepIdx >= 0 ? eStepIdx : 99, id: 'E', tooltip: 'End of paragraph' });

        return (
            <div className="bg-white rounded-lg shadow-sm p-4 flex justify-center items-center gap-8 sm:gap-12 select-none mb-1">
                {sequence.map((item, idx) => {
                    let isActive = item.index === currentStepIndex;
                    const currId = currentStep.id;

                    if (item.id === 'I1' && currId === 'mixed_evidence_choice_1') isActive = true;
                    if (item.id === 'I2' && currId === 'mixed_evidence_choice_2') isActive = true;
                    if (item.id === 'I3' && currId === 'check_mixed_evidence_final') isActive = true;

                    if (item.letter === 'I' && currId.includes('evidence')) {
                         if (item.id.includes('1') && (currId === 'evidence1' || currId === 'evidence_counter_1')) isActive = true;
                         if (item.id.includes('2') && (currId === 'evidence2' || currId === 'evidence_counter_2')) isActive = true;
                         if (item.id.includes('3') && (currId === 'evidence3' || currId === 'evidence_counter_3')) isActive = true;
                    }
                    if (item.letter === 'D' && (currId.includes('analyze') || currId.includes('rebuttal'))) {
                         if (item.id.includes('1') && (currId === 'analyze1' || currId === 'rebuttal_1')) isActive = true;
                         if (item.id.includes('2') && (currId === 'analyze2' || currId === 'rebuttal_2')) isActive = true;
                         if (item.id.includes('3') && (currId === 'analyze3' || currId === 'rebuttal_3')) isActive = true;
                    }

                    return (
                        <div key={idx} className="relative group cursor-help" title={item.tooltip}>
                            <span 
                                className={`text-4xl font-black transition-all duration-300 block ${isActive ? 'text-indigo-600 scale-125' : 'text-slate-300'}`}
                            >
                                {item.letter}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    }

    const acronymSteps = steps.map((s, idx) => ({ step: s, index: idx })).filter(item => item.step.acronymLetter);
    return (
        <div className="bg-white rounded-lg shadow-sm p-4 flex justify-center items-center gap-8 sm:gap-12 select-none mb-1">
            {acronymSteps.map((item, idx) => (
                <div key={idx} className="relative group cursor-help" title={item.step.acronymTooltip}>
                    <span 
                        className={`text-4xl font-black transition-all duration-300 block ${item.index === currentStepIndex ? 'text-indigo-600 scale-125' : 'text-slate-300'}`}
                    >
                        {item.step.acronymLetter}
                    </span>
                </div>
            ))}
        </div>
    );
}

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<AppView>('welcome');
    const [currentParagraphType, setCurrentParagraphType] = useState<ParagraphType | null>(null);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [draftText, setDraftText] = useState('');
    const [savedDrafts, setSavedDrafts] = useState<EssayDraft[]>([]);
    const [currentEssayId, setCurrentEssayId] = useState<number | null>(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showDraftSelectionModal, setShowDraftSelectionModal] = useState(false);
    const [pendingParagraphType, setPendingParagraphType] = useState<ParagraphType | null>(null);
    const [showDraftOverlapWarning, setShowDraftOverlapWarning] = useState(false);
    const [isRevisionMode, setIsRevisionMode] = useState(false);
    const [paragraphContent, setParagraphContent] = useState<Step[] | null>(null);
    const [autoAudio, setAutoAudio] = useState(false);
    const [showAudioPreference, setShowAudioPreference] = useState(false);
    const [showWritingModeScreen, setShowWritingModeScreen] = useState(false);
    const [writingMode, setWritingMode] = useState<WritingMode>('type');
    const [isCheckingFlow, setIsCheckingFlow] = useState(false);
    const [manualHighlightIndex, setManualHighlightIndex] = useState<number | number[] | null>(null);
    const [manualHighlightRanges, setManualHighlightRanges] = useState<{ start: number; end: number }[] | null>(null);
    const [showOutlineModal, setShowOutlineModal] = useState(false);
    const [savedOutlines, setSavedOutlines] = useState<OutlineDraft[]>([]);
    const [editorFontSize, setEditorFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
    const [flowBlankIndex, setFlowBlankIndex] = useState<number | null>(null);

    const prevStepIdRef = useRef<string | null>(null);

    useEffect(() => { setSavedDrafts(getSavedDrafts()); }, []);

    useEffect(() => {
        const savedSize = localStorage.getItem('editorFontSize');
        if (savedSize) setEditorFontSize(savedSize as any);
    }, []);

    useEffect(() => {
        prefetch("Do you want to hear the directions read out loud?");
        prefetch("How will you write your paragraph?");
    }, []);

    useEffect(() => {
        stopSpeech();
    }, [currentStepIndex, currentParagraphType, currentView]);

    useEffect(() => {
        if (showAudioPreference) {
            speak("Do you want to hear the directions read out loud?");
        }
    }, [showAudioPreference]);

    useEffect(() => {
        if (showWritingModeScreen && autoAudio) {
            speak("How will you write your paragraph?");
        }
    }, [showWritingModeScreen, autoAudio]);

    const resetState = useCallback(() => {
        const cleaned = cleanArrows(draftText);
        setCurrentParagraphType(null);
        setCurrentStepIndex(0);
        setDraftText(cleaned);
        setParagraphContent(null);
        setIsCheckingFlow(false);
        setShowAudioPreference(false);
        setShowWritingModeScreen(false);
        setIsRevisionMode(false);
        setManualHighlightIndex(null);
        setManualHighlightRanges(null);
        setCurrentEssayId(null);
        setFlowBlankIndex(null);
        setPendingParagraphType(null);
        stopSpeech();
    }, [draftText]);

    const handleSaveAndMenu = async () => {
        const cleaned = cleanArrows(draftText);
        if (currentParagraphType && writingMode === 'type') {
            const updatedDrafts = saveParagraphToDraft(currentEssayId, currentParagraphType, cleaned);
            setSavedDrafts(updatedDrafts);

            // Automatically trigger the Google Docs export process
            const draftToExport = updatedDrafts[0]; // saveParagraphToDraft ensures updated is first
            if (draftToExport) {
                const fullExportText = formatEssayForExport(draftToExport);
                exportToGoogleDocs(draftToExport.name, fullExportText).catch(err => {
                    // Suppress noise for user-cancelled popups
                    const errorMsg = typeof err === 'string' ? err : err?.message || '';
                    if (!errorMsg.includes('Popup window closed') && err?.error !== 'popup_closed_by_user') {
                        console.error("Automatic Google Docs export failed:", err);
                    }
                });
            }
        }
        setShowHistoryModal(true);
        resetState();
    };

    const buildFullEssayString = (draft: EssayDraft, activePara: ParagraphType | null, insertArrow: boolean) => {
        const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
        let result = "";
        order.forEach((type) => {
            let contentStr = draft.parts[type] || "";
            const isCurrent = type === activePara;
            
            if (isCurrent && insertArrow) {
                result += (result ? "\n\n" : "") + "➜ " + contentStr;
            } else if (contentStr) {
                result += (result ? "\n\n" : "") + contentStr;
            } else if (isCurrent) {
                result += (result ? "\n\n" : "") + "➜ ";
            }
        });
        return result;
    };

    useEffect(() => {
        const currentStep = paragraphContent?.[currentStepIndex];
        const isFlowStep = currentStep?.id === 'flow_check';
        
        if (prevStepIdRef.current === 'flow_check' && !isFlowStep) {
            setDraftText(cleanArrows(draftText));
        }

        if (isFlowStep && flowBlankIndex !== null) {
            const baseText = cleanArrows(draftText);
            const sentences = getSentences(baseText);
            
            if (flowBlankIndex < sentences.length) {
                const updatedSentences = [...sentences];
                updatedSentences[flowBlankIndex] = `➜ ${updatedSentences[flowBlankIndex]}`;
                setDraftText(updatedSentences.join(''));
            }
        }
        
        prevStepIdRef.current = currentStep?.id || null;
    }, [flowBlankIndex, currentStepIndex, draftText, paragraphContent]);

    const handleParagraphTypeSelection = (type: ParagraphType) => {
        setPendingParagraphType(type);
        const drafts = getSavedDrafts();
        if (drafts.length > 0) {
            setSavedDrafts(drafts);
            setShowDraftSelectionModal(true);
        } else {
            startParagraph(type);
        }
    };

    const handleDraftSelection = (draftId: number | 'new') => {
        if (!pendingParagraphType) return;
        setShowDraftSelectionModal(false);
        if (draftId === 'new') {
            setCurrentEssayId(null);
            startParagraph(pendingParagraphType);
        } else {
            const draft = savedDrafts.find(d => d.id === draftId);
            if (draft) {
                setCurrentEssayId(draftId);
                if (draft.parts[pendingParagraphType]) {
                    setShowDraftOverlapWarning(true);
                } else {
                    setCurrentParagraphType(pendingParagraphType);
                    setShowAudioPreference(true);
                    setDraftText(buildFullEssayString(draft, pendingParagraphType, true));
                }
            }
        }
    };

    const handleReviseDraft = () => {
        setIsRevisionMode(true);
        setShowDraftOverlapWarning(false);
        const draft = savedDrafts.find(d => d.id === currentEssayId);
        if (draft) {
            setCurrentParagraphType(pendingParagraphType);
            setParagraphContent(content[pendingParagraphType!].steps);
            setCurrentStepIndex(-1); // Overview screen
            setWritingMode('type');
            setDraftText(buildFullEssayString(draft, pendingParagraphType, true));
        }
    };

    const handleStartRevision = (type: ParagraphType, text: string) => {
        setDraftText("➜ " + text);
        setCurrentParagraphType(type);
        setParagraphContent(content[type].steps);
        setCurrentStepIndex(-1); // Revision overview screen
        setWritingMode('type');
        setIsRevisionMode(true);
        setCurrentView('essay');
    };

    const startParagraph = (type: ParagraphType) => {
        setCurrentParagraphType(type);
        setShowAudioPreference(true);
        setDraftText('➜ ');
    };

    const handleWritingModeChoice = (mode: WritingMode) => {
        setWritingMode(mode);
        setShowWritingModeScreen(false);
        if (currentParagraphType && !content[currentParagraphType].initialQuestion) {
            setParagraphContent(content[currentParagraphType].steps);
            setCurrentStepIndex(0);
        }
    };

    const proceedWithParaOption = (para: ParagraphType, option: string) => {
        if (para === 'body3') setParagraphContent(option === 'reason' ? thirdReasonSteps : counterArgumentSteps);
        else if (para === 'body1') setParagraphContent(option === 'counter' ? mixedBody1Steps : content.body1.steps);
        else if (para === 'body2') setParagraphContent(option === 'counter' ? mixedBody2Steps : content.body2.steps);
        else setParagraphContent(content[para].steps);
        setCurrentStepIndex(0);
    };

    const handleMixedEvidenceChoice = (choice: 'standard' | 'counter') => {
        if (!paragraphContent || !currentParagraphType) return;
        const currentStepId = paragraphContent[currentStepIndex].id;
        const isFirstChoice = currentStepId === 'mixed_evidence_choice_1';
        const countCounter = paragraphContent.filter(s => s.id.includes('counter')).length;
        const isFirstCounter = countCounter === 0;

        let subSteps: Step[] = [];
        if (choice === 'standard') {
            subSteps = isFirstChoice ? mixedStandardEvidence1 : mixedStandardEvidence2;
        } else {
            subSteps = isFirstCounter ? mixedCounterEvidence1 : mixedCounterEvidence2;
        }
        
        const newContent = [...paragraphContent];
        newContent.splice(currentStepIndex + 1, 0, ...subSteps);
        setParagraphContent(newContent);
        setCurrentStepIndex(currentStepIndex + 1);
    };

    const handleMixedEvidenceFinished = () => {
        setCurrentStepIndex(currentStepIndex + 1);
    };

    const handleAddMoreEvidence = (type: string) => {
        if (!paragraphContent) return;
        const subSteps = type === 'standard' ? standardEvidence3Steps : counterEvidence3Steps;
        const newContent = [...paragraphContent];
        newContent.splice(currentStepIndex, 0, ...subSteps);
        setParagraphContent(newContent);
        setCurrentStepIndex(currentStepIndex); 
    };

    const handleForceCounterDecision = (decision: boolean) => {
        if (!paragraphContent) return;
        if (decision) {
            const newContent = [...paragraphContent];
            newContent.splice(currentStepIndex + 1, 0, ...mixedForceCounterSteps);
            setParagraphContent(newContent);
        }
        setCurrentStepIndex(currentStepIndex + 1);
    };

    const handleJumpToChecking = () => {
        if (!paragraphContent) return;
        const checkIdx = paragraphContent.findIndex(s => s.id === 'capitalization_check');
        if (checkIdx >= 0) {
            setCurrentStepIndex(checkIdx);
            setIsCheckingFlow(true);
        }
    };

    const getHighlightIndices = () => {
        if (manualHighlightIndex !== null) return manualHighlightIndex;
        if (!isRevisionMode) return null;
        
        if (currentStepIndex >= 0 && paragraphContent) {
            const step = paragraphContent[currentStepIndex];
            const sentences = getSentences(draftText);
            if (sentences.length === 0) return null;

            const arrowIdx = sentences.findIndex(s => s.includes('➜'));
            if (arrowIdx === -1) return null;

            let endOfPara = arrowIdx;
            while (endOfPara < sentences.length - 1) {
                const nextS = sentences[endOfPara + 1];
                if (nextS.startsWith('\n\n') || nextS.startsWith('\r\n\r\n')) break;
                endOfPara++;
            }

            const numLocal = endOfPara - arrowIdx + 1;

            if (currentParagraphType === 'introduction') {
                if (step.id === 'hook') return arrowIdx;
                if (step.id === 'thesis') return arrowIdx + numLocal - 1;
                const bridgeIdxs = [];
                for (let i = 1; i < numLocal - 1; i++) bridgeIdxs.push(arrowIdx + i);
                return bridgeIdxs.length ? bridgeIdxs : null;
            }

            if (currentParagraphType === 'conclusion') {
                if (step.id.includes('restate_claim') || step.id === 'restate_thesis') return arrowIdx;
                if (step.id === 'end_with_bang') return arrowIdx + numLocal - 1;
                const reasonIdxs = [];
                for (let i = 1; i < numLocal - 1; i++) reasonIdxs.push(arrowIdx + i);
                return reasonIdxs.length ? reasonIdxs : null;
            }

            if (currentParagraphType?.startsWith('body')) {
                if (step.id === 'topic_sentence') return arrowIdx;
                if (step.id.includes('conclusion')) return arrowIdx + numLocal - 1;
                
                if (step.id.includes('evidence')) {
                    const idxs: number[] = []; 
                    for (let i = 1; i < numLocal - 1; i++) {
                        // Strictly check for quotation marks to determine if a sentence is evidence
                        if (sentences[arrowIdx + i].includes('"')) {
                            idxs.push(arrowIdx + i);
                        }
                    }
                    return idxs.length ? idxs : null;
                }
                
                if (step.stepType === 'analysis' || step.stepType === 'rebuttal') {
                    const idxs: number[] = [];
                    for (let i = 1; i < numLocal - 1; i++) {
                        // Identify analysis/rebuttal sentences by the absence of quotation marks
                        if (!sentences[arrowIdx + i].includes('"')) {
                            idxs.push(arrowIdx + i);
                        }
                    }
                    return idxs.length ? idxs : null;
                }
            }
        }
        return null;
    };

    const NavigationFooter = () => (
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4 w-full max-w-4xl px-4">
            <button 
                onClick={resetState}
                className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm"
            >
                Back to Menu
            </button>
            <button 
                onClick={() => setCurrentView('outline')}
                className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm"
            >
                Outline Builder
            </button>
            <button 
                onClick={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }}
                className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm"
            >
                Saved Outlines
            </button>
            <button 
                onClick={() => setShowHistoryModal(true)}
                className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm"
            >
                Saved Drafts
            </button>
        </div>
    );

    const ParagraphButton = ({ type }: { type: ParagraphType }) => (
        <button 
            onClick={() => handleParagraphTypeSelection(type)} 
            className="p-8 sm:p-10 w-full bg-white rounded-xl shadow-md hover:shadow-xl hover:scale-105 transition-all font-black text-xl text-indigo-700 border-2 border-transparent hover:border-indigo-100 flex items-center justify-center text-center h-full"
        >
            {content[type].title.replace(' Paragraph', '')}
        </button>
    );

    return (
        <div className="flex flex-col h-screen bg-slate-100 overflow-hidden relative">
            <DraftHistoryModal isOpen={showHistoryModal} onClose={() => setShowHistoryModal(false)} drafts={savedDrafts} />
            <OutlineHistoryModal isOpen={showOutlineModal} onClose={() => setShowOutlineModal(false)} outlines={savedOutlines} />
            
            {currentView !== 'welcome' && (
                <div className="fixed top-4 right-4 z-[100] pointer-events-auto">
                    <button 
                        onClick={() => {
                            const next = !autoAudio;
                            setAutoAudio(next);
                            if (!next) stopSpeech();
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black shadow-lg transition-all border ${autoAudio ? 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700' : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50'}`}
                    >
                        <SpeakerWaveIcon className="w-4 h-4" />
                        {autoAudio ? 'STOP READ-ALOUD' : 'START READ-ALOUD'}
                    </button>
                </div>
            )}

            {currentView === 'welcome' && <WelcomeScreen onNavigate={(view) => setCurrentView(view)} onViewDrafts={() => setShowHistoryModal(true)} onViewOutlines={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} onStartRevision={handleStartRevision} />}
            {currentView === 'outline' && <OutlineBuilder onBack={() => setCurrentView('welcome')} onComplete={() => setCurrentView('essay')} onViewDrafts={() => setShowHistoryModal(true)} onViewOutlines={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} />}
            {currentView === 'essay' && (
                <div className="flex-grow flex flex-col h-full overflow-hidden">
                    {!currentParagraphType ? (
                        <div className="flex-grow flex flex-col items-center justify-center p-4 overflow-y-auto">
                            <button onClick={() => setCurrentView('welcome')} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back to Menu</button>
                            <h2 className="text-3xl font-black text-indigo-900 mb-8 mt-8">Which paragraph are you writing?</h2>
                            
                            <div className="flex flex-col gap-6 max-w-4xl w-full mb-12 px-4">
                                {/* Introduction Row */}
                                <div className="flex justify-center">
                                    <div className="w-full sm:w-1/3">
                                        <ParagraphButton type="introduction" />
                                    </div>
                                </div>
                                
                                {/* Body Grid Row */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                    <ParagraphButton type="body1" />
                                    <ParagraphButton type="body2" />
                                    <ParagraphButton type="body3" />
                                </div>

                                {/* Conclusion Row */}
                                <div className="flex justify-center">
                                    <div className="w-full sm:w-1/3">
                                        <ParagraphButton type="conclusion" />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl pb-12 px-4">
                                <button 
                                    onClick={() => setCurrentView('outline')}
                                    className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm"
                                >
                                    Outline Builder
                                </button>
                                <button 
                                    onClick={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }}
                                    className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm"
                                >
                                    Saved Outlines
                                </button>
                                <button 
                                    onClick={() => setShowHistoryModal(true)}
                                    className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm"
                                >
                                    Saved Drafts
                                </button>
                            </div>

                            {showDraftSelectionModal && (
                                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                                    <div className="bg-white p-6 rounded shadow-xl w-full max-sm:max-w-xs">
                                        <h3 className="text-xl font-bold mb-4 text-center text-slate-900">Add to an Existing Draft?</h3>
                                        {savedDrafts.map(d => <button key={d.id} onClick={() => handleDraftSelection(d.id)} className="w-full p-3 mb-2 border-2 border-slate-100 rounded-lg hover:border-indigo-200 hover:bg-slate-50 transition-all text-left font-medium text-slate-700">{d.name}</button>)}
                                        <button onClick={() => handleDraftSelection('new')} className="w-full p-3 border-2 border-indigo-600 text-indigo-600 rounded-lg font-bold hover:bg-indigo-50 transition-all mt-2">Create a New Draft Instead</button>
                                    </div>
                                </div>
                            )}
                            {showDraftOverlapWarning && (
                                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                                    <div className="bg-white p-8 rounded-xl shadow-xl text-center max-w-sm">
                                        <p className="mb-6 text-xl text-slate-700 font-medium leading-relaxed">
                                            You already have a draft for this paragraph. <br/><br/> Do you want to revise it or start a new draft?
                                        </p>
                                        <div className="flex flex-col gap-3">
                                            <button onClick={handleReviseDraft} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md">Revise My Draft</button>
                                            <button onClick={() => handleDraftSelection('new')} className="bg-white text-indigo-600 border-2 border-indigo-100 px-6 py-3 rounded-lg font-bold hover:bg-indigo-50">Start a new draft instead</button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        showAudioPreference ? (
                            <div className="flex-grow flex flex-col items-center justify-center">
                                <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full mx-4">
                                    <p className="mb-8 text-2xl text-slate-700 font-bold leading-relaxed">Do you want to hear the directions read out loud?</p>
                                    <div className="flex gap-4">
                                      <button onClick={() => { stopSpeech(); setAutoAudio(true); setShowAudioPreference(false); setShowWritingModeScreen(true); }} className="flex-1 bg-indigo-600 text-white px-8 py-4 rounded-lg font-bold text-xl hover:bg-indigo-700 shadow-md">Yes</button>
                                      <button onClick={() => { stopSpeech(); setAutoAudio(false); setShowAudioPreference(false); setShowWritingModeScreen(true); }} className="flex-1 border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-lg font-bold text-xl hover:bg-slate-50">No</button>
                                    </div>
                                </div>
                                <NavigationFooter />
                            </div>
                        ) : showWritingModeScreen ? (
                            <div className="flex-grow flex flex-col items-center justify-center">
                                <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full mx-4">
                                    <p className="mb-8 text-2xl text-slate-700 font-bold leading-relaxed">How will you write your paragraph?</p>
                                    <div className="flex gap-4">
                                      <button onClick={() => { stopSpeech(); handleWritingModeChoice('type'); }} className="flex-1 bg-indigo-600 text-white px-8 py-4 rounded-lg font-bold text-xl hover:bg-indigo-700 shadow-md">Type it here</button>
                                      <button onClick={() => { stopSpeech(); handleWritingModeChoice('handwrite'); }} className="flex-1 border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-lg font-bold text-xl hover:bg-slate-50">On paper</button>
                                    </div>
                                </div>
                                <NavigationFooter />
                            </div>
                        ) : !paragraphContent ? (
                            <div className="flex-grow flex flex-col items-center justify-center">
                                <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full mx-4">
                                    <p className="mb-8 text-2xl text-slate-700 font-bold leading-relaxed">{content[currentParagraphType].initialQuestion?.prompt || "Setting up your paragraph..."}</p>
                                    <div className="space-y-4">
                                        {content[currentParagraphType].initialQuestion?.options.map(o => (
                                            <button key={o.key} onClick={() => { stopSpeech(); proceedWithParaOption(currentParagraphType, o.key); }} className="bg-indigo-600 text-white px-8 py-4 rounded-lg w-full font-bold text-lg hover:bg-indigo-700 shadow-md transition-all">
                                                {o.label}
                                            </button>
                                        )) || <p className="text-slate-500">Please wait while we load your tools.</p>}
                                    </div>
                                </div>
                                <NavigationFooter />
                            </div>
                        ) : (
                            <div className="flex-grow flex flex-col h-full overflow-hidden">
                                <TideBanner steps={paragraphContent} currentStepIndex={currentStepIndex} currentParagraphType={currentParagraphType} />
                                <div className="flex-grow flex flex-col md:flex-row h-full overflow-hidden">
                                    <div className="w-full md:w-1/2 overflow-y-auto p-4 border-r bg-white h-full scroll-smooth">
                                        <GuidancePanel 
                                            step={paragraphContent[currentStepIndex] || null} 
                                            paragraphTitle={content[currentParagraphType].title} 
                                            onNextStep={() => setCurrentStepIndex(currentStepIndex + 1)} 
                                            onPreviousStep={() => { if (currentStepIndex > 0) setCurrentStepIndex(currentStepIndex - 1); else if (currentStepIndex === 0 && isRevisionMode) setCurrentStepIndex(-1); else resetState(); }} 
                                            isFirstStep={currentStepIndex === 0} 
                                            isLastStep={currentStepIndex === paragraphContent.length - 1} 
                                            onFinish={handleSaveAndMenu} 
                                            punctuationError={false} 
                                            autoAudio={autoAudio} 
                                            isCheckingFlow={isCheckingFlow} 
                                            onHighlightSentence={setManualHighlightIndex} 
                                            onHighlightRanges={setManualHighlightRanges}
                                            draftText={draftText} 
                                            onForceNextStep={() => setCurrentStepIndex(currentStepIndex + 1)} 
                                            writingMode={writingMode} 
                                            onSetPunctuationError={() => {}} 
                                            isRevisionMode={isRevisionMode} 
                                            onRevisionStepSelect={setCurrentStepIndex} 
                                            revisionSteps={paragraphContent}
                                            fontSize={editorFontSize}
                                            onMixedEvidenceChoice={handleMixedEvidenceChoice}
                                            onMixedEvidenceFinished={handleMixedEvidenceFinished}
                                            onAddMoreEvidence={handleAddMoreEvidence}
                                            onForceCounterDecision={handleForceCounterDecision}
                                            onFlowBlankIndexChange={setFlowBlankIndex}
                                            onJumpToChecking={handleJumpToChecking}
                                        />
                                    </div>
                                    <div className="w-full md:w-1/2 overflow-hidden p-4 bg-slate-200 h-full">
                                        <DraftPanel 
                                            draftText={draftText} 
                                            onDraftChange={setDraftText} 
                                            onStartOver={resetState} 
                                            onViewDrafts={() => setShowHistoryModal(true)} 
                                            onViewOutlines={() => setShowOutlineModal(true)} 
                                            onReportIssue={() => {}} 
                                            onSaveAndMenu={handleSaveAndMenu} 
                                            highlightedSentenceIndexes={getHighlightIndices()} 
                                            highlightedRanges={manualHighlightRanges}
                                            writingMode={writingMode} 
                                            isRevisionMode={isRevisionMode}
                                            onFontSizeChange={setEditorFontSize}
                                            showFlowBlankIndex={flowBlankIndex}
                                        />
                                    </div>
                                </div>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
}
export default App;