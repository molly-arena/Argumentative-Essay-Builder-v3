import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import GuidancePanel from './components/GuidancePanel';
import DraftPanel from './components/DraftPanel';
import DraftHistoryModal from './components/DraftHistoryModal';
import WritingHistoryModal from './components/WritingHistoryModal';
import OutlineHistoryModal from './components/OutlineHistoryModal';
import WelcomeScreen from './components/WelcomeScreen';
import OutlineBuilder from './components/OutlineBuilder';
import RetrievalPractice from './components/RetrievalPractice';
import HelpPopup from './components/HelpPopup';
import ReportProblemModal, { AppStateSnapshot } from './components/ReportProblemModal';
import { SpeakerWaveIcon } from './components/icons';
import { 
    content, 
    counterArgumentSteps, 
    thirdReasonSteps, 
    mixedBody1Steps, 
    mixedBody2Steps, 
    mixedBody3Steps,
    standardEvidence3Steps, 
    counterEvidence3Steps, 
    mixedStandardEvidence1,
    mixedCounterEvidence1,
    mixedStandardEvidence2,
    mixedCounterEvidence2,
    mixedForceCounterSteps,
    initialCheckingSequence,
    finalCheckingSequence,
    preRevisionCheckStep,
    spacesCheckStep,
    capitalizationCheckStep,
    argumentativeCheckStep,
    flowCheckStep,
    restateBody1Suggestions,
    restateBody2Suggestions,
    restateBody3Suggestions,
    easyModeSteps
} from './services/contentService';
import { getSavedDrafts, saveParagraphToDraft, saveDraftWithPart, getSavedOutlines, formatEssayForExport, renameDraft, archiveDraft, archiveOutline } from './services/draftService';
import { exportToGoogleDocs } from './services/googleDocsService';
import { speak, stopSpeech, subscribe, prefetch } from './services/speechService';
import RecoverWorkModal from './components/RecoverWorkModal';
import { toPlainText } from './services/richText';
import { addWorkVersion, WorkVersion } from './services/workHistory';
import { ParagraphType, Step, EssayDraft, WritingMode, AppView, OutlineDraft, RevisionStats, WritingSnapshot, NextNudge } from './types';
import { getSentences, cleanArrows, calculateRevisionStats, isEvidenceSentence, normalizeQuotes, identifyEvidenceSentences, findMissingSpaceIndices, findCapitalizationIndices, findBrokenQuoteIndices, findNestedDoubleQuoteIndices, findCitationPunctuationErrors, getWordCount, getParagraphCount } from './services/textUtils';
import { getQuestionsForPara, QuizQuestion } from './services/quizService';

// Standard html2canvas declaration
declare const html2canvas: any;

const formatTime = (seconds: number) => {
    const mins = Math.floor(Math.abs(seconds) / 60);
    const secs = Math.abs(seconds) % 60;
    const sign = seconds < 0 ? "-" : "";
    return `${sign}${mins}:${secs.toString().padStart(2, '0')}`;
};

const MinimalTimer: React.FC<{ 
    seconds: number, 
    isRunning: boolean, 
    onTogglePause: () => void, 
    isVisible: boolean,
    mode: 'up' | 'down',
    limitSeconds: number,
    isCollapsed: boolean,
    onToggleCollapse: () => void
}> = ({ seconds, isRunning, onTogglePause, isVisible, mode, limitSeconds, isCollapsed, onToggleCollapse }) => {
    const displaySeconds = mode === 'up' ? seconds : limitSeconds - seconds;
    const isOverTime = mode === 'down' && displaySeconds < 0;
    
    if (!isVisible) return null;

    if (isCollapsed) {
        return (
            <button 
                onClick={(e) => { e.stopPropagation(); onToggleCollapse(); }}
                className={`p-2.5 rounded-xl border-2 transition-all shadow-sm ${isOverTime ? 'border-red-500 bg-red-50 text-red-600 animate-pulse' : 'border-indigo-100 bg-white text-indigo-600 hover:bg-indigo-50'}`}
                title="Show clock"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
            </button>
        );
    }

    return (
        <div 
            onClick={onToggleCollapse}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 transition-all cursor-pointer shadow-sm ${isOverTime ? 'border-red-500 bg-red-50 animate-pulse' : 'border-indigo-100 bg-indigo-50/50 hover:bg-indigo-100'}`}
        >
            <span className={`text-xl font-black font-mono leading-none ${isOverTime ? 'text-red-600' : 'text-indigo-600'}`}>
                {formatTime(displaySeconds)}
            </span>
            <button onClick={(e) => { e.stopPropagation(); onTogglePause(); }} className={`p-1 rounded-full transition-colors ${isRunning ? 'text-indigo-400 hover:text-indigo-600' : 'text-red-500 hover:text-red-700'}`}>
                {isRunning ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M8 5v14l11-7z"/></svg>
                )}
            </button>
        </div>
    );
};

const MnemonicItem: React.FC<{ 
    letter: string, 
    tooltip: string, 
    isActive: boolean, 
    id: string, 
    activeId: string | null, 
    onToggle: (id: string | null) => void,
    forceActive?: boolean,
    activeColor?: string,
    inactiveColor?: string
}> = ({ letter, tooltip, isActive, id, activeId, onToggle, forceActive, activeColor = 'text-indigo-600', inactiveColor = 'text-slate-300' }) => {
    const isPopped = activeId === id;
    
    return (
        <div className="relative group flex items-center justify-center">
            <button 
                onClick={(e) => { e.stopPropagation(); onToggle(isPopped ? null : id); }}
                onMouseEnter={() => onToggle(id)}
                onMouseLeave={() => onToggle(null)}
                className={`text-4xl font-black transition-all duration-300 block focus:outline-none ${isActive || forceActive ? `${activeColor} scale-125` : inactiveColor} ${isPopped ? 'ring-4 ring-indigo-100 rounded-lg px-2' : ''}`}
            >
                {letter}
            </button>
            {isPopped && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-64 bg-slate-800 text-white text-2xl p-5 rounded-2xl shadow-2xl z-[500] animate-fadeIn pointer-events-none text-center font-black leading-tight border-2 border-slate-700">
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-[12px] border-transparent border-b-slate-800" />
                    {tooltip}
                </div>
            )}
        </div>
    );
};

const TideBanner: React.FC<{ 
    steps: Step[], 
    currentStepIndex: number, 
    currentParagraphType: ParagraphType | null,
    isRevisionMode?: boolean,
    hasCompletedPreRevisionChecks?: boolean,
    timerProps: {
        seconds: number,
        isRunning: boolean,
        onTogglePause: () => void,
        isVisible: boolean,
        mode: 'up' | 'down',
        limitSeconds: number,
        isCollapsed: boolean,
        onToggleCollapse: () => void
    },
    bodyParaRevisionType?: 'standard' | 'mixed' | null,
    bp3RevisionType?: 'counter' | 'reason' | null
}> = ({ steps, currentStepIndex, currentParagraphType, isRevisionMode, hasCompletedPreRevisionChecks, timerProps, bodyParaRevisionType, bp3RevisionType }) => {
    const [activeMnemonic, setActiveMnemonic] = useState<string | null>(null);
    const currentStep = steps[currentStepIndex];
    
    useEffect(() => {
        const handler = () => setActiveMnemonic(null);
        window.addEventListener('mousedown', handler);
        return () => window.removeEventListener('mousedown', handler);
    }, []);

    if (!currentStep && currentStepIndex !== -1) return null;
    const isBody = currentParagraphType?.startsWith('body');
    const isIntro = currentParagraphType === 'introduction';

    const handleToggle = (id: string | null) => {
        setActiveMnemonic(id);
    };

    const renderMnemonic = () => {
        // If we are in pre-revision checks, we show the mnemonic but with no highlights
        const isPreCheck = isRevisionMode && !hasCompletedPreRevisionChecks;

        if (isIntro) {
            const acronymSteps = steps.map((s, idx) => ({ step: s, index: idx })).filter(item => item.step.acronymLetter);
            return acronymSteps.map((item, idx) => {
                let isActive = !isPreCheck && item.index === currentStepIndex;
                if (!isPreCheck && item.step.acronymLetter === 'B' && currentStep?.id.startsWith('bridge')) isActive = true;
                return (
                    <MnemonicItem 
                        key={idx} 
                        id={`intro-banner-${idx}`}
                        activeId={activeMnemonic}
                        onToggle={handleToggle}
                        letter={item.step.acronymLetter!} 
                        tooltip={item.step.acronymTooltip!} 
                        isActive={isActive} 
                    />
                );
            });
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

            const isCounterPara = (currentParagraphType === 'body3' && bp3RevisionType === 'counter') || 
                                 ((currentParagraphType === 'body1' || currentParagraphType === 'body2') && bodyParaRevisionType === 'mixed');

            return sequence.map((item, idx) => {
                let isActive = !isPreCheck && item.index === currentStepIndex;
                // "_b" steps are the second sentence of a D part in Easy Mode
                const currId = currentStep?.id?.replace(/_b$/, '');
                if (!isPreCheck && item.id === 'I1' && currId === 'mixed_evidence_choice_1') isActive = true;
                if (!isPreCheck && item.id === 'I2' && currId === 'mixed_evidence_choice_2') isActive = true;
                if (!isPreCheck && item.id === 'I3' && currId === 'check_mixed_evidence_final') isActive = true;
                if (!isPreCheck && item.letter === 'I' && currId?.includes('evidence')) {
                     if (item.id.includes('1') && (currId === 'evidence1' || currId === 'evidence_counter_1')) isActive = true;
                     if (item.id.includes('2') && (currId === 'evidence2' || currId === 'evidence_counter_2')) isActive = true;
                     if (item.id.includes('3') && (currId === 'evidence3' || currId === 'evidence_counter_3')) isActive = true;
                }
                if (!isPreCheck && item.letter === 'D' && (currId?.includes('analyze') || currId?.includes('rebuttal'))) {
                     if (item.id.includes('1') && (currId === 'analyze1' || currId === 'rebuttal_1')) isActive = true;
                     if (item.id.includes('2') && (currId === 'analyze2' || currId === 'rebuttal_2')) isActive = true;
                     if (item.id.includes('3') && (currId === 'analyze3' || currId === 'rebuttal_3')) isActive = true;
                }

                let activeColor = 'text-indigo-600';
                let inactiveColor = 'text-slate-300';

                if (isCounterPara) {
                    if (item.letter === 'T' || item.letter === 'I') {
                        activeColor = 'text-orange-500';
                        inactiveColor = 'text-orange-200';
                    } else if (item.letter === 'D' || item.letter === 'E') {
                        activeColor = 'text-indigo-600';
                        inactiveColor = 'text-indigo-200';
                    }
                }

                return (
                    <MnemonicItem 
                        key={idx} 
                        id={`body-banner-${idx}`}
                        activeId={activeMnemonic}
                        onToggle={handleToggle}
                        letter={item.letter} 
                        tooltip={item.tooltip} 
                        isActive={isActive} 
                        activeColor={activeColor}
                        inactiveColor={inactiveColor}
                    />
                );
            });
        }
        const acronymSteps = steps.map((s, idx) => ({ step: s, index: idx })).filter(item => item.step.acronymLetter);
        return acronymSteps.map((item, idx) => (
            <MnemonicItem 
                key={idx} 
                id={`misc-banner-${idx}`}
                activeId={activeMnemonic}
                onToggle={handleToggle}
                letter={item.step.acronymLetter!} 
                tooltip={item.step.acronymTooltip!} 
                isActive={!isPreCheck && item.index === currentStepIndex} 
            />
        ));
    };
    return (
        <div className="bg-white rounded-lg shadow-sm p-4 flex justify-center items-center gap-8 sm:gap-12 select-none mb-1 relative overflow-visible z-[100]">
            <div className="flex-shrink-0"><MinimalTimer {...timerProps} /></div>
            <div className="flex items-center gap-8 sm:gap-12">{renderMnemonic()}</div>
        </div>
    );
}

const ParagraphReinforcement: React.FC<{ type: ParagraphType }> = ({ type }) => {
    const [activeMnemonic, setActiveMnemonic] = useState<string | null>(null);
    const isIntro = type === 'introduction';
    const isBody = type.startsWith('body');
    const isConclusion = type === 'conclusion';
    
    useEffect(() => {
        const handler = () => setActiveMnemonic(null);
        window.addEventListener('mousedown', handler);
        return () => window.removeEventListener('mousedown', handler);
    }, []);

    const sequence: { letter: string, tooltip: string }[] = [];
    if (isIntro) {
        sequence.push({ letter: 'A', tooltip: 'Attention getter (hook)' });
        sequence.push({ letter: 'B', tooltip: 'Bridge / background' });
        sequence.push({ letter: 'C', tooltip: 'Claim (thesis statement)' });
    } else if (isBody) {
        sequence.push({ letter: 'T', tooltip: 'Topic introduction' });
        sequence.push({ letter: 'I', tooltip: 'Important evidence' });
        sequence.push({ letter: 'D', tooltip: 'Detailed explanation' });
        sequence.push({ letter: 'E', tooltip: 'End of paragraph' });
    } else if (isConclusion) {
        sequence.push({ letter: 'X', tooltip: 'eXplain claim again' });
        sequence.push({ letter: 'Y', tooltip: 'whY it\'s true and important' });
        sequence.push({ letter: 'Z', tooltip: 'Zing them with a lasting thought' });
    }

    return (
        <div className="mb-6 text-center animate-fadeIn">
            <div className="inline-block bg-indigo-50 px-4 py-1 rounded-full text-indigo-500 text-xs font-black uppercase tracking-widest mb-1 border border-indigo-100">Now Writing</div>
            <h1 className="text-3xl font-black text-indigo-900 uppercase tracking-tight leading-none mb-4">{content[type].title}</h1>
            <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Memory Key:</span>
                <div className="flex justify-center items-center gap-8">
                    {sequence.map((item, idx) => (
                        <MnemonicItem 
                            key={idx}
                            id={`reinforce-${idx}`}
                            letter={item.letter}
                            tooltip={item.tooltip}
                            isActive={false}
                            forceActive={true}
                            activeId={activeMnemonic}
                            onToggle={setActiveMnemonic}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

const stepIdToMnemonic: Record<string, string> = {
    'hook': 'A',
    'bridge_background': 'B',
    'bridge_debate': 'B',
    'bridge_counter': 'B',
    'thesis': 'C',
    'topic_sentence': 'T',
    'evidence1': 'I',
    'analyze1': 'D',
    'analyze1_b': 'D',
    'analyze2_b': 'D',
    'rebuttal_2_b': 'D',
    'evidence2': 'I',
    'analyze2': 'D',
    'conclusion_sentence': 'E',
    'restate_claim': 'X',
    'restate_points': 'Y',
    'end_with_bang': 'Z',
    'evidence_counter_1': 'I',
    'rebuttal_1': 'D',
    'evidence_counter_2': 'I',
    'rebuttal_2': 'D',
    'conclusion_sentence_counter': 'E',
    'evidence_counter_mixed': 'I',
    'rebuttal_mixed': 'D',
    'evidence3': 'I',
    'analyze3': 'D'
};

const App: React.FC = () => {
    const [currentView, setCurrentView] = useState<AppView>('welcome');
    const [currentParagraphType, setCurrentParagraphType] = useState<ParagraphType | null>(null);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [completedBridgeParts, setCompletedBridgeParts] = useState<string[]>([]);
    const [draftText, setDraftText] = useState('');
    const [originalTextForRevision, setOriginalTextForRevision] = useState<string>('');
    const [savedDrafts, setSavedDrafts] = useState<EssayDraft[]>([]);
    const [currentEssayId, setCurrentEssayId] = useState<number | null>(null);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showWritingHistoryModal, setShowWritingHistoryModal] = useState(false);
    const [viewingHistoryDraft, setViewingHistoryDraft] = useState<EssayDraft | null>(null);
    const [showReportProblemModal, setShowReportProblemModal] = useState(false);
    const [currentSnapshots, setCurrentSnapshots] = useState<WritingSnapshot[]>([]);
    // Lost-work safety net (see services/workHistory.ts)
    const [showRecoverModal, setShowRecoverModal] = useState(false);
    const [removedTextOffer, setRemovedTextOffer] = useState<string | null>(null);
    const lastDraftRef = useRef<{ text: string; type: ParagraphType | null }>({ text: '', type: null });
    const skipRemovalCheckRef = useRef(false);
    const stepTitleRef = useRef('');
    const [showDraftSelectionModal, setShowDraftSelectionModal] = useState(false);
    const [pendingParagraphType, setPendingParagraphType] = useState<ParagraphType | null>(null);
    // True while writing a missing paragraph that was picked from the Revision Mode paragraph list.
    const [writingFromReviseSelect, setWritingFromReviseSelect] = useState(false);
    const [showDraftOverlapWarning, setShowDraftOverlapWarning] = useState(false);
    const [showDraftNamingModal, setShowDraftNamingModal] = useState(false);
    const [draftNameInput, setDraftNameInput] = useState('');
    const [pendingSaveType, setPendingSaveType] = useState<'save' | 'saveAndMenu' | 'quiz' | null>(null);
    const [isRevisionMode, setIsRevisionMode] = useState(false);
    const [paragraphContent, setParagraphContent] = useState<Step[] | null>(null);
    const [autoAudio, setAutoAudio] = useState(false);
    const [showAudioPreference, setShowAudioPreference] = useState(false);
    const [showPostFinishSummary, setShowPostFinishSummary] = useState(false);
    const [showWritingModeScreen, setShowWritingModeScreen] = useState(false);
    const [writingMode, setWritingMode] = useState<WritingMode>('type');
    const [isEasyMode, setIsEasyMode] = useState(false);
    const [showModeSelection, setShowModeSelection] = useState(false);
    const [showEasyModeConfirm, setShowEasyModeConfirm] = useState(false);
    const [isCheckingFlow, setIsCheckingFlow] = useState(false);
    const [manualHighlightIndex, setManualHighlightIndex] = useState<number | number[] | { yellow?: number[]; blue?: number[] } | null>(null);
    // "Time to click Next?" hint: the guidance panel works it out, the draft panel shows it.
    const [nextNudge, setNextNudge] = useState<NextNudge | null>(null);
    const nextActionRef = useRef<(() => void) | null>(null);
    const [manualHighlightRanges, setManualHighlightRanges] = useState<{ start: number; end: number; type?: string; suggestion?: string }[] | null>(null);
    const [showOutlineModal, setShowOutlineModal] = useState(false);
    const [savedOutlines, setSavedOutlines] = useState<OutlineDraft[]>([]);
    const [editorFontSize, setEditorFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
    const [flowBlankIndex, setFlowBlankIndex] = useState<number | null>(null);
    const [revisedSectionsCount, setRevisedSectionsCount] = useState(0);
    const [visitedRevisionSteps, setVisitedRevisionSteps] = useState<Set<string>>(new Set());
    const [hasCompletedPreRevisionChecks, setHasCompletedPreRevisionChecks] = useState(false);
    const [welcomeInitialStep, setWelcomeInitialStep] = useState<'entry' | 'initial' | 'offer_help' | 'revise_select' | 'revise_paste' | 'revise_parts_selection' | 'revise_source' | 'revise_label_paragraphs' | 'revise_paste_full'>('entry');
    const [currentStatsImage, setCurrentStatsImage] = useState<string | null>(null);
    const [sentenceLabels, setSentenceLabels] = useState<Record<string, number[]>>({});
    const [activeLabelingPart, setActiveLabelingPart] = useState<string | null>(null);
    const [showPartLabels, setShowPartLabels] = useState(true);

    // Revision path states
    const [bodyParaRevisionType, setBodyParaRevisionType] = useState<'standard' | 'mixed' | null>(null);
    const [bp3RevisionType, setBp3RevisionType] = useState<'counter' | 'reason' | null>(null);

    // Body 3 Specific states
    const [showBody3ReasonWarning, setShowBody3ReasonWarning] = useState(false);
    const [showBody3MixChoice, setShowBody3MixChoice] = useState(false);

    // Timer state
    const [timerMode, setTimerMode] = useState<'up' | 'down'>('up');
    const [timerLimitSeconds, setTimerLimitSeconds] = useState<number>(300); 
    const [timerVisible, setTimerVisible] = useState<boolean>(true);
    const [timerSeconds, setTimerSeconds] = useState<number>(0);
    const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
    const [showTimerConfig, setShowTimerConfig] = useState<boolean>(false);
    const [showInactivityModal, setShowInactivityModal] = useState<boolean>(false);
    const [isTimerInitialized, setIsTimerInitialized] = useState<boolean>(false);
    const [timerCollapsed, setTimerCollapsed] = useState(false);
    const [inInitialReviseFlow, setInInitialReviseFlow] = useState(false);

    const lastActivityRef = useRef<number>(Date.now());
    const timerIntervalRef = useRef<number | null>(null);
    const statsContainerRef = useRef<HTMLDivElement>(null);
    // Result of the automatic Google Doc export, shown on screen (pop-ups and new tabs can be blocked).
    const [exportNotice, setExportNotice] = useState<{ kind: 'working' | 'done' | 'error'; name: string; url?: string; message?: string } | null>(null);
    const [revisionPhase, setRevisionPhase] = useState<'checking' | 'menu' | 'audio_prompt' | 'audio_playing' | 'another_para_prompt' | 'post_checks' | null>(null);
    const [essayDraft, setEssayDraft] = useState<EssayDraft | null>(null);
    
    // Quiz state
    const [quizPending, setQuizPending] = useState(false);
    const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
    const [showPerformanceSummary, setShowPerformanceSummary] = useState(false);
    const [showHelpPopup, setShowHelpPopup] = useState(false);

    const prevStepIdRef = useRef<string | null>(null);

    // ── Report-a-problem state snapshot ───────────────────────────────────────
    const reportAppState = useMemo((): AppStateSnapshot => {
        const step = paragraphContent?.[currentStepIndex];
        const subScreenMap: [boolean, string][] = [
            [showAudioPreference, 'Audio Preference'],
            [showTimerConfig, 'Timer Config'],
            [showWritingModeScreen, 'Writing Mode Selection'],
            [showModeSelection, 'Mode Selection'],
            [showPostFinishSummary, 'Post-Finish Summary'],
            [showBody3ReasonWarning, 'Body 3 Type Warning'],
            [showBody3MixChoice, 'Body 3 Mix Choice'],
        ];
        let subScreen = '';
        if (currentView === 'welcome') {
            const labels: Record<string, string> = {
                entry: 'Entry', initial: 'Start Menu', offer_help: 'Help Offer',
                revise_select: 'Revision: Select Essay', revise_paste: 'Revision: Paste Essay',
                revise_parts_selection: 'Revision: Select Parts', revise_source: 'Revision: Paragraph Source',
                revise_label_paragraphs: 'Revision: Label Paragraphs', revise_paste_full: 'Revision: Paste Full',
            };
            subScreen = labels[welcomeInitialStep] ?? welcomeInitialStep;
        } else if (currentView === 'essay') {
            const found = subScreenMap.find(([flag]) => flag);
            if (found) {
                subScreen = found[1];
            } else if (!currentParagraphType) {
                subScreen = 'Paragraph Selector';
            } else if (!paragraphContent) {
                subScreen = 'Paragraph Initial Question';
            } else if (revisionPhase) {
                subScreen = `Revision phase: ${revisionPhase}`;
            }
        }
        const text = cleanArrows(draftText);
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        return {
            view: currentView,
            paragraphType: currentParagraphType,
            stepIndex: currentStepIndex,
            stepTitle: step?.title ?? '',
            isRevisionMode,
            revisionPhase: revisionPhase ?? null,
            subScreen,
            draftTextPreview: text.length > 200 ? text.substring(0, 200) + '…' : text,
            wordCount: words,
        };
    }, [currentView, welcomeInitialStep, currentParagraphType, paragraphContent, currentStepIndex,
        isRevisionMode, revisionPhase, draftText, showAudioPreference, showTimerConfig,
        showWritingModeScreen, showPostFinishSummary, showBody3ReasonWarning, showBody3MixChoice]);
    // ─────────────────────────────────────────────────────────────────────────

    useEffect(() => { setSavedDrafts(getSavedDrafts()); }, []);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            const hasActualText = draftText.replace(/➜\s?/g, '').trim().length > 0;
            if (currentParagraphType && hasActualText) {
                e.preventDefault();
                e.returnValue = ''; 
                return ''; 
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [currentParagraphType, draftText]);

    useEffect(() => {
        const savedSize = localStorage.getItem('editorFontSize');
        if (savedSize) setEditorFontSize(savedSize as any);
    }, []);

    useEffect(() => {
        prefetch("Do you want to hear the directions read out loud?");
        prefetch("How will you write your paragraph?");
    }, []);

    useEffect(() => { stopSpeech(); }, [currentStepIndex, currentParagraphType, currentView]);
    useEffect(() => { setCompletedBridgeParts([]); }, [currentParagraphType]);

    const prevSentencesRef = useRef<string[]>([]);
    // Set when a placeholder sentence is inserted and its labels were already moved by
    // handleLabelSentence, so the automatic shift below must not move them a second time.
    const labelsAlreadyShiftedRef = useRef(false);
    useEffect(() => {
        const newSentences = getSentences(draftText);
        const oldSentences = prevSentencesRef.current;
        const skipShift = labelsAlreadyShiftedRef.current;
        labelsAlreadyShiftedRef.current = false;

        if (!skipShift && oldSentences.length > 0 && newSentences.length !== oldSentences.length) {
            setSentenceLabels(prev => {
                const next = { ...prev };
                const diff = newSentences.length - oldSentences.length;
                
                let firstDiffIdx = 0;
                while (firstDiffIdx < oldSentences.length && firstDiffIdx < newSentences.length && oldSentences[firstDiffIdx] === newSentences[firstDiffIdx]) {
                    firstDiffIdx++;
                }

                for (const partId in next) {
                    let indices = [...next[partId]];
                    if (indices.length === 0) continue;

                    if (diff > 0) {
                        const isCurrentPart = isRevisionMode && currentStepIndex >= 0 && paragraphContent && paragraphContent[currentStepIndex]?.id === partId;
                        
                        // Find the original range
                        const originalMin = Math.min(...next[partId]);
                        const originalMax = Math.max(...next[partId]);

                        // Shift existing indices
                        indices = indices.map(idx => idx >= firstDiffIdx ? idx + diff : idx);
                        
                        // If the change happened adjacent to or inside the part, extend it
                        if (isCurrentPart) {
                            // If the change is at the start, end, or inside the original range
                            // We use originalMax + 1 because firstDiffIdx is the index of the first NEW sentence
                            if (firstDiffIdx >= originalMin && firstDiffIdx <= originalMax + 1) {
                                for (let i = 0; i < diff; i++) {
                                    if (!indices.includes(firstDiffIdx + i)) {
                                        indices.push(firstDiffIdx + i);
                                    }
                                }
                            }
                        }
                    } else {
                        // Deletion logic
                        indices = indices.filter(idx => idx < firstDiffIdx || idx >= firstDiffIdx - diff);
                        indices = indices.map(idx => idx >= firstDiffIdx ? idx + diff : idx);
                    }
                    next[partId] = [...new Set(indices)].sort((a, b) => a - b);
                }
                return next;
            });
        }
        prevSentencesRef.current = newSentences;
    }, [draftText, isRevisionMode, currentStepIndex, paragraphContent]);

    // Audio preference screen does NOT auto-read — student chooses via button

    useEffect(() => {
        if (autoAudio && showTimerConfig) {
            speak("Do you want to see a timer while you work? If so, do you want it to count up or count down?");
        }
    }, [autoAudio, showTimerConfig]);

    useEffect(() => {
        if (autoAudio && currentView === 'essay' && !currentParagraphType && !showAudioPreference && !showModeSelection && !showTimerConfig) {
            speak("Which paragraph are you writing?");
        }
    }, [autoAudio, currentView, currentParagraphType, showAudioPreference, showModeSelection, showTimerConfig]);

    useEffect(() => {
        if (autoAudio && showWritingModeScreen) {
            speak("How will you write your paragraph? Type it here, or on paper.");
        }
    }, [autoAudio, showWritingModeScreen]);

    useEffect(() => {
        if (autoAudio && showBody3ReasonWarning) {
            speak("Are you sure? Only choose Third Reason if you have been including counterarguments and rebuttals throughout your other body paragraphs.");
        }
    }, [autoAudio, showBody3ReasonWarning]);

    useEffect(() => {
        if (autoAudio && showBody3MixChoice) {
            speak("For this third reason, do you want to focus only on your side, or do you want to include a relevant counterargument?");
        }
    }, [autoAudio, showBody3MixChoice]);

    useEffect(() => {
        if (autoAudio && currentView === 'essay' && currentParagraphType && !paragraphContent && !showAudioPreference && !showModeSelection && !showEasyModeConfirm && !showTimerConfig && !showWritingModeScreen && !showBody3ReasonWarning && !showBody3MixChoice) {
            const prompt = content[currentParagraphType]?.initialQuestion?.prompt;
            if (prompt) speak(prompt);
        }
    }, [autoAudio, currentView, currentParagraphType, paragraphContent, showAudioPreference, showModeSelection, showEasyModeConfirm, showTimerConfig, showWritingModeScreen, showBody3ReasonWarning, showBody3MixChoice]);

    useEffect(() => {
        if (autoAudio && revisionPhase === 'audio_prompt') {
            speak("Almost Finished! Do you want to hear the paragraph out loud to check it one last time?");
        }
    }, [autoAudio, revisionPhase]);

    useEffect(() => {
        if (autoAudio && revisionPhase === 'another_para_prompt') {
            speak("Paragraph Saved! Do you want to revise another paragraph in the essay?");
        }
    }, [autoAudio, revisionPhase]);

    // Inactivity modal does NOT auto-read — student chooses via button

    useEffect(() => {
        if (autoAudio && showDraftSelectionModal) {
            speak("Add to an Existing Draft? Choose a draft or create a new one.");
        }
    }, [autoAudio, showDraftSelectionModal]);

    useEffect(() => {
        if (autoAudio && showDraftOverlapWarning) {
            speak("You already have a draft for this paragraph. Do you want to edit it or start a new draft?");
        }
    }, [autoAudio, showDraftOverlapWarning]);

    // Inactivity listener
    useEffect(() => {
        const handleInteraction = () => {
            lastActivityRef.current = Date.now();
            if (showInactivityModal) {
                 setShowInactivityModal(false);
                 setIsTimerRunning(true);
            }
        };
        window.addEventListener('mousedown', handleInteraction);
        window.addEventListener('keydown', handleInteraction);
        window.addEventListener('touchstart', handleInteraction);
        return () => {
            window.removeEventListener('mousedown', handleInteraction);
            window.removeEventListener('keydown', handleInteraction);
            window.removeEventListener('touchstart', handleInteraction);
        };
    }, [showInactivityModal]);

    // Timer Interval logic
    useEffect(() => {
        if (isTimerRunning) {
            timerIntervalRef.current = window.setInterval(() => {
                setTimerSeconds(s => s + 1);
                if (writingMode === 'handwrite' && timerMode === 'down') return;
                if (Date.now() - lastActivityRef.current > 4 * 60 * 1000) {
                    setIsTimerRunning(false);
                    setShowInactivityModal(true);
                    // Audio disabled: too invasive for inactivity popup
                }
            }, 1000);
        } else {
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        }
        return () => { if (timerIntervalRef.current) clearInterval(timerIntervalRef.current); };
    }, [isTimerRunning, autoAudio, writingMode, timerMode]);

    useEffect(() => {
        if (paragraphContent && !isTimerInitialized && !showTimerConfig && !showWritingModeScreen && !showAudioPreference && currentParagraphType) {
            setIsTimerRunning(true);
            setIsTimerInitialized(true);
            lastActivityRef.current = Date.now();
        }
    }, [paragraphContent, isTimerInitialized, showTimerConfig, showWritingModeScreen, showAudioPreference, currentParagraphType]);

    const resetState = useCallback((targetView: AppView = 'welcome', targetStep: 'entry' | 'initial' | 'offer_help' | 'revise_select' | 'revise_paste' | 'revise_parts_selection' | 'revise_source' | 'revise_label_paragraphs' | 'revise_paste_full' = 'entry') => {
        const cleaned = cleanArrows(draftText);
        setCurrentParagraphType(null);
        setCurrentStepIndex(0);
        setDraftText(cleaned);
        setOriginalTextForRevision('');
        setParagraphContent(null);
        setIsCheckingFlow(false);
        setShowAudioPreference(false);
        setShowModeSelection(false);
        setShowEasyModeConfirm(false);
        setIsEasyMode(false);
        setShowWritingModeScreen(false);
        setIsRevisionMode(false);
        setManualHighlightIndex(null);
        setManualHighlightRanges(null);
        setCurrentEssayId(null);
        setFlowBlankIndex(null);
        setPendingParagraphType(null);
        setQuizPending(false);
        setShowPerformanceSummary(false);
        setCurrentSnapshots([]);
        setIsTimerRunning(false);
        setIsTimerInitialized(false);
        setTimerSeconds(0);
        setRevisedSectionsCount(0);
        setVisitedRevisionSteps(new Set());
        setShowTimerConfig(false);
        setTimerCollapsed(false);
        setShowBody3ReasonWarning(false);
        setShowBody3MixChoice(false);
        setHasCompletedPreRevisionChecks(false);
        setRevisionPhase(null);
        setShowDraftOverlapWarning(false);
        setShowDraftSelectionModal(false);
        setShowPostFinishSummary(false);
        setShowDraftNamingModal(false);
        setPendingSaveType(null);
        setShowWritingHistoryModal(false);
        setViewingHistoryDraft(null);
        setShowOutlineModal(false);
        setWritingFromReviseSelect(false);
        setInInitialReviseFlow(false);
        setSentenceLabels({});
        setActiveLabelingPart(null);
        setBodyParaRevisionType(null);
        setBp3RevisionType(null);
        setWelcomeInitialStep(targetStep);
        setCurrentView(targetView); 
        setEssayDraft(null);
        setCurrentStatsImage(null);
        stopSpeech();
    }, [draftText]);

    // Works out which text belongs to the paragraph being written right now.
    const getCurrentParagraphText = (): string => {
        const cleaned = cleanArrows(draftText);
        
        let textToSave = cleaned;
        if (essayDraft && currentParagraphType) {
            // Split by double-newlines (allowing for spaces in between) to find individual paragraphs
            const paragraphs = draftText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
            
            // Find the paragraph marked with the active arrow
            const activeParaWithArrow = paragraphs.find(p => p.trim().includes('➜'));
            
            if (activeParaWithArrow) {
                const startIndex = paragraphs.indexOf(activeParaWithArrow);
                const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
                const currentIndex = order.indexOf(currentParagraphType);
                
                // Greedy collection: take paragraphs until we hit the next known part's first paragraph
                let endIndex = paragraphs.length;
                const nextParts = order.slice(currentIndex + 1)
                    .map(type => essayDraft.parts[type]?.trim())
                    .filter((c): c is string => !!c && c.length > 0);
                
                if (nextParts.length > 0) {
                    const nextPartFirstPara = nextParts[0].split(/\n\s*\n/)[0].trim();
                    const matchIdx = paragraphs.findIndex((p, idx) => idx > startIndex && p.trim() === nextPartFirstPara);
                    if (matchIdx !== -1) endIndex = matchIdx;
                }
                
                const partParas = paragraphs.slice(startIndex, endIndex);
                textToSave = partParas.map(p => cleanArrows(p)).join('\n\n').trim();
            } else if (paragraphs.length === 1) {
                // If there's only one paragraph in the editor, it must be the current part
                textToSave = cleaned.trim();
            } else {
                // This is a safety fallback: if no arrow is found and there are multiple paragraphs,
                // we should NOT save the entire draftText as a single paragraph part,
                // as this causes duplication in the final essay export.
                
                // We try to find the one that doesn't match the existing parts in essayDraft.
                const existingParts = Object.values(essayDraft.parts).filter(p => p && p.trim().length > 0);
                const candidates = paragraphs.filter(p => !existingParts.includes(p.trim()));
                
                if (candidates.length === 1) {
                    textToSave = cleanArrows(candidates[0]).trim();
                } else if (candidates.length === 0) {
                    // No changes detected? Just save the "active" one by index if we can determine it
                    const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
                    const activeIndex = order.indexOf(currentParagraphType);
                    // Find which physical paragraph in the list corresponds to this type
                    let physicalIdx = 0;
                    for (let i = 0; i < activeIndex; i++) {
                        if (essayDraft.parts[order[i]]) physicalIdx++;
                    }
                    if (paragraphs[physicalIdx]) {
                        textToSave = cleanArrows(paragraphs[physicalIdx]).trim();
                    }
                } else {
                    // If multiple candidates or other ambiguity, we take the last one as a last resort
                    // (common when writing a new paragraph at the bottom)
                    textToSave = cleanArrows(candidates[candidates.length - 1]).trim();
                }
            }
        }

        return textToSave;
    };

    // Quietly saves the current paragraph to this browser each time the student clicks
    // Next while writing, so a closed tab loses at most the sentence in progress.
    // No naming box and no Google Docs export; the normal Save still does those.
    const autoSaveParagraph = () => {
        if (!currentParagraphType || writingMode !== 'type') return;

        if (isRevisionMode && essayDraft) {
            // Revising a whole essay: save every paragraph, with this one updated.
            // Only save when it is clear which paragraph is being revised.
            const paragraphCount = draftText.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
            if (!draftText.includes('➜') && paragraphCount !== 1) return;
            const revisedText = getCurrentParagraphText();
            if (!revisedText.trim()) return;
            const id = currentEssayId || essayDraft.id;
            const updatedDrafts = saveDraftWithPart({ ...essayDraft, id }, currentParagraphType, revisedText);
            setSavedDrafts(updatedDrafts);
            setCurrentEssayId(id);
            setEssayDraft(updatedDrafts[0]);
            return;
        }

        const textToSave = getCurrentParagraphText();
        if (!textToSave.trim()) return;
        const updatedDrafts = saveParagraphToDraft(currentEssayId, currentParagraphType, textToSave);
        setSavedDrafts(updatedDrafts);
        setCurrentEssayId(updatedDrafts[0].id);
    };

    const performSave = async (nameOverride?: string) => {
        const textToSave = getCurrentParagraphText();

        if (currentParagraphType && writingMode === 'type') {
            const snapshotsToSave = currentSnapshots.length > 0 ? currentSnapshots : undefined;
            const updatedDrafts = saveParagraphToDraft(currentEssayId, currentParagraphType, textToSave, nameOverride, currentStatsImage || undefined, snapshotsToSave);
            setCurrentSnapshots([]);
            const savedDraft = updatedDrafts[0];
            setSavedDrafts(updatedDrafts);
            setCurrentEssayId(savedDraft.id);
            setEssayDraft(savedDraft);
            
            const draftToExport = savedDraft; 
            if (draftToExport) {
                const fullExportText = formatEssayForExport(draftToExport, { recentType: currentParagraphType ?? undefined, timeSpentSeconds: timerSeconds });
                const exportName = draftToExport.name;
                setExportNotice({ kind: 'working', name: exportName });
                exportToGoogleDocs(exportName, fullExportText, draftToExport.statsImages).then(result => {
                    setExportNotice({ kind: 'done', name: exportName, url: result.url });
                }).catch(err => {
                    const errorMsg = typeof err === 'string' ? err : err?.message || '';
                    if (errorMsg.includes('Popup window closed') || err?.error === 'popup_closed_by_user') {
                        // The student closed the Google sign-in window on purpose.
                        setExportNotice(null);
                        return;
                    }
                    console.error("Automatic Google Docs export failed:", err);
                    setExportNotice({ kind: 'error', name: exportName, message: errorMsg });
                });
            }
            return updatedDrafts[0];
        }
        return null;
    };

    const generateDefaultDraftName = (): string => {
        const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
        const labels: Record<ParagraphType, string> = { introduction: 'Intro', body1: 'BP1', body2: 'BP2', body3: 'BP3', conclusion: 'Conc' };
        const parts = order.filter(t => essayDraft?.parts[t]?.trim()).map(t => labels[t]);
        const firstText = toPlainText(cleanArrows(
            order.map(t => essayDraft?.parts[t]).find(p => p?.trim()) || draftText || ''
        )).trim();
        const firstFiveWords = firstText.split(/\s+/).slice(0, 5).join(' ');
        return parts.length > 0
            ? `${firstFiveWords} — ${parts.join(', ')}`
            : firstFiveWords || 'My Essay';
    };

    // Names the app made up ("Essay Draft - date" from a silent save, or "My Essay").
    const isPlaceholderDraftName = (name?: string) => !name || /^Essay Draft - /.test(name) || name === 'My Essay';

    const openDraftNamingModal = (type: 'save' | 'saveAndMenu') => {
        captureSnapshot('save');
        // Keep a name the student chose. Otherwise suggest one from the first words.
        const storedName = savedDrafts.find(d => d.id === (currentEssayId ?? essayDraft?.id))?.name ?? essayDraft?.name;
        setDraftNameInput(isPlaceholderDraftName(storedName) ? generateDefaultDraftName() : storedName!);
        setPendingSaveType(type);
        setShowDraftNamingModal(true);
    };

    const handleConfirmDraftName = async () => {
        const nameToUse = draftNameInput.trim() || undefined;
        setShowDraftNamingModal(false);
        if (pendingSaveType === 'save') {
            await performSave(nameToUse);
        } else if (pendingSaveType === 'saveAndMenu') {
            await performSave(nameToUse);
            if (isRevisionMode) {
                setRevisionPhase('another_para_prompt');
            } else {
                setShowHistoryModal(true);
                resetState();
            }
        } else if (pendingSaveType === 'quiz') {
            await performSave(nameToUse);
            setShowPostFinishSummary(true);
        }
        setPendingSaveType(null);
    };

    const handleSaveOnly = () => { openDraftNamingModal('save'); };
    const handleSaveAndMenu = () => { openDraftNamingModal('saveAndMenu'); };

    const captureStatsImage = async () => {
        if (!statsContainerRef.current) return;
        try {
            const canvas = await html2canvas(statsContainerRef.current, {
                backgroundColor: '#ffffff',
                scale: 2, // Higher quality
                logging: false,
                useCORS: true
            });
            const base64 = canvas.toDataURL('image/png');
            setCurrentStatsImage(base64);
        } catch (err) {
            console.warn("Failed to capture stats snapshot", err);
        }
    };

    const handleRenameDraft = (id: number, newName: string) => {
        const updated = renameDraft(id, newName);
        setSavedDrafts(updated);
        if (essayDraft?.id === id) {
            setEssayDraft(prev => prev ? { ...prev, name: newName } : null);
        }
    };

    const handleArchiveDraft = (id: number, archived: boolean) => {
        const updated = archiveDraft(id, archived);
        setSavedDrafts(updated);
        if (essayDraft?.id === id) {
            setEssayDraft(prev => prev ? { ...prev, archived: archived } : null);
        }
    };

    const handleArchiveOutline = (id: number, archived: boolean) => {
        const updated = archiveOutline(id, archived);
        setSavedOutlines(updated);
    };

    const getDynamicConclusionSteps = (draft: EssayDraft | null): Step[] => {
        let steps = [...content.conclusion.steps];
        const pointsIdx = steps.findIndex(s => s.id === 'restate_points');
        if (pointsIdx !== -1) {
            const dynamicSteps: Step[] = [
                {
                    ...steps[pointsIdx],
                    id: 'restate_points_body1',
                    title: 'Step 2: Restate the topic of body paragraph 1',
                    instruction: 'Next, briefly summarize the main point of one of your body paragraphs. Just 1-2 sentences is enough.',
                    suggestions: restateBody1Suggestions
                },
                {
                    ...steps[pointsIdx],
                    id: 'restate_points_body2',
                    title: 'Step 2: Restate the topic of body paragraph 2',
                    instruction: 'Next, briefly summarize the main point of one of your body paragraphs. Just 1-2 sentences is enough.',
                    suggestions: restateBody2Suggestions
                },
                {
                    ...steps[pointsIdx],
                    id: 'restate_points_body3',
                    title: 'Step 2: Restate the topic of body paragraph 3',
                    instruction: 'Next, briefly summarize the main point of one of your body paragraphs. Just 1-2 sentences is enough.',
                    suggestions: restateBody3Suggestions
                }
            ];
            
            steps.splice(pointsIdx, 1, ...dynamicSteps);
        }
        return steps;
    };

    const handleWriteNextParagraph = () => {
        if (!currentParagraphType) return;
        const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
        const currentIndex = order.indexOf(currentParagraphType);
        const nextIndex = currentIndex + 1;
        
        if (nextIndex < order.length) {
            const nextType = order[nextIndex];
            let existingId = currentEssayId;
            let existingDraft = essayDraft;

            // Fallback: If for some reason state is null (e.g. race condition), try to get last draft
            if (!existingId || !existingDraft) {
                const drafts = getSavedDrafts();
                if (drafts.length > 0) {
                    existingId = drafts[0].id;
                    existingDraft = drafts[0];
                }
            }
            
            resetState('essay'); // Clear current session but stay in essay view
            
            if (existingId && existingDraft) {
                // Return to the same draft context
                setCurrentEssayId(existingId);
                setEssayDraft(existingDraft);
                
                setIsRevisionMode(false);
                setCurrentParagraphType(nextType);
                setShowAudioPreference(true);

                setDraftText(buildFullEssayString(existingDraft, nextType, true));
            } else {
                handleParagraphTypeSelection(nextType);
            }
            setShowPostFinishSummary(false);
        } else {
            // All done!
            setShowPostFinishSummary(false);
            setShowHistoryModal(true);
        }
    };

    const handleFinishWriting = () => {
        if (!currentParagraphType) return;
        setIsTimerRunning(false); 
        setShowPerformanceSummary(true);
        // Delay capture slightly to allow summary screen to render
        setTimeout(captureStatsImage, 500);
    };

    const startQuiz = () => {
        setShowPerformanceSummary(false);
        const isCounter = paragraphContent?.some(s => s.id.includes('counter') || s.id.includes('rebuttal')) || false;
        const questions = getQuestionsForPara(currentParagraphType!, isCounter);
        setQuizQuestions(questions);
        setQuizPending(true);
    }

    const handleQuizComplete = () => {
        captureSnapshot('complete');
        setQuizPending(false);
        setDraftNameInput(generateDefaultDraftName());
        setPendingSaveType('quiz');
        setShowDraftNamingModal(true);
    };

    const handleTimerSetupChoice = (mode: 'up' | 'down' | 'hide', limitInSeconds: number = 0) => {
        setTimerMode(mode === 'down' ? 'down' : 'up');
        setTimerVisible(mode !== 'hide');
        setTimerLimitSeconds(limitInSeconds);
        setTimerSeconds(0);
        setShowTimerConfig(false);
        
        if (inInitialReviseFlow) {
            setInInitialReviseFlow(false);
            setCurrentView('welcome');
            setWelcomeInitialStep('revise_source');
            return;
        }

        // The clock choice is now the last setup screen, so writing starts next.
        setShowWritingModeScreen(false);
    };

    const buildFullEssayString = (draft: EssayDraft, activePara: ParagraphType | null, insertArrow: boolean) => {
        const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
        let result = "";
        order.forEach((type) => {
            let contentStr = draft.parts[type] || "";
            const isCurrent = type === activePara;
            if (isCurrent && insertArrow) {
                // For new paragraphs, ensure the arrow is on its own blank line if there is preceding content
                const prefix = result ? "\n\n" : "";
                const space = contentStr ? "" : "\n\n";
                result += prefix + "➜ " + contentStr + space;
            }
            else if (contentStr) result += (result ? "\n\n" : "") + contentStr;
            else if (isCurrent) result += (result ? "\n\n" : "") + "➜ \n\n";
        });
        return result;
    };

    const swapFocusArrow = (text: string, targetParaType: ParagraphType): string => {
        const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
        const targetIdx = order.indexOf(targetParaType);
        
        // Clean all existing arrows first
        const cleanedText = text.replace(/➜/g, '').trim();
        const paragraphs = cleanedText.split(/\n\s*\n/);
        
        // Find which physical paragraph corresponds to which type
        // This is tricky if some paragraphs are missing.
        // We reuse the logic from buildFullEssayString concept
        let result = "";
        order.forEach((type, idx) => {
            // This is hard because we don't know which block correlates to which type 
            // once they are in one big string without markers.
            // But if we are in revision mode, the structure is usually stable.
        });
        
        // Simpler approach: if it's already there in the right paragraph, don't touch it.
        // For now, let's stick to buildFullEssayString ONLY when switching paragraphs 
        // to avoid overwriting typing.
        return text; 
    };

    useEffect(() => {
        const currentStep = paragraphContent?.[currentStepIndex];
        const isFlowStep = currentStep?.id === 'flow_check';
        const isEvidenceChoiceStep = currentStep?.isCheckMoreEvidenceStep || currentStep?.id === 'check_mixed_evidence_final';
        const isRestatePointsStep = currentStep?.id?.startsWith('restate_points_body');

        // Helper to update focused paragraph arrow while preserving content
        const updateArrowFocus = (text: string, targetType: ParagraphType) => {
            const cleanedText = cleanArrows(text);
            // Split by EXACTLY two newlines to preserve structure, but don't filter out empty ones
            const paragraphs = cleanedText.split('\n\n');
            const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
            
            let targetPhysicalIdx = -1;
            
            // Calculate physical index by looking at how many paragraphs are in each previous part
            let currentParaIdx = 0;
            for (const type of order) {
                if (type === targetType) {
                    targetPhysicalIdx = currentParaIdx;
                    break;
                }
                
                const partContent = essayDraft?.parts[type] || "";
                if (partContent.trim().length > 0) {
                    // Count paragraphs in THIS part
                    const partParaCount = partContent.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
                    currentParaIdx += partParaCount;
                }
            }

            if (targetPhysicalIdx !== -1) {
                const newParagraphs = [...paragraphs];
                
                // If the target index is beyond current paragraphs, we need to add newlines to get there
                if (targetPhysicalIdx >= newParagraphs.length) {
                    let newText = cleanedText.trimEnd();
                    // Add enough newlines to reach the target index
                    for (let i = newParagraphs.length; i <= targetPhysicalIdx; i++) {
                        newText += "\n\n";
                    }
                    newText += "➜ \n\n";
                    if (newText !== text) setDraftText(newText);
                } else if (targetPhysicalIdx >= 0) {
                    // Only re-apply if no arrow exists at all or it's in the wrong place
                    if (!newParagraphs[targetPhysicalIdx].startsWith('➜')) {
                        // Remove arrow from anywhere else first to be safe
                        const freshParagraphs = newParagraphs.map(p => p.replace('➜', '').trimStart());
                        freshParagraphs[targetPhysicalIdx] = "➜ " + freshParagraphs[targetPhysicalIdx];
                        const newText = freshParagraphs.join('\n\n');
                        if (newText !== text) setDraftText(newText);
                    }
                }
            }
        };

        // Handle cleaning arrows when leaving steps that use them temporarily
        if ((prevStepIdRef.current === 'flow_check' && !isFlowStep) || 
            (prevStepIdRef.current && (prevStepIdRef.current.includes('check_more') || prevStepIdRef.current === 'check_mixed_evidence_final') && !isEvidenceChoiceStep)) {
            
            const cleaned = cleanArrows(draftText);
            if (!isRevisionMode && !isRestatePointsStep && currentParagraphType) {
                // Regular drafting - put arrow back on current paragraph
                updateArrowFocus(draftText, currentParagraphType);
            } else if (cleaned !== draftText) {
                // In revision/restate, the next block will handle re-adding the arrow correctly
                setDraftText(cleaned);
            }
        }

        // Handle flow check arrows - REMOVED arrows as per request
        if (isFlowStep && flowBlankIndex !== null) {
            const baseText = cleanArrows(draftText);
            if (baseText !== draftText) setDraftText(baseText);
        }

        // Handle revision mode and conclusion summary focus - also handle reapplying drafting arrow
        const shouldHaveArrow = isRevisionMode || isRestatePointsStep || (!isFlowStep && !isEvidenceChoiceStep && currentParagraphType);
        if (shouldHaveArrow && (prevStepIdRef.current !== currentStep?.id || !draftText.includes('➜'))) {
            let focusPara: ParagraphType | null = currentParagraphType;
            if (isRestatePointsStep) {
                const bodyNum = currentStep?.id.slice(-1);
                focusPara = `body${bodyNum}` as ParagraphType;
            }
            
            if (focusPara) {
                updateArrowFocus(draftText, focusPara);
            }
        }

        // Handle evidence choice arrows
        if (isEvidenceChoiceStep && (isRevisionMode || currentParagraphType === 'conclusion' || currentParagraphType?.startsWith('body'))) {
            const baseText = cleanArrows(draftText);
            const sentences = getSentences(baseText);
            const insertPos = sentences.length > 0 ? sentences.length - 1 : 0;
            const updatedSentences = [...sentences];
            if (updatedSentences[insertPos]) {
                updatedSentences[insertPos] = `➜➜➜ ${updatedSentences[insertPos]}`;
            } else {
                updatedSentences.push("➜➜➜ ");
            }
            const newText = updatedSentences.join('');
            if (newText !== draftText) setDraftText(newText);
        }

        prevStepIdRef.current = currentStep?.id || null;
    }, [flowBlankIndex, currentStepIndex, isRevisionMode, currentParagraphType, essayDraft]);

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
        setShowDraftOverlapWarning(false);
        if (draftId === 'new') {
            setCurrentEssayId(null);
            setEssayDraft(null);
            startParagraph(pendingParagraphType);
        } else {
            const draft = savedDrafts.find(d => d.id === draftId);
            if (draft) {
                setCurrentEssayId(draftId);
                setEssayDraft(draft);
                if (draft.parts[pendingParagraphType]) setShowDraftOverlapWarning(true);
                else {
                    // Standard Drafting Mode
                    setIsRevisionMode(false);
                    setCurrentParagraphType(pendingParagraphType);
                    setShowAudioPreference(true);
                    setDraftText(buildFullEssayString(draft, pendingParagraphType, true));
                }
            }
        }
    };

    const handleReviseDraft = (draftId: number) => {
        const draft = savedDrafts.find(d => d.id === draftId);
        if (draft) {
            setEssayDraft(draft);
            setCurrentEssayId(draftId);
            setWelcomeInitialStep('revise_parts_selection');
            setPendingParagraphType(null);
        }
    };

    const handleStartReviseFlow = () => {
        setIsRevisionMode(true);
        setShowAudioPreference(true);
        setShowTimerConfig(false);
        setInInitialReviseFlow(true);
        setCurrentView('essay');
    };

    const handleBackToTimerConfig = () => {
        setCurrentView('essay');
        setShowTimerConfig(true);
        setInInitialReviseFlow(true);
    };

    const handleStartRevision = (type: ParagraphType, text: string) => {
        setIsRevisionMode(true);
        setHasCompletedPreRevisionChecks(false);
        setRevisionPhase('checking');
        setSentenceLabels({});
        setActiveLabelingPart(null);
        const normalized = normalizeQuotes(text);
        setOriginalTextForRevision(normalized);
        
        if (essayDraft) {
            const updatedDraft = { ...essayDraft, parts: { ...essayDraft.parts, [type]: normalized } };
            setEssayDraft(updatedDraft);
            setDraftText(buildFullEssayString(updatedDraft, type, true));
        } else {
            setDraftText("➜ " + normalized);
        }
        
        setCurrentParagraphType(type);
        setParagraphContent(initialCheckingSequence);
        setCurrentStepIndex(0);
        setCurrentView('essay');
        
        // No longer triggering audio/timer here as they are handled at the start of the flow
        setShowAudioPreference(false);
        setShowTimerConfig(false);
        setShowWritingModeScreen(false);
    };

    const handleStartFullRevision = (parts: Partial<Record<ParagraphType, string>>) => {
        const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
        const newDraft: EssayDraft = {
            id: currentEssayId || Date.now(),
            // A pasted essay is named after its first words.
            name: essayDraft?.name || toPlainText(order.map(t => parts[t]).find(p => p?.trim()) || '').trim().split(/\s+/).slice(0, 5).join(' ') || "My Essay",
            parts: {
                introduction: parts.introduction || '',
                body1: parts.body1 || '',
                body2: parts.body2 || '',
                body3: parts.body3 || '',
                conclusion: parts.conclusion || '',
            },
            lastModified: new Date().toISOString()
        };
        
        setEssayDraft(newDraft);
        setWelcomeInitialStep('revise_select');
        setCurrentView('welcome');
    };

    const [hasAddedCounterEvidence, setHasAddedCounterEvidence] = useState(false);

    const startParagraph = (type: ParagraphType) => {
        setIsRevisionMode(false);
        setWritingFromReviseSelect(false);
        setCurrentParagraphType(type);
        setShowAudioPreference(true);
        setDraftText('➜ ');
        setHasAddedCounterEvidence(false);
    };

    // A student in Revision Mode picked a paragraph that is not in their draft yet. There is
    // nothing to revise, so this runs the normal "Write a paragraph" flow (same setup screens,
    // same steps), adding the new paragraph to the essay they are revising.
    const handleStartWritingPara = (type: ParagraphType) => {
        setIsRevisionMode(false);
        setWritingFromReviseSelect(true);
        setParagraphContent(null);
        setCurrentStepIndex(0);
        setSentenceLabels({});
        setActiveLabelingPart(null);
        setCurrentParagraphType(type);
        setCurrentView('essay');
        setShowAudioPreference(true);
        if (essayDraft) {
            // Make sure the whole essay is stored, so the new paragraph is saved into it
            // instead of into a separate draft.
            const updatedDrafts = saveDraftWithPart({ ...essayDraft }, type, essayDraft.parts[type] || '');
            setSavedDrafts(updatedDrafts);
            setCurrentEssayId(essayDraft.id);
            setDraftText(buildFullEssayString(essayDraft, type, true));
        } else {
            setDraftText('➜ \n\n');
        }
        setHasAddedCounterEvidence(false);
    };

    const handleWritingModeChoice = (mode: WritingMode) => {
        setWritingMode(mode);
        setShowWritingModeScreen(false);
        setShowModeSelection(true);
    };

    const handleModeSelected = (easy: boolean) => {
        setIsEasyMode(easy);
        setShowModeSelection(false);
        if (easy && currentParagraphType) {
            setParagraphContent(easyModeSteps[currentParagraphType]);
            setCurrentStepIndex(0);
            // Easy Mode skips the clock choice: the clock is hidden automatically.
            setTimerMode('up');
            setTimerVisible(false);
            setTimerLimitSeconds(0);
            setTimerSeconds(0);
            setShowTimerConfig(false);
        } else if (currentParagraphType && !content[currentParagraphType].initialQuestion) {
            // Normal Mode: the clock choice comes next. (Paragraphs that ask a setup
            // question first show the clock choice after that question is answered.)
            setShowTimerConfig(true);
            setParagraphContent(
                currentParagraphType === 'conclusion'
                    ? getDynamicConclusionSteps(essayDraft)
                    : content[currentParagraphType].steps
            );
            setCurrentStepIndex(0);
        }
    };

    const proceedWithParaOption = (para: ParagraphType, option: string) => {
        setHasAddedCounterEvidence(false);
        if (para === 'body3') {
            if (option === 'reason') {
                setShowBody3ReasonWarning(true);
            } else {
                setParagraphContent(counterArgumentSteps);
                if (!isRevisionMode) setShowTimerConfig(true);
            }
        }
        else if (para === 'body1') setParagraphContent(option === 'counter' ? mixedBody1Steps : content.body1.steps);
        else if (para === 'body2') setParagraphContent(option === 'counter' ? mixedBody2Steps : content.body2.steps);
        else if (para === 'conclusion') {
            setParagraphContent(getDynamicConclusionSteps(essayDraft));
        }
        else setParagraphContent(content[para].steps);
        
        if (!isRevisionMode && (para !== 'body3' || option === 'counter')) setShowTimerConfig(true);
        if (isRevisionMode) setCurrentStepIndex(-1);
    };

    const handleBody3ReasonChoice = (isMixed: boolean) => {
        setShowBody3MixChoice(false);
        setParagraphContent(isMixed ? mixedBody3Steps : thirdReasonSteps);
        if (!isRevisionMode) setShowTimerConfig(true);
        if (isRevisionMode) setCurrentStepIndex(-1);
    };

    const handleMixedEvidenceChoice = (choice: 'standard' | 'counter') => {
        if (!paragraphContent || !currentParagraphType) return;
        const currentStepId = paragraphContent[currentStepIndex].id;
        const isFirstChoice = currentStepId === 'mixed_evidence_choice_1';

        if (choice === 'counter') setHasAddedCounterEvidence(true);

        let subSteps: Step[] = [];
        if (choice === 'standard') subSteps = isFirstChoice ? mixedStandardEvidence1 : mixedStandardEvidence2;
        else subSteps = isFirstChoice ? mixedCounterEvidence1 : mixedCounterEvidence2;

        const newContent = [...paragraphContent];
        newContent.splice(currentStepIndex + 1, 0, ...subSteps);
        setParagraphContent(newContent);
        setCurrentStepIndex(currentStepIndex + 1);
        speak(subSteps[0].instruction);
    };

    const handleMixedEvidenceFinished = () => { setCurrentStepIndex(currentStepIndex + 1); };
    const handleAddMoreEvidence = (type: 'standard' | 'counter' | 'mixed_evidence_2') => {
        if (!paragraphContent) return;
        
        if (type === 'counter') setHasAddedCounterEvidence(true);

        const baseSteps = (type === 'standard' || type === 'mixed_evidence_2') ? standardEvidence3Steps : counterEvidence3Steps;
        // The first extra piece is #3. After that, keep counting (#4, #5...) instead of
        // calling every extra piece "the third".
        const alreadyAdded = paragraphContent.filter(s => s.id === baseSteps[0].id).length;
        const n = 3 + alreadyAdded;
        const ordinal = ['third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][alreadyAdded] || 'next';
        const subSteps = alreadyAdded === 0 ? baseSteps : baseSteps.map(s => ({
            ...s,
            title: s.title.replace('#3', `#${n}`),
            instruction: s.instruction.replace(/\bthird\b/g, ordinal),
        }));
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
        const checkIdx = paragraphContent.findIndex(s => s.id === 'spaces_check');
        if (checkIdx >= 0) {
            setCurrentStepIndex(checkIdx);
            setIsCheckingFlow(true);
        }
    };

    const getHighlightIndices = useMemo(() => {
        if (manualHighlightIndex !== null) return manualHighlightIndex;

        // For restate_points_body* steps in the conclusion, highlight the first sentence
        // of the respective body paragraph so the student can see what they are summarizing.
        const currentStep = paragraphContent?.[currentStepIndex];
        if (currentStep?.id?.startsWith('restate_points_body') && essayDraft) {
            const bodyNum = currentStep.id.slice(-1); // '1', '2', or '3'
            const bodyType = `body${bodyNum}` as ParagraphType;
            const bodyText = essayDraft.parts[bodyType];
            if (bodyText?.trim()) {
                const fullSentences = getSentences(cleanArrows(draftText));
                const firstBodySentence = getSentences(cleanArrows(bodyText).trim())[0]?.trim();
                if (firstBodySentence) {
                    const idx = fullSentences.findIndex(s => s.trim() === firstBodySentence);
                    if (idx !== -1) return { yellow: [idx], blue: [] };
                }
            }
        }

        if (isRevisionMode && currentStepIndex === -1) return null;

        if (isRevisionMode && currentStepIndex >= 0 && paragraphContent) {
            const step = paragraphContent[currentStepIndex];
            
            // If we're in checking steps during revision mode, use manual highlights from the steps
            if (step.id === 'pre_revision_check' || step.id === 'spaces_check' || step.id === 'capitalization_check' || step.id === 'argumentative_check' || step.id === 'flow_check' || step.id === 'repetition_check') {
                return null; 
            }

            const labeledIndices = sentenceLabels[step.id] || [];
            const currentSentences = getSentences(cleanArrows(draftText));
            const originalSentences = getSentences(cleanArrows(originalTextForRevision));
            const originalSet = new Set(originalSentences.map(s => s.trim()));
            
            const newIndices: number[] = [];
            currentSentences.forEach((s, i) => {
                if (!originalSet.has(s.trim())) {
                    newIndices.push(i);
                }
            });

            // If we have labeled indices for this part, extend them with adjacent new sentences
            if (labeledIndices.length > 0) {
                const resultIndices = new Set(labeledIndices);
                let changed = true;
                while (changed) {
                    changed = false;
                    newIndices.forEach(idx => {
                        if (!resultIndices.has(idx)) {
                            // Check if adjacent to any current result index
                            if (resultIndices.has(idx - 1) || resultIndices.has(idx + 1)) {
                                resultIndices.add(idx);
                                changed = true;
                            }
                        }
                    });
                }
                return Array.from(resultIndices).sort((a, b) => a - b);
            }
            
            // Fallback: just highlight all new sentences if no labels exist for this part
            return newIndices.length > 0 ? newIndices : null;
        }
        return null;
    }, [manualHighlightIndex, isRevisionMode, currentStepIndex, paragraphContent, draftText, originalTextForRevision, sentenceLabels, essayDraft]);

    const getHighlightIndicesBySentence = () => {
        return getHighlightIndices;
    };

    const getDynamicParagraphTitle = () => {
        if (!currentParagraphType) return "";
        if (currentParagraphType === 'body3') {
            return "Body Paragraph 3";
        }
        return content[currentParagraphType].title;
    };

    const NavigationFooter = () => (
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4 w-full max-w-4xl px-4">
            <button onClick={handleGuidancePrevious} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">Back</button>
            <button onClick={() => setCurrentView('outline')} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">Outline Builder</button>
            <button onClick={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">Saved Outlines</button>
            <button onClick={() => setShowHistoryModal(true)} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">Saved Drafts</button>
        </div>
    );

    const ParagraphButton = ({ type }: { type: ParagraphType }) => (
        <button onClick={() => handleParagraphTypeSelection(type)} className="p-8 sm:p-10 w-full bg-white rounded-xl shadow-md hover:shadow-xl hover:scale-105 transition-all font-black text-xl text-indigo-700 border-2 border-transparent hover:border-indigo-100 flex items-center justify-center text-center h-full">
            {content[type].title.replace(' Paragraph', '')}
        </button>
    );

    const TimerConfigScreen = () => {
        const [tempLimit, setTempLimit] = useState(7);
        return (
            <div className="flex-grow flex flex-col items-center justify-center animate-fadeIn">
                <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full mx-4">
                    {currentParagraphType && <ParagraphReinforcement type={currentParagraphType} />}
                    <h2 className="text-3xl font-black text-indigo-900 mb-8 leading-tight">Paragraph Goal Time</h2>
                    <div className="space-y-4">
                        <button onClick={() => handleTimerSetupChoice('up')} className="w-full bg-white border-2 border-slate-200 p-4 rounded-xl font-bold text-lg text-slate-700 hover:border-indigo-600 hover:bg-indigo-50 transition-all">Show the clock so I can track my time.</button>
                        <div className="flex flex-col gap-3">
                            <button onClick={() => handleTimerSetupChoice('down', tempLimit * 60)} className="w-full bg-indigo-600 text-white p-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-md">Count down for a challenge</button>
                            <div className="px-1">
                                <div className="flex justify-between text-xs font-bold text-indigo-400 mb-1">
                                    <span>3 min</span>
                                    <span className="text-indigo-700 text-sm">{Number.isInteger(tempLimit) ? `${tempLimit} min` : `${Math.floor(tempLimit)}:30`}</span>
                                    <span>15 min</span>
                                </div>
                                <input
                                    type="range"
                                    min={3} max={15} step={0.5}
                                    value={tempLimit}
                                    onChange={e => setTempLimit(parseFloat(e.target.value))}
                                    className="w-full accent-indigo-600 cursor-pointer"
                                />
                            </div>
                        </div>
                        <button onClick={() => handleTimerSetupChoice('hide')} className="w-full bg-white border-2 border-slate-200 p-4 rounded-xl font-bold text-lg text-slate-500 hover:bg-slate-50 transition-all">Hide the clock.</button>
                    </div>
                </div>
                <NavigationFooter />
            </div>
        );
    };

    const PerformanceSummaryScreen = () => {
        const cleanText = cleanArrows(draftText);
        const allWords = cleanText.trim().split(/\s+/).filter(w => w.length > 0);
        const totalWordCount = allWords.length;
        let totalQuotedWords = 0;
        const quoteRegex = /"([^"]+)"/g;
        let match;
        while ((match = quoteRegex.exec(cleanText)) !== null) {
            const wordsInQuote = match[1].trim().split(/\s+/).filter(w => w.length > 0);
            if (wordsInQuote.length >= 3) totalQuotedWords += wordsInQuote.length;
        }
        const originalWordCount = totalWordCount - totalQuotedWords;
        const timeSpent = formatTime(timerSeconds);

        let expectedWordCount = 27; 
        if (currentParagraphType?.startsWith('body')) expectedWordCount = 54;
        
        const isShort = writingMode === 'type' && originalWordCount < expectedWordCount;
        let feedback = isShort ? "Want to check if you missed any steps?" : "Great job finishing your paragraph!";
        let title = isShort ? "Are you sure? The paragraph is short." : "Paragraph Complete!";

        if (timerMode === 'down' && !isShort) {
            const diff = timerLimitSeconds - timerSeconds;
            if (diff >= 0) { feedback = "Great work! You finished within your goal time! 🥳🚀"; }
            else {
                const absoluteDiff = Math.abs(diff);
                feedback = absoluteDiff <= 60 ? `So close! You only went over by ${formatTime(absoluteDiff)}. Keep it up! 💪` : `You finished! You went over your goal by ${formatTime(absoluteDiff)}. 👍`;
            }
        }

        const revisionStats = isRevisionMode ? calculateRevisionStats(originalTextForRevision, draftText) : null;

        useEffect(() => {
            if (autoAudio) {
                speak(`${title}. ${feedback}`);
            }
        }, []);

        return (
            <div className="flex-grow flex flex-col items-center justify-center p-4 bg-indigo-950/95 backdrop-blur-xl animate-fadeIn z-[300] fixed inset-0 overflow-y-auto">
                <div ref={statsContainerRef} className="bg-white p-10 rounded-[2rem] shadow-2xl text-center max-w-2xl w-full z-20">
                    <h2 className={`text-4xl font-black mb-6 uppercase tracking-tight ${isShort ? 'text-amber-600' : 'text-indigo-900'}`}>{title}</h2>
                    
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className={`bg-indigo-50 p-4 rounded-2xl border-2 border-indigo-100 flex flex-col justify-center ${writingMode === 'handwrite' ? 'col-span-2' : ''}`}>
                            <span className="block text-indigo-400 font-black text-[10px] uppercase tracking-widest mb-1">Time</span>
                            <span className="text-2xl font-black text-indigo-900 font-mono">{timeSpent}</span>
                        </div>
                        {writingMode === 'type' && (
                            <div className={`${isShort ? 'bg-red-50 border-red-200' : 'bg-indigo-50 border-indigo-100'} p-4 rounded-2xl border-2 flex flex-col justify-center transition-colors`}>
                                <span className={`block font-black text-[10px] uppercase tracking-widest mb-1 ${isShort ? 'text-red-400' : 'text-indigo-400'}`}>Final Words</span>
                                <span className={`text-2xl font-black font-mono ${isShort ? 'text-red-600' : 'text-indigo-900'}`}>{originalWordCount}</span>
                            </div>
                        )}
                    </div>

                    {revisionStats && (
                        <div className="bg-slate-50 border-2 border-slate-100 rounded-3xl p-6 mb-8 flex flex-col gap-4 animate-fadeIn">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-green-500 uppercase tracking-widest mb-1">Added</span>
                                    <span className="text-2xl font-black text-green-600">{revisionStats.added}</span>
                                </div>
                                <div className="flex flex-col border-x border-slate-200">
                                    <span className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Deleted</span>
                                    <span className="text-2xl font-black text-red-500">{revisionStats.deleted}</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Changed</span>
                                    <span className="text-2xl font-black text-indigo-600">{revisionStats.changed}</span>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-slate-200">
                                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Revision Progress</span>
                                <span className="text-xl font-black text-indigo-900">{revisedSectionsCount} sentences in the paragraph were revised</span>
                            </div>
                        </div>
                    )}

                    <p className="text-2xl text-slate-700 font-bold mb-10 leading-relaxed">{feedback}</p>
                    <div className="flex flex-col gap-4">
                        {isShort ? (
                            <>
                                <button onClick={() => setShowPerformanceSummary(false)} className="w-full bg-indigo-600 text-white py-6 rounded-2xl font-black text-2xl hover:bg-indigo-700 shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3">Yes, go back to edit</button>
                                <button onClick={startQuiz} className="w-full bg-slate-200 text-slate-700 py-4 rounded-2xl font-black text-xl hover:bg-slate-300 transition-all">No, continue</button>
                            </>
                        ) : (
                            <>
                                <button onClick={startQuiz} className="w-full bg-indigo-600 text-white py-6 rounded-2xl font-black text-2xl hover:bg-indigo-700 shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3">Continue <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg></button>
                                <button onClick={() => setShowPerformanceSummary(false)} className="w-full bg-white border-2 border-slate-200 text-slate-500 py-4 rounded-2xl font-black text-xl hover:bg-slate-50 hover:text-slate-700 transition-all">Back to Edit</button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const handleStartFinalChecks = () => {
        autoSaveParagraph();
        setRevisionPhase('post_checks');
        setParagraphContent(finalCheckingSequence);
        setCurrentStepIndex(0);
        setHasCompletedPreRevisionChecks(true);
    };

    const handleRevisionsChecked = () => {
        if (currentStepIndex >= 0 && paragraphContent) {
            const stepId = paragraphContent[currentStepIndex].id;
            
            // Only count if it's NOT a check step and it has actual labels/edits
            const isCheckStep = ['pre_revision_check', 'spaces_check', 'capitalization_check', 'argumentative_check', 'flow_check', 'repetition_check'].includes(stepId);
            
            if (!isCheckStep && !visitedRevisionSteps.has(stepId)) {
                const currentSentences = getSentences(cleanArrows(draftText));
                const originalSentences = getSentences(cleanArrows(originalTextForRevision));
                const originalSet = new Set(originalSentences.map(s => s.trim()));
                
                const labeledIndices = sentenceLabels[stepId] || [];
                const revisedIndices = labeledIndices.filter(idx => {
                    const sent = currentSentences[idx];
                    return sent && !originalSet.has(sent.trim());
                });

                if (revisedIndices.length > 0) {
                    const newSet = new Set(visitedRevisionSteps);
                    revisedIndices.forEach(idx => newSet.add(`${stepId}-${idx}`));
                    setVisitedRevisionSteps(newSet);
                    setRevisedSectionsCount(newSet.size);
                }
            }
        }
    };

    const handleSkipPreRevisionChecks = () => {
        setHasCompletedPreRevisionChecks(true);
        setRevisionPhase('menu');
        setCurrentStepIndex(-1);
        setShowPartLabels(true);
        // Load the revision steps, the same as when the checks are completed. Without this,
        // picking a part after skipping the checks opened the Basic Checks step again.
        if (currentParagraphType && content[currentParagraphType]) {
            setParagraphContent(
                currentParagraphType === 'conclusion'
                    ? getDynamicConclusionSteps(essayDraft)
                    : (content[currentParagraphType].revisionSteps || content[currentParagraphType].steps)
            );
        }
    };

    const BRIDGE_PARTS = ['bridge_background', 'bridge_debate', 'bridge_counter'];

    const handleNavigateToBridgePart = (stepId: string) => {
        if (!paragraphContent) return;
        const idx = paragraphContent.findIndex(s => s.id === stepId);
        if (idx !== -1) setCurrentStepIndex(idx);
    };

    stepTitleRef.current = paragraphContent?.[currentStepIndex]?.title ?? '';

    // Keeps copies of the draft box as the student works, and notices when a lot of writing
    // disappears at once (a slip of the keyboard or a bug) so it can be put straight back.
    useEffect(() => {
        const active = currentView === 'essay' && !!currentParagraphType && writingMode === 'type';
        const prev = lastDraftRef.current;
        lastDraftRef.current = { text: active ? draftText : '', type: active ? currentParagraphType : null };
        const plain = (t: string) => t.replace(/➜\s?/g, '').trim();

        if (!active || prev.type !== currentParagraphType) {
            // Leaving a paragraph: keep its last state.
            if (prev.type) addWorkVersion(prev.text, 'typing', prev.type, '');
            setRemovedTextOffer(null);
            if (!active) return;
        } else if (!skipRemovalCheckRef.current && plain(prev.text).length - plain(draftText).length >= 40) {
            addWorkVersion(prev.text, 'before-delete', currentParagraphType, stepTitleRef.current);
            setRemovedTextOffer(prev.text);
        }
        skipRemovalCheckRef.current = false;

        const timer = window.setTimeout(() => {
            addWorkVersion(draftText, 'typing', currentParagraphType, stepTitleRef.current);
        }, 1500);
        return () => window.clearTimeout(timer);
    }, [draftText, currentParagraphType, currentView, writingMode]);

    // The "put it back" offer goes away by itself; the copy stays in "Lost work?".
    useEffect(() => {
        if (removedTextOffer === null) return;
        const timer = window.setTimeout(() => setRemovedTextOffer(null), 60000);
        return () => window.clearTimeout(timer);
    }, [removedTextOffer]);

    const restoreDraftText = (text: string) => {
        addWorkVersion(draftText, 'before-restore', currentParagraphType, stepTitleRef.current);
        skipRemovalCheckRef.current = true;
        setRemovedTextOffer(null);
        setDraftText(text);
    };

    const captureSnapshot = useCallback((trigger: WritingSnapshot['trigger']) => {
        if (!currentParagraphType || writingMode !== 'type') return;
        const step = paragraphContent?.[currentStepIndex];
        const text = cleanArrows(draftText);
        const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        const snapshot: WritingSnapshot = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            timestamp: Date.now(),
            stepId: step?.id ?? (trigger === 'complete' ? 'complete' : 'unknown'),
            stepTitle: step?.title ?? (trigger === 'complete' ? 'Paragraph Complete' : 'Unknown'),
            paragraphType: currentParagraphType,
            draftText: text,
            wordCount,
            trigger,
        };
        setCurrentSnapshots(prev => [...prev, snapshot]);
    }, [paragraphContent, currentStepIndex, draftText, currentParagraphType, writingMode]);

    // True for spelling-mechanics checks that currently have no problems to show.
    const checkStepHasNothingToFix = (stepId: string) => {
        if (stepId === 'spaces_check') return writingMode === 'handwrite' || findMissingSpaceIndices(draftText).length === 0;
        if (stepId === 'capitalization_check') return findCapitalizationIndices(draftText).length === 0;
        return false;
    };

    const handleStepAdvancement = () => {
        captureSnapshot('next');
        if (currentView === 'essay' && writingMode === 'type') addWorkVersion(draftText, 'next', currentParagraphType, stepTitleRef.current);
        autoSaveParagraph();
        handleRevisionsChecked();
        let nextIdx = currentStepIndex + 1;
        const totalSteps = paragraphContent?.length || 0;

        const currentStep = paragraphContent?.[currentStepIndex];

        // Bridge part completion — return to bridge_intro until all 3 done, then advance to thesis
        if (currentParagraphType === 'introduction' && currentStep && BRIDGE_PARTS.includes(currentStep.id) && paragraphContent) {
            const newCompleted = completedBridgeParts.includes(currentStep.id)
                ? completedBridgeParts
                : [...completedBridgeParts, currentStep.id];
            setCompletedBridgeParts(newCompleted);
            const allDone = BRIDGE_PARTS.every(id => newCompleted.includes(id));
            if (allDone) {
                const thesisIdx = paragraphContent.findIndex(s => s.id === 'thesis');
                if (thesisIdx !== -1) { setCurrentStepIndex(thesisIdx); return; }
            } else {
                const bridgeIntroIdx = paragraphContent.findIndex(s => s.id === 'bridge_intro');
                if (bridgeIntroIdx !== -1) { setCurrentStepIndex(bridgeIntroIdx); return; }
            }
        }
        
        // Smart skipping for checks (both in revision and normal flow)
        if (paragraphContent) {
            while (nextIdx < totalSteps) {
                const nextStep = paragraphContent[nextIdx];
                let hasIssues = true;

                if (nextStep.id === 'spaces_check') {
                    hasIssues = writingMode === 'handwrite' ? false : findMissingSpaceIndices(draftText).length > 0;
                } else if (nextStep.id === 'capitalization_check') {
                    hasIssues = findCapitalizationIndices(draftText).length > 0;
                } else if (nextStep.id === 'argumentative_check' && (isRevisionMode && !hasCompletedPreRevisionChecks)) {
                    const paragraphs = draftText.split('\n\n');
                    let focusSentences: string[] = [];
                    paragraphs.forEach((para) => {
                        const paraSentences = getSentences(para);
                        if (para.includes('➜')) {
                            focusSentences = paraSentences;
                        }
                    });
                    const sentencesToCheck = focusSentences.length > 0 ? focusSentences : getSentences(draftText);
                    const broken = findBrokenQuoteIndices(sentencesToCheck);
                    const nested = findNestedDoubleQuoteIndices(sentencesToCheck);
                    const citationPunct = findCitationPunctuationErrors(sentencesToCheck);
                    hasIssues = broken.length > 0 || nested.length > 0 || citationPunct.length > 0;
                }

                if (hasIssues) break;
                nextIdx++;
            }
        }
        
        if (currentParagraphType === 'body3' && isRevisionMode && nextIdx < totalSteps) {
            // Skip irrelevant steps for Body Paragraph 3
            while (nextIdx < totalSteps) {
                const nextStep = paragraphContent![nextIdx];
                const isCounterStep = nextStep.id.includes('counter') || nextStep.stepType === 'rebuttal' || nextStep.id === 'conclusion_sentence_counter';
                const isStandardStep = nextStep.id === 'evidence1' || nextStep.id === 'analyze1' || nextStep.id === 'evidence2' || nextStep.id === 'analyze2' || nextStep.id === 'conclusion_sentence';
                
                if (bp3RevisionType === 'counter' && isStandardStep) {
                    nextIdx++;
                    continue;
                }
                if (bp3RevisionType === 'reason' && isCounterStep) {
                    nextIdx++;
                    continue;
                }
                break;
            }
        }

        if (nextIdx < totalSteps && paragraphContent) {
            const nextStep = paragraphContent[nextIdx];
            if (nextStep.id === 'check_mixed_force_counter' && hasAddedCounterEvidence) {
                nextIdx++;
            }
        }

        // Skip revision steps that have no labeled sentences — only during the revision-menu phase
        // and only when labeling was actually done (sentenceLabels has at least one entry).
        // Structural anchor steps (topic sentence, conclusion) are always included.
        if (isRevisionMode && hasCompletedPreRevisionChecks && revisionPhase !== 'post_checks' && paragraphContent) {
            const hasAnyLabels = Object.values(sentenceLabels).some(arr => arr.length > 0);
            const ALWAYS_REVISE = new Set([
                'topic_sentence', 'conclusion_sentence', 'conclusion_sentence_counter',
            ]);
            if (hasAnyLabels) {
                while (nextIdx < totalSteps) {
                    const nextStep = paragraphContent[nextIdx];
                    const labelCount = (sentenceLabels[nextStep.id]?.length ?? 0);
                    if (!ALWAYS_REVISE.has(nextStep.id) && labelCount === 0) {
                        nextIdx++;
                    } else {
                        break;
                    }
                }
            }
        }

        if (nextIdx >= totalSteps) {
            if (isRevisionMode) {
                if (!hasCompletedPreRevisionChecks) {
                    setHasCompletedPreRevisionChecks(true);
                    setRevisionPhase('menu');
                    setCurrentStepIndex(-1);
                    setShowPartLabels(true);
                    if (currentParagraphType && content[currentParagraphType]) {
                        setParagraphContent(
                            currentParagraphType === 'conclusion'
                                ? getDynamicConclusionSteps(essayDraft)
                                : (content[currentParagraphType].revisionSteps || content[currentParagraphType].steps)
                        );
                    }
                } else if (revisionPhase === 'post_checks') {
                    setRevisionPhase('audio_prompt');
                } else {
                    // Finished revising parts, now do post-checks
                    setRevisionPhase('post_checks');
                    // Post checks include flow check, repetition check, and re-running pre-checks if new errors exist
                    const postSteps: Step[] = [...finalCheckingSequence];
                    
                    // Check if pre-checks have new issues
                    const sentences = getSentences(draftText);
                    if (writingMode !== 'handwrite' && findMissingSpaceIndices(draftText).length > 0) postSteps.push(spacesCheckStep);
                    if (findCapitalizationIndices(draftText).length > 0) postSteps.push(capitalizationCheckStep);
                    if (findBrokenQuoteIndices(sentences).length > 0 || findNestedDoubleQuoteIndices(sentences).length > 0 || findCitationPunctuationErrors(sentences).length > 0) {
                        postSteps.push(argumentativeCheckStep);
                    }
                    
                    setParagraphContent(postSteps);
                    setCurrentStepIndex(0);
                }
            } else {
                handleFinishWriting();
            }
        } else {
            setCurrentStepIndex(nextIdx);
        }
    };

    const handleGuidancePrevious = () => {
        if (showWritingModeScreen) {
            setShowWritingModeScreen(false);
            setShowAudioPreference(true);
            return;
        }
        if (showTimerConfig) {
            setShowTimerConfig(false);
            if (isRevisionMode) {
                setShowAudioPreference(true);
            } else if (currentParagraphType && content[currentParagraphType].initialQuestion) {
                // Back to the paragraph's setup question
                setParagraphContent(null);
            } else {
                setParagraphContent(null);
                setShowModeSelection(true);
            }
            return;
        }

        if (showModeSelection) {
            setShowModeSelection(false);
            setShowEasyModeConfirm(false);
            setShowWritingModeScreen(true);
            return;
        }

        if (showAudioPreference) {
            setShowAudioPreference(false);
            if (writingFromReviseSelect) {
                // Back to the Revision Mode list of paragraphs
                setWritingFromReviseSelect(false);
                setIsRevisionMode(true);
                setWelcomeInitialStep('revise_select');
                setCurrentView('welcome');
                return;
            }
            setCurrentParagraphType(null);
            return;
        }

        if (isRevisionMode && revisionPhase === 'post_checks') {
            if (currentStepIndex === 0) {
                setHasCompletedPreRevisionChecks(true);
                setRevisionPhase('menu');
                if (currentParagraphType) {
                    const rSteps = currentParagraphType === 'conclusion'
                        ? getDynamicConclusionSteps(essayDraft)
                        : (content[currentParagraphType].revisionSteps || content[currentParagraphType].steps);
                    if (rSteps) setParagraphContent(rSteps);
                }
                setCurrentStepIndex(-1);
            } else {
                let prev = currentStepIndex - 1;
                while (prev > 0 && paragraphContent && checkStepHasNothingToFix(paragraphContent[prev].id)) prev--;
                setCurrentStepIndex(prev);
            }
            return;
        }

        if (isRevisionMode && !hasCompletedPreRevisionChecks) {
            if (currentStepIndex === 0) {
                if (paragraphContent && paragraphContent[0]?.id === 'flow_check') {
                    // Came from final checks (Finish Revision button) — go back to revision menu
                    setHasCompletedPreRevisionChecks(true);
                    setRevisionPhase('menu');
                    if (currentParagraphType) {
                        const rSteps = currentParagraphType === 'conclusion'
                            ? getDynamicConclusionSteps(essayDraft)
                            : (content[currentParagraphType].revisionSteps || content[currentParagraphType].steps);
                        if (rSteps) setParagraphContent(rSteps);
                    }
                    setCurrentStepIndex(-1);
                } else {
                    // Initial basic checks — return to paragraph selection
                    setWelcomeInitialStep('revise_select');
                    setCurrentView('welcome');
                    setPendingParagraphType(null);
                }
            } else {
                // Don't send the student back to a check that has nothing to fix
                let prev = currentStepIndex - 1;
                while (prev > 0 && paragraphContent && checkStepHasNothingToFix(paragraphContent[prev].id)) prev--;
                setCurrentStepIndex(prev);
            }
        } else {
            let prevIdx = currentStepIndex - 1;
            // Write mode: Back from the first end-of-paragraph check returns to the last writing
            // step. (The basic checks in between move forward by themselves when there is
            // nothing to fix, which used to bounce the student straight back to this check.)
            if (!isRevisionMode && paragraphContent && paragraphContent[currentStepIndex]?.id === 'flow_check') {
                const firstCheckIdx = paragraphContent.findIndex(s => s.id === 'pre_revision_check');
                if (firstCheckIdx > 0) { setCurrentStepIndex(firstCheckIdx - 1); return; }
            }
            // Bridge parts always go Back to the bridge_intro overview
            if (currentParagraphType === 'introduction' && paragraphContent) {
                const currentStep = paragraphContent[currentStepIndex];
                if (currentStep && BRIDGE_PARTS.includes(currentStep.id)) {
                    const bridgeIntroIdx = paragraphContent.findIndex(s => s.id === 'bridge_intro');
                    if (bridgeIntroIdx !== -1) { setCurrentStepIndex(bridgeIntroIdx); return; }
                }
            }
            // Skip irrelevant steps when going back in revision pre-checks
            if (isRevisionMode && !hasCompletedPreRevisionChecks && paragraphContent) {
                while (prevIdx >= 0) {
                    const prevStep = paragraphContent[prevIdx];
                    // Don't send the student back to a check that has nothing to fix
                    if (prevStep.id === 'spaces_check' && (writingMode === 'handwrite' || findMissingSpaceIndices(draftText).length === 0)) {
                        prevIdx--;
                        continue;
                    }
                    if (prevStep.id === 'capitalization_check' && findCapitalizationIndices(draftText).length === 0) {
                        prevIdx--;
                        continue;
                    }
                    break;
                }
            }
            if (prevIdx >= 0) setCurrentStepIndex(prevIdx);
            else if (currentStepIndex === 0 && isRevisionMode) setCurrentStepIndex(-1);
            else if (currentStepIndex === -1 && isRevisionMode) {
                // Go back to pre-checks
                setHasCompletedPreRevisionChecks(false);
                setRevisionPhase('checking');
                setParagraphContent(initialCheckingSequence);
                let lastCheck = initialCheckingSequence.length - 1;
                while (lastCheck > 0 && checkStepHasNothingToFix(initialCheckingSequence[lastCheck].id)) lastCheck--;
                setCurrentStepIndex(lastCheck);
            }
            else if (currentStepIndex === 0 && !isRevisionMode) {
                // Back from first writing step — return to pre-writing setup screens
                setParagraphContent(null);
                setShowWritingModeScreen(true);
            }
            else resetState();
        }
    };

    const handleSentenceLabelToggle = (sentenceIndex: number) => {
        if (!activeLabelingPart) return;
        setSentenceLabels(prev => {
            const current = prev[activeLabelingPart] || [];
            const newLabels = current.includes(sentenceIndex) 
                ? current.filter(i => i !== sentenceIndex)
                : [...current, sentenceIndex];
            return { ...prev, [activeLabelingPart]: newLabels };
        });
    };

    const handleLabelSentence = (partId: string, sentenceIndex: number, shift: boolean = false) => {
        if (shift) labelsAlreadyShiftedRef.current = true;
        setSentenceLabels(prev => {
            const next = { ...prev };
            if (sentenceIndex === -1) {
                delete next[partId];
                return next;
            }
            if (shift) {
                Object.keys(next).forEach(key => {
                    next[key] = next[key].map(idx => idx >= sentenceIndex ? idx + 1 : idx);
                });
            }
            const current = next[partId] || [];
            if (current.includes(sentenceIndex)) return next;
            return { ...next, [partId]: [...current, sentenceIndex] };
        });
    };

    return (
        <div className="flex flex-col h-screen bg-slate-100 overflow-hidden relative">
            <DraftHistoryModal 
                isOpen={showHistoryModal} 
                onClose={() => setShowHistoryModal(false)} 
                onRecoverWork={() => { setShowHistoryModal(false); setShowRecoverModal(true); }}
                drafts={savedDrafts} 
                onRevise={(id) => {
                    handleReviseDraft(id);
                    setShowHistoryModal(false);
                    setCurrentView('welcome');
                }}
                onRename={handleRenameDraft}
                onArchive={handleArchiveDraft}
                onViewHistory={(id) => {
                    const draft = savedDrafts.find(d => d.id === id) ?? null;
                    setViewingHistoryDraft(draft);
                    setShowHistoryModal(false);
                    setShowWritingHistoryModal(true);
                }}
                autoAudio={autoAudio}
            />
            {exportNotice && (
                <div role="status" className={`fixed top-3 left-1/2 -translate-x-1/2 z-[700] max-w-xl w-[calc(100%-2rem)] rounded-xl border-2 px-4 py-3 shadow-xl flex items-center justify-between gap-3 text-sm font-bold ${exportNotice.kind === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-blue-50 border-blue-200 text-blue-900'}`}>
                    <span>
                        {exportNotice.kind === 'working' && 'Making your Google Doc... If a Google sign-in window opens, finish signing in.'}
                        {exportNotice.kind === 'done' && <>Google Doc created for &ldquo;{exportNotice.name}&rdquo;!</>}
                        {exportNotice.kind === 'error' && <>Your work is saved in this browser, but the Google Doc was not made{exportNotice.message ? ` (${exportNotice.message})` : ''}. You can try again from Saved Drafts.</>}
                    </span>
                    <div className="flex items-center gap-3 flex-shrink-0">
                        {exportNotice.kind === 'done' && exportNotice.url && (
                            <a href={exportNotice.url} target="_blank" rel="noopener noreferrer" className="bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 font-bold text-xs">Open Google Doc ↗</a>
                        )}
                        <button onClick={() => setExportNotice(null)} className="text-xs font-black uppercase opacity-70 hover:opacity-100">Dismiss</button>
                    </div>
                </div>
            )}
            <RecoverWorkModal
                isOpen={showRecoverModal}
                onClose={() => setShowRecoverModal(false)}
                currentParagraphType={currentView === 'essay' && writingMode === 'type' ? currentParagraphType : null}
                onRestore={(v: WorkVersion) => restoreDraftText(v.text)}
            />
            {removedTextOffer !== null && (
                <div role="alert" className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[650] bg-slate-900 text-white rounded-2xl shadow-2xl px-5 py-4 flex items-center gap-4 max-w-[92vw]">
                    <span className="font-bold">Some of your writing was just removed.</span>
                    <button onClick={() => restoreDraftText(removedTextOffer)} className="bg-amber-400 text-slate-900 font-black px-4 py-2 rounded-lg hover:bg-amber-300 whitespace-nowrap">Put it back</button>
                    <button onClick={() => setRemovedTextOffer(null)} className="text-slate-300 font-bold hover:text-white whitespace-nowrap">I meant to</button>
                </div>
            )}
            <WritingHistoryModal
                isOpen={showWritingHistoryModal}
                onClose={() => setShowWritingHistoryModal(false)}
                draftName={viewingHistoryDraft?.name ?? 'Current Session'}
                snapshots={viewingHistoryDraft?.versionHistory ?? currentSnapshots}
            />
            <OutlineHistoryModal
                isOpen={showOutlineModal}
                onClose={() => setShowOutlineModal(false)} 
                outlines={savedOutlines} 
                autoAudio={autoAudio} 
                onArchive={handleArchiveOutline}
            />
            <HelpPopup isOpen={showHelpPopup} onClose={() => setShowHelpPopup(false)} autoAudio={autoAudio} />
            <ReportProblemModal
                isOpen={showReportProblemModal}
                onClose={() => setShowReportProblemModal(false)}
                appState={reportAppState}
            />
            {/* Floating "Report a problem" button — always visible */}
            <button
                onClick={() => setShowReportProblemModal(true)}
                className="fixed bottom-3 right-3 z-40 bg-white/80 backdrop-blur-sm border border-slate-200 text-slate-400 hover:text-slate-600 hover:border-slate-300 hover:bg-white rounded-full px-2.5 py-1 text-xs font-medium shadow-sm transition-all flex items-center gap-1"
                title="Report a problem"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
                Report a problem
            </button>
            {showDraftNamingModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[500]">
                    <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                        <h3 className="text-xl font-black text-slate-800 mb-1">Name Your Draft</h3>
                        <p className="text-slate-500 text-sm mb-5 leading-relaxed">
                            {pendingSaveType === 'quiz'
                                ? "We've suggested a name based on your draft — just click Save to use it, or type a new one."
                                : 'Consider naming your draft after the main topic plus "essay" or "draft" to make it easy to find later.'}
                        </p>
                        <input
                            type="text"
                            value={draftNameInput}
                            onChange={e => setDraftNameInput(e.target.value)}
                            placeholder="e.g. Climate Change Essay"
                            className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 text-base mb-5 focus:outline-none focus:border-indigo-400"
                            autoFocus
                            onKeyDown={e => { if (e.key === 'Enter') handleConfirmDraftName(); }}
                        />
                        <div className="flex gap-3">
                            <button onClick={handleConfirmDraftName} className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-md">Save</button>
                            {pendingSaveType !== 'quiz' && (
                                <button onClick={() => { setShowDraftNamingModal(false); setPendingSaveType(null); }} className="px-5 py-3 rounded-xl font-bold text-slate-500 border-2 border-slate-200 hover:bg-slate-50">Cancel</button>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {showPerformanceSummary && <PerformanceSummaryScreen />}
            
            {showPostFinishSummary && (
                <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[1000] p-4 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl overflow-hidden animate-scaleIn p-10 text-center">
                        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-12 h-12">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                        </div>
                        
                        <h2 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">Great job! Paragraph Finished.</h2>
                        <p className="text-lg text-slate-500 mb-10 font-medium leading-relaxed">
                            Your progress has been saved. What would you like to do next?
                        </p>
                        
                        <div className="flex flex-col gap-4">
                            {(() => {
                                const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
                                const currentIndex = order.indexOf(currentParagraphType!);
                                const nextIndex = currentIndex + 1;
                                if (nextIndex < order.length) {
                                    const nextType = order[nextIndex];
                                    const label = nextType === 'introduction' ? 'Introduction' : 
                                                 nextType === 'body1' ? 'Body 1' :
                                                 nextType === 'body2' ? 'Body 2' :
                                                 nextType === 'body3' ? 'Body 3' : 'Conclusion';
                                    return (
                                        <button 
                                            onClick={handleWriteNextParagraph}
                                            className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-indigo-700 shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3 border-b-4 border-indigo-800"
                                        >
                                            Write {label} Paragraph
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                            </svg>
                                        </button>
                                    );
                                }
                                return null;
                            })()}
                            
                            <div className="grid grid-cols-2 gap-4">
                                <button 
                                    onClick={() => { setShowPostFinishSummary(false); setShowHistoryModal(true); resetState(); }}
                                    className="bg-white border-4 border-slate-200 text-slate-600 py-4 rounded-2xl font-black text-lg hover:bg-slate-50 transition-all hover:scale-105 active:scale-95"
                                >
                                    Saved Drafts
                                </button>
                                <button 
                                    onClick={() => { setShowPostFinishSummary(false); handleStartRevision(currentParagraphType!, draftText); }}
                                    className="bg-indigo-50 border-4 border-indigo-100 text-indigo-700 py-4 rounded-2xl font-black text-lg hover:bg-white transition-all hover:scale-105 active:scale-95"
                                >
                                    Revise it
                                </button>
                            </div>
                            
                            <button 
                                onClick={() => { setShowPostFinishSummary(false); resetState(); setCurrentView('welcome'); }}
                                className="text-slate-400 font-bold hover:text-slate-600 transition-colors mt-2"
                            >
                                Back to Main Menu
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {quizPending && <RetrievalPractice questions={quizQuestions} onComplete={handleQuizComplete} autoAudio={autoAudio} onToggleAudio={() => { setAutoAudio(!autoAudio); if (autoAudio) stopSpeech(); }} onViewDrafts={() => setShowHistoryModal(true)} onViewOutlines={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} onBack={resetState} onSaveAndMenu={handleSaveAndMenu} finalTime={formatTime(timerSeconds)} />}
            {!quizPending && (
                <div className="fixed top-4 right-4 z-[20000] pointer-events-auto flex items-center gap-3">
                    <button onClick={() => { setAutoAudio(!autoAudio); if (autoAudio) stopSpeech(); }} className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-xs font-black shadow-lg transition-all border ${autoAudio ? 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700' : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50'}`}>
                        <SpeakerWaveIcon className="w-4 h-4" /><span className="hidden sm:inline">{autoAudio ? 'STOP READ-ALOUD' : 'START READ-ALOUD'}</span>
                    </button>
                </div>
            )}
            {showInactivityModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[500] p-4">
                    <div className="bg-white p-10 rounded-[2rem] shadow-2xl text-center max-sm:max-w-xs">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <h3 className="text-3xl font-black text-indigo-900">Are you still there?</h3>
                            <button onClick={() => speak("Are you still there? Your timer has been paused. Press resume to keep working!")} className="flex-shrink-0 p-2 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-all" aria-label="Read aloud"><SpeakerWaveIcon className="w-6 h-6" /></button>
                        </div>
                        <p className="text-slate-600 font-bold mb-8 text-lg">Your timer has been paused. Press resume to keep working!</p>
                        <button onClick={() => { stopSpeech(); setShowInactivityModal(false); setIsTimerRunning(true); lastActivityRef.current = Date.now(); }} className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-indigo-700 shadow-xl">I'm Back! Resume</button>
                    </div>
                </div>
            )}
            {currentView === 'welcome' && (
                <WelcomeScreen 
                    onNavigate={(view) => { setIsRevisionMode(false); setInInitialReviseFlow(false); setCurrentView(view); }} 
                    onViewDrafts={() => setShowHistoryModal(true)} 
                    onViewOutlines={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} 
                    onStartRevision={handleStartRevision} 
                    onStartWritingPara={handleStartWritingPara}
                    onStartFullRevision={handleStartFullRevision}
                    onStartReviseFlow={handleStartReviseFlow}
                    onBackToTimerConfig={handleBackToTimerConfig}
                    onShowHelp={() => setShowHelpPopup(true)} 
                    initialStep={welcomeInitialStep} 
                    initialSelectedType={pendingParagraphType} 
                    essayDraft={essayDraft} 
                    onResetEssayDraft={() => setEssayDraft(null)}
                    autoAudio={autoAudio}
                />
            )}
            {currentView === 'outline' && <OutlineBuilder onBack={resetState} onComplete={() => setCurrentView('essay')} onViewDrafts={() => setShowHistoryModal(true)} onViewOutlines={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} autoAudio={autoAudio} />}
            {currentView === 'essay' && (
                <div className="flex-grow flex flex-col h-full overflow-hidden">
                    {showAudioPreference ? (
                        <div className="flex-grow flex flex-col items-center justify-center">
                            <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full mx-4">
                                {currentParagraphType && <ParagraphReinforcement type={currentParagraphType} />}
                                <div className="flex items-center justify-center gap-3 mb-8">
                                    <p className="text-2xl text-slate-700 font-bold leading-relaxed">Do you want to hear the directions read out loud?</p>
                                    <button onClick={() => speak("Do you want to hear the directions read out loud?")} className="flex-shrink-0 p-2 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-all" aria-label="Read question aloud"><SpeakerWaveIcon className="w-6 h-6" /></button>
                                </div>
                                <div className="flex gap-4">
                                  <button onClick={() => { stopSpeech(); setAutoAudio(true); setShowAudioPreference(false); if (isRevisionMode) setShowTimerConfig(true); else setShowWritingModeScreen(true); }} className="flex-1 bg-indigo-600 text-white px-8 py-4 rounded-lg font-bold text-xl hover:bg-indigo-700 shadow-md transition-all active:scale-95">Yes</button>
                                  <button onClick={() => { stopSpeech(); setAutoAudio(false); setShowAudioPreference(false); if (isRevisionMode) setShowTimerConfig(true); else setShowWritingModeScreen(true); }} className="flex-1 border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-lg font-bold text-xl hover:bg-slate-50 transition-all active:scale-95">No</button>
                                </div>
                            </div>
                            <NavigationFooter />
                        </div>
                    ) : showTimerConfig ? (
                        <TimerConfigScreen />
                    ) : showWritingModeScreen ? (
                        <div className="flex-grow flex flex-col items-center justify-center">
                            <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full mx-4">
                                {currentParagraphType && <ParagraphReinforcement type={currentParagraphType} />}
                                <p className="mb-8 text-2xl text-slate-700 font-bold leading-relaxed">How will you write your paragraph?</p>
                                <div className="flex gap-4">
                                  <button onClick={() => { stopSpeech(); handleWritingModeChoice('type'); }} className="flex-1 bg-indigo-600 text-white px-8 py-4 rounded-lg font-bold text-xl hover:bg-indigo-700 shadow-md transition-all active:scale-95">Type it here</button>
                                  <button onClick={() => { stopSpeech(); handleWritingModeChoice('handwrite'); }} className="flex-1 border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-lg font-bold text-xl hover:bg-slate-50 transition-all active:scale-95">On paper</button>
                                </div>
                            </div>
                            <NavigationFooter />
                        </div>
                    ) : showModeSelection ? (
                        <div className="flex-grow flex flex-col items-center justify-center">
                            <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-lg w-full mx-4">
                                {currentParagraphType && <ParagraphReinforcement type={currentParagraphType} />}
                                <p className="text-2xl text-slate-700 font-bold mb-8 leading-relaxed">How would you like to write?</p>
                                <div className="flex flex-col gap-4">
                                    <button
                                        onClick={() => handleModeSelected(false)}
                                        className="w-full bg-indigo-600 text-white px-8 py-5 rounded-xl font-black text-xl hover:bg-indigo-700 shadow-md transition-all active:scale-95"
                                    >
                                        Normal Mode
                                    </button>
                                    <p className="text-sm text-slate-500 font-medium -mt-1">Choose your own strategies and sentence starters</p>
                                    <button
                                        onClick={() => setShowEasyModeConfirm(true)}
                                        className="w-full bg-white border-2 border-slate-200 text-slate-700 px-8 py-5 rounded-xl font-black text-xl hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 mt-2"
                                    >
                                        Easy Mode
                                    </button>
                                    <p className="text-sm text-slate-500 font-medium -mt-1">
                                        One simple sentence starter per step — no choices to make.<br/>
                                        <span className="text-amber-600 font-bold">Only use this if it is your first time writing this type of paragraph, or if you haven't written one in a long time and aren't ready to make creative choices yet.</span>
                                    </p>
                                </div>
                            </div>
                            <NavigationFooter />
                            {showEasyModeConfirm && (
                                <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[500] backdrop-blur-sm">
                                    <div className="bg-white rounded-[2rem] shadow-2xl p-10 w-full max-w-md text-center">
                                        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8 text-amber-500">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                                            </svg>
                                        </div>
                                        <div className="flex items-center justify-center gap-3 mb-4">
                                            <h3 className="text-2xl font-black text-slate-800">Use Easy Mode?</h3>
                                            <button
                                                onClick={() => speak("Use Easy Mode? Easy Mode gives you one simple sentence starter per step — no choices to make. It is designed for students who are writing this type of paragraph for the very first time, or who haven't written one in a long time and are not yet ready to make creative choices. If you have written this type of paragraph before and are ready to make your own choices, use Normal Mode instead.")}
                                                className="flex-shrink-0 p-2 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-all"
                                                aria-label="Read aloud"
                                            >
                                                <SpeakerWaveIcon className="w-6 h-6" />
                                            </button>
                                        </div>
                                        <p className="text-slate-600 font-medium leading-relaxed mb-8">
                                            Easy Mode gives you one simple sentence starter per step — no choices to make. It is designed for students who are writing this type of paragraph for the very first time, or who haven't written one in a long time and are not yet ready to make creative choices.
                                            <br /><br />
                                            If you have written this type of paragraph before and are ready to make your own choices, use <strong>Normal Mode</strong> instead.
                                        </p>
                                        <div className="flex flex-col gap-3">
                                            <button
                                                onClick={() => { setShowEasyModeConfirm(false); handleModeSelected(true); }}
                                                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black text-lg hover:bg-indigo-700 shadow-md"
                                            >
                                                Yes, use Easy Mode
                                            </button>
                                            <button
                                                onClick={() => { setShowEasyModeConfirm(false); handleModeSelected(false); }}
                                                className="w-full bg-white border-2 border-slate-200 text-slate-600 py-4 rounded-xl font-black text-lg hover:bg-slate-50"
                                            >
                                                Use Normal Mode instead
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : !currentParagraphType ? (
                        <div className="flex-grow flex flex-col items-center justify-center p-4 overflow-y-auto">
                            <button onClick={() => resetState()} className="absolute top-4 left-4 text-slate-500 font-bold hover:text-indigo-600 transition-colors">← Back to Menu</button>
                            <h2 className="text-3xl font-black text-indigo-900 mb-8 mt-8">Which paragraph are you writing?</h2>
                            <div className="flex flex-col gap-6 max-w-4xl w-full mb-12 px-4">
                                <div className="flex justify-center"><div className="w-full sm:w-1/3"><ParagraphButton type="introduction" /></div></div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6"><ParagraphButton type="body1" /><ParagraphButton type="body2" /><ParagraphButton type="body3" /></div>
                                <div className="flex justify-center"><div className="w-full sm:w-1/3"><ParagraphButton type="conclusion" /></div></div>
                            </div>
                            <div className="pt-8 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-4xl pb-12 px-4">
                                <button onClick={() => setCurrentView('outline')} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">Outline Builder</button>
                                <button onClick={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">Saved Outlines</button>
                                <button onClick={() => setShowHistoryModal(true)} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">Saved Drafts</button>
                                <button onClick={() => { setViewingHistoryDraft(null); setShowWritingHistoryModal(true); }} className="p-4 bg-white rounded-xl text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-200 shadow-sm">✏️ Writing History</button>
                            </div>
                            {showDraftSelectionModal && (
                                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[200] backdrop-blur-sm">
                                    <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                                        <h3 className="text-3xl font-black mb-6 text-center text-indigo-900 tracking-tight">Add to an Existing Draft?</h3>
                                        <div className="flex-grow overflow-y-auto pr-2 space-y-3 mb-6 scrollbar-thin scrollbar-thumb-slate-200">
                                            {savedDrafts.filter(d => !d.archived).map(d => {
                                                const essayText = formatEssayForExport(d);
                                                const words = getWordCount(essayText);
                                                
                                                const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
                                                let paragraphs = 0;
                                                order.forEach(type => {
                                                    const text = d.parts[type];
                                                    if (text && text.trim().length > 0) {
                                                        paragraphs += text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
                                                    }
                                                });
                                                if (paragraphs === 0 && d.fullText) {
                                                    paragraphs = getParagraphCount(d.fullText);
                                                }

                                                // Get a snippet of the first available part
                                                let preview = "";
                                                for (const type of order) {
                                                    if (d.parts[type]) {
                                                        preview = d.parts[type]!.substring(0, 150) + (d.parts[type]!.length > 150 ? '...' : '');
                                                        break;
                                                    }
                                                }

                                                return (
                                                    <button 
                                                        key={d.id} 
                                                        onClick={() => handleDraftSelection(d.id)} 
                                                        className="w-full p-5 border-2 border-slate-100 rounded-2xl hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-left flex flex-col gap-2 group"
                                                    >
                                                        <div className="flex justify-between items-start">
                                                            <span className="font-black text-xl text-slate-800 group-hover:text-indigo-700 transition-colors uppercase tracking-tight">{d.name}</span>
                                                            <div className="flex gap-2">
                                                                <span className="bg-white px-2 py-0.5 rounded text-[10px] font-black text-slate-400 border border-slate-100 uppercase">{paragraphs} {paragraphs === 1 ? 'para' : 'paras'}</span>
                                                                <span className="bg-white px-2 py-0.5 rounded text-[10px] font-black text-slate-400 border border-slate-100 uppercase">{words} {words === 1 ? 'word' : 'words'}</span>
                                                            </div>
                                                        </div>
                                                        {preview && <p className="text-sm text-slate-500 font-medium line-clamp-2 leading-relaxed italic">{preview}</p>}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <div className="flex flex-col gap-3">
                                            <button onClick={() => handleDraftSelection('new')} className="w-full py-4 border-4 border-indigo-600 text-indigo-600 rounded-2xl font-black text-xl hover:bg-indigo-50 transition-all shadow-lg active:scale-95">Create a New Draft Instead</button>
                                            <button onClick={() => setShowDraftSelectionModal(false)} className="text-slate-400 font-bold hover:text-slate-600">Cancel</button>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {showDraftOverlapWarning && (
                                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                                    <div className="bg-white p-8 rounded-xl shadow-xl text-center max-sm:max-w-xs">
                                        <p className="mb-6 text-xl text-slate-700 font-medium leading-relaxed">You already have a draft for this paragraph. <br/><br/> Do you want to edit it or start a new draft?</p>
                                        <div className="flex flex-col gap-3">
                                            <button onClick={() => {
                                                if (pendingParagraphType && essayDraft?.parts[pendingParagraphType]) {
                                                    setShowDraftOverlapWarning(false);
                                                    handleStartRevision(pendingParagraphType, essayDraft.parts[pendingParagraphType]);
                                                }
                                            }} className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-md">Edit/Revise My Draft</button>
                                            <button onClick={() => handleDraftSelection('new')} className="bg-white text-indigo-600 border-2 border-indigo-100 px-6 py-3 rounded-lg font-bold hover:bg-indigo-50">Start a new draft instead</button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        showBody3ReasonWarning ? (
                            <div className="flex-grow flex flex-col items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-lg w-full text-center border-4 border-amber-100">
                                    <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10 text-amber-600"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900 mb-4">Are you sure?</h3>
                                    <p className="text-xl text-slate-600 font-bold mb-10 leading-relaxed">
                                        Only choose "Third Reason" if you have been including counterarguments and rebuttals <span className="text-indigo-600">throughout</span> your other body paragraphs.
                                    </p>
                                    <div className="flex flex-col gap-4">
                                        <button 
                                            onClick={() => { setShowBody3ReasonWarning(false); setShowBody3MixChoice(true); }} 
                                            className="bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95"
                                        >
                                            Yes, I'm sure
                                        </button>
                                        <button 
                                            onClick={() => setShowBody3ReasonWarning(false)} 
                                            className="bg-white text-slate-500 py-4 rounded-2xl font-black text-lg hover:bg-slate-50 transition-all"
                                        >
                                            Wait, go back
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : showBody3MixChoice ? (
                            <div className="flex-grow flex flex-col items-center justify-center p-4">
                                <div className="bg-white p-12 rounded-[2rem] shadow-2xl text-center max-sm:max-w-xs">
                                    <ParagraphReinforcement type="body3" />
                                    <p className="mb-10 text-2xl text-slate-700 font-bold leading-relaxed">For this third reason, do you want to focus only on your side, or do you want to include a relevant counterargument?</p>
                                    <div className="grid grid-cols-1 gap-4">
                                        <button onClick={() => handleBody3ReasonChoice(false)} className="bg-indigo-600 text-white px-8 py-5 rounded-2xl w-full font-black text-xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95">Just focus on my side</button>
                                        <button onClick={() => handleBody3ReasonChoice(true)} className="bg-white text-indigo-600 border-4 border-indigo-50 px-8 py-5 rounded-2xl w-full font-black text-xl hover:bg-indigo-50 transition-all active:scale-95">Mix in a counterargument</button>
                                    </div>
                                </div>
                            </div>
                        ) : !paragraphContent ? (
                            <div className="flex-grow flex flex-col items-center justify-center">
                                <div className="bg-white p-10 rounded-xl shadow-xl text-center max-w-md w-full mx-4">
                                    {currentParagraphType && <ParagraphReinforcement type={currentParagraphType} />}
                                    <p className="mb-8 text-2xl text-slate-700 font-bold leading-relaxed">{content[currentParagraphType].initialQuestion?.prompt || "Setting up your paragraph..."}</p>
                                    <div className="space-y-4">
                                        {isRevisionMode ? (
                                            <button 
                                                onClick={() => { 
                                                    stopSpeech(); 
                                                    const defaultOption = (currentParagraphType === 'body3') ? 'counter' : 'focus';
                                                    proceedWithParaOption(currentParagraphType!, defaultOption); 
                                                    setHasCompletedPreRevisionChecks(true);
                                                    setCurrentStepIndex(0);
                                                }} 
                                                className="bg-indigo-600 text-white py-5 text-xl px-12 rounded-xl w-full font-black bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95"
                                            >
                                                Start
                                            </button>
                                        ) : (
                                            content[currentParagraphType].initialQuestion?.options.map(o => {
                                                const isChallenge = currentParagraphType === 'body3' ? o.key === 'reason' : o.key === 'counter';
                                                return (
                                                    <button 
                                                        key={o.key} 
                                                        onClick={() => { stopSpeech(); proceedWithParaOption(currentParagraphType!, o.key); }} 
                                                        className={`${isChallenge ? 'bg-slate-50 text-slate-500 border-2 border-slate-100 py-2.5 text-sm' : 'bg-indigo-600 text-white py-4 text-lg'} px-8 rounded-lg w-full font-bold hover:brightness-95 shadow-md transition-all active:scale-95`}
                                                    >
                                                        {o.label}
                                                    </button>
                                                );
                                            }) || null
                                        )}
                                    </div>
                                    {(!isRevisionMode && currentStepIndex === -1 && currentView === 'essay') && (
                                        <button onClick={handleGuidancePrevious} className="mt-6 text-indigo-600 font-bold hover:underline">← Back to pre-checks</button>
                                    )}
                                </div>
                                <NavigationFooter />
                            </div>
                        ) : (
                            <div className="flex-grow flex flex-col h-full overflow-hidden">
                                <TideBanner 
                                    steps={paragraphContent} 
                                    currentStepIndex={currentStepIndex} 
                                    currentParagraphType={currentParagraphType} 
                                    isRevisionMode={isRevisionMode}
                                    hasCompletedPreRevisionChecks={hasCompletedPreRevisionChecks}
                                    bodyParaRevisionType={bodyParaRevisionType}
                                    bp3RevisionType={bp3RevisionType}
                                    timerProps={{ seconds: timerSeconds, isRunning: isTimerRunning, onTogglePause: () => setIsTimerRunning(!isTimerRunning), isVisible: timerVisible, mode: timerMode, limitSeconds: timerLimitSeconds, isCollapsed: timerCollapsed, onToggleCollapse: () => setTimerCollapsed(!timerCollapsed) }} 
                                />
                                <div className="flex-grow flex flex-col md:flex-row h-full overflow-hidden relative">
                                    {revisionPhase === 'audio_prompt' && (
                                        <div className="absolute inset-0 bg-indigo-950/90 backdrop-blur-sm z-[400] flex items-center justify-center p-4">
                                            <div className="bg-white p-10 rounded-[2rem] shadow-2xl text-center max-w-lg w-full animate-fadeIn">
                                                <h3 className="text-3xl font-black text-indigo-900 mb-6">Almost Finished!</h3>
                                                <p className="text-slate-600 font-bold mb-10 text-xl leading-relaxed">Do you want to hear the paragraph out loud to check it one last time?</p>
                                                <div className="flex flex-col gap-4">
                                                    <button
                                                        onClick={() => {
                                                            stopSpeech();
                                                            setRevisionPhase('audio_playing');
                                                            const textToRead = toPlainText(getCurrentParagraphText());
                                                            if (textToRead.trim()) speak(textToRead);
                                                        }}
                                                        className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-indigo-700 shadow-xl transition-all hover:scale-105 active:scale-95"
                                                    >
                                                        Yes, let's hear it
                                                    </button>
                                                    <button onClick={() => { stopSpeech(); handleSaveAndMenu(); }} className="w-full bg-slate-100 text-slate-500 py-4 rounded-2xl font-black text-lg hover:bg-slate-200 transition-all">No, I'm finished</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    {revisionPhase === 'audio_playing' && (
                                        <div className="absolute inset-0 bg-indigo-950/90 backdrop-blur-sm z-[400] flex items-center justify-center p-4">
                                            <div className="bg-white p-10 rounded-[2rem] shadow-2xl text-center max-w-lg w-full animate-fadeIn">
                                                <div className="flex justify-center mb-6">
                                                    <div className="bg-indigo-100 p-4 rounded-full animate-pulse">
                                                        <SpeakerWaveIcon className="w-12 h-12 text-indigo-600" />
                                                    </div>
                                                </div>
                                                <h3 className="text-3xl font-black text-indigo-900 mb-4">Listening...</h3>
                                                <p className="text-slate-600 font-bold mb-10 text-lg">Listen carefully for any mistakes or things that sound "off". You can still edit the text while listening!</p>
                                                <button onClick={() => { stopSpeech(); handleSaveAndMenu(); }} className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-indigo-700 shadow-xl transition-all hover:scale-105 active:scale-95">Finished Listening</button>
                                            </div>
                                        </div>
                                    )}
                                    {revisionPhase === 'another_para_prompt' && (
                                        <div className="absolute inset-0 bg-indigo-950/95 backdrop-blur-md z-[400] flex items-center justify-center p-4">
                                            <div className="bg-white p-10 rounded-[2rem] shadow-2xl text-center max-w-2xl w-full animate-fadeIn">
                                                <h3 className="text-3xl font-black text-indigo-900 mb-4 uppercase tracking-tight">Paragraph Saved!</h3>
                                                <p className="text-slate-600 font-bold mb-10 text-xl">Do you want to revise another paragraph in the essay?</p>
                                                
                                                {(() => {
                                                    const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
                                                    const currentIndex = order.indexOf(currentParagraphType!);
                                                    const nextType = order.slice(currentIndex + 1).find(t => essayDraft?.parts[t]);
                                                    if (nextType) {
                                                        return (
                                                            <button 
                                                                onClick={() => handleStartRevision(nextType, essayDraft?.parts[nextType] || '')}
                                                                className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-indigo-700 shadow-xl transition-all hover:scale-105 active:scale-95 mb-8 flex items-center justify-center gap-3"
                                                            >
                                                                Revise Next: {content[nextType].title.replace(' Paragraph', '')}
                                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                                                </svg>
                                                            </button>
                                                        );
                                                    }
                                                    return null;
                                                })()}

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                                                    {(['introduction', 'body1', 'body2', 'body3', 'conclusion'] as ParagraphType[]).map((type) => {
                                                        const labels: Record<ParagraphType, string> = {
                                                            introduction: 'Introduction',
                                                            body1: 'Body Paragraph 1',
                                                            body2: 'Body Paragraph 2',
                                                            body3: 'Body Paragraph 3',
                                                            conclusion: 'Conclusion',
                                                        };
                                                        const partText = essayDraft?.parts[type];
                                                        return (
                                                            <button
                                                                key={type}
                                                                onClick={() => {
                                                                    if (partText && partText.trim()) {
                                                                        handleStartRevision(type, partText);
                                                                    } else {
                                                                        setRevisionPhase(null);
                                                                        handleStartWritingPara(type);
                                                                    }
                                                                }}
                                                                className="p-4 bg-indigo-50 rounded-xl text-indigo-700 font-black hover:bg-indigo-100 transition-all border-2 border-indigo-100"
                                                            >
                                                                {labels[type]}
                                                            </button>
                                                        );
                                                    })}
                                                    <button onClick={() => resetState()} className="p-4 bg-slate-800 text-white rounded-xl font-black hover:bg-slate-900 transition-all shadow-lg">No, I'm all done</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <div className="w-full md:w-1/2 overflow-y-auto p-4 border-r bg-white h-full scroll-smooth relative z-[30]">
                                        <GuidancePanel 
                                            step={currentStepIndex === -1 ? null : paragraphContent[currentStepIndex]} 
                                            paragraphTitle={getDynamicParagraphTitle()} 
                                            onNextStep={handleStepAdvancement} 
                                            onPreviousStep={handleGuidancePrevious} 
                                            isFirstStep={currentStepIndex === 0} 
                                            isLastStep={currentStepIndex === paragraphContent.length - 1} 
                                            onFinish={handleFinishWriting} 
                                            punctuationError={false} 
                                            autoAudio={autoAudio} 
                                            isCheckingFlow={isCheckingFlow} 
                                            onHighlightSentence={setManualHighlightIndex} 
                                            onHighlightRanges={setManualHighlightRanges} 
                                            draftText={draftText} 
                                            onForceNextStep={handleStepAdvancement} 
                                            writingMode={writingMode} 
                                            currentParagraphType={currentParagraphType}
                                            essayDraft={essayDraft || undefined}
                                            onSetPunctuationError={() => {}} 
                                            isRevisionMode={isRevisionMode} 
                                            onRevisionStepSelect={(idx) => { setHasCompletedPreRevisionChecks(true); setCurrentStepIndex(idx); }} 
                                            revisionSteps={currentParagraphType ? (content[currentParagraphType].revisionSteps || content[currentParagraphType].steps) : paragraphContent} 
                                            fontSize={editorFontSize} 
                                            onMixedEvidenceChoice={handleMixedEvidenceChoice} 
                                            onMixedEvidenceFinished={handleMixedEvidenceFinished} 
                                            onAddMoreEvidence={handleAddMoreEvidence} 
                                            onForceCounterDecision={handleForceCounterDecision} 
                                            hasAddedCounterEvidence={hasAddedCounterEvidence}
                                            onFlowBlankIndexChange={flowBlankIndex} 
                                            onJumpToChecking={handleJumpToChecking} 
                                            onBackToRevisionMenu={() => { 
                                                handleRevisionsChecked(); 
                                                autoSaveParagraph();
                                                setHasCompletedPreRevisionChecks(true); 
                                                setCurrentStepIndex(-1); 
                                            }} 
                                            onRevisionsChecked={handleRevisionsChecked}
                                            onSkipPreRevisionChecks={handleSkipPreRevisionChecks}
                                            onStartFinalChecks={handleStartFinalChecks}
                                            hasCompletedPreRevisionChecks={hasCompletedPreRevisionChecks}
                                            sentenceLabels={sentenceLabels}
                                            activeLabelingPart={activeLabelingPart}
                                            onActiveLabelingPartChange={setActiveLabelingPart}
                                            onDraftChange={setDraftText}
                                            onLabelSentence={handleLabelSentence}
                                            onImNotSure={() => setShowPartLabels(true)}
                                            showPartLabels={showPartLabels}
                                            onShowPartLabelsChange={setShowPartLabels}
                                            bodyParaRevisionType={bodyParaRevisionType}
                                            onBodyParaRevisionTypeChange={setBodyParaRevisionType}
                                            bp3RevisionType={bp3RevisionType}
                                            onBp3RevisionTypeChange={setBp3RevisionType}
                                            completedBridgeParts={completedBridgeParts}
                                            onNavigateToBridgePart={handleNavigateToBridgePart}
                                            onNextNudgeChange={setNextNudge}
                                            isEasyMode={isEasyMode}
                                            nextActionRef={nextActionRef}
                                        />
                                    </div>
                                    <div className="w-full md:w-1/2 overflow-hidden p-4 bg-slate-200 h-full relative z-10">
                                        <DraftPanel 
                                            draftText={draftText} 
                                            onDraftChange={setDraftText} 
                                            onViewDrafts={() => setShowHistoryModal(true)} 
                                            onRecoverWork={() => setShowRecoverModal(true)}
                                            onViewOutlines={() => { setSavedOutlines(getSavedOutlines()); setShowOutlineModal(true); }} 
                                            onReportIssue={() => setShowReportProblemModal(true)}
                                            onSaveOnly={handleSaveOnly}
                                            onSaveAndMenu={handleSaveAndMenu}
                                            highlightedSentenceIndexes={getHighlightIndicesBySentence()} 
                                            highlightedRanges={manualHighlightRanges} 
                                            writingMode={writingMode} 
                                            isRevisionMode={isRevisionMode} 
                                            onFontSizeChange={setEditorFontSize} 
                                            showPartLabels={showPartLabels}
                                            showFlowBlankIndex={flowBlankIndex} 
                                            currentStepIndex={currentStepIndex}
                                            sentenceLabels={sentenceLabels}
                                            activeLabelingPart={activeLabelingPart}
                                            onSentenceClick={handleSentenceLabelToggle}
                                            stepIdToMnemonic={stepIdToMnemonic}
                                            currentParagraphType={currentParagraphType}
                                            bodyParaRevisionType={bodyParaRevisionType}
                                            bp3RevisionType={bp3RevisionType}
                                            nextNudge={nextNudge}
                                            onNextPart={() => nextActionRef.current?.()}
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