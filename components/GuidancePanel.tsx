import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Step, WritingMode, ParagraphType, ExamplePair, AnalysisStrategy, AnalysisSubStrategy, EssayDraft, NextNudge } from '../types';
import { ChevronDownIcon, SpeakerWaveIcon } from './icons';
import TextAsImage from './TextAsImage';
import { speak, stopSpeech, subscribe } from '../services/speechService';
import { findRepeatedWords, checkPunctuation, getSentences, normalizeQuotes, findCapitalizationIndices, findMissingSpaceIndices, STOP_WORDS, isProperNoun, isEvidenceSentence, findLongQuotes, findBrokenQuoteIndices, findNestedDoubleQuoteIndices, findCitationPunctuationErrors, BrokenQuoteResult, findPunctuationIndices, cleanArrows } from '../services/textUtils';
import HelpPopup from './HelpPopup';
import ArgCheckHelpPopup from './ArgCheckHelpPopup';
import { flowCheckQuestions, SAMPLE_QUOTE, getWriteStepFor } from '../services/contentService';
import { getStaticSynonyms } from '../services/synonymService';
import { getRevisionFix, BLOCK_QUOTE_TIP, BLOCK_QUOTE_DONE_TIP } from '../services/revisionGuidance';
import { formatRangeAsBlockQuote } from '../services/richText';

interface GuidancePanelProps {
  step: Step | null;
  paragraphTitle: string;
  onNextStep: () => void;
  onPreviousStep: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  onFinish: () => void;
  punctuationError: boolean;
  autoAudio: boolean;
  isCheckingFlow: boolean;
  onHighlightSentence: (index: number | number[] | { yellow?: number[]; blue?: number[] } | null) => void;
  onHighlightRanges?: (ranges: { start: number; end: number; suggestion?: string; type?: string }[] | null, type?: string) => void;
  draftText: string;
  onForceNextStep: () => void;
  writingMode: WritingMode;
  onSetPunctuationError: (error: boolean) => void;
  isRevisionMode?: boolean;
  onRevisionStepSelect?: (index: number) => void;
  revisionSteps?: Step[];
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
  onMixedEvidenceChoice?: (choice: 'standard' | 'counter') => void;
  onMixedEvidenceFinished?: () => void;
  onAddMoreEvidence?: (type: 'standard' | 'counter' | 'mixed_evidence_2') => void;
  onForceCounterDecision?: (decision: boolean) => void;
  hasAddedCounterEvidence?: boolean;
  onFlowBlankIndexChange?: number | null;
  onJumpToChecking?: () => void;
  onBackToRevisionMenu?: () => void;
  onRevisionsChecked?: () => void;
  onSkipPreRevisionChecks?: () => void;
  onStartFinalChecks?: () => void;
  hasCompletedPreRevisionChecks?: boolean;
  currentStepIndex?: number;
  currentParagraphType?: ParagraphType | null;
  sentenceLabels?: Record<string, number[]>;
  activeLabelingPart?: string | null;
  onActiveLabelingPartChange?: (partId: string | null) => void;
  showPartLabels?: boolean;
  onShowPartLabelsChange?: (show: boolean) => void;
  onDraftChange?: (text: string) => void;
  onLabelSentence?: (partId: string, sentenceIndex: number, shift?: boolean) => void;
  onImNotSure?: () => void;
  bodyParaRevisionType?: 'standard' | 'mixed' | null;
  onBodyParaRevisionTypeChange?: (type: 'standard' | 'mixed' | null) => void;
  bp3RevisionType?: 'counter' | 'reason' | null;
  onBp3RevisionTypeChange?: (type: 'counter' | 'reason' | null) => void;
  essayDraft?: EssayDraft | null;
  completedBridgeParts?: string[];
  onNextNudgeChange?: (nudge: NextNudge | null) => void;
  isEasyMode?: boolean;
  nextActionRef?: React.MutableRefObject<(() => void) | null>;
  onNavigateToBridgePart?: (stepId: string) => void;
}

const VAGUE_WORDS = ['thing', 'things', 'stuff', 'person', 'people', 'get', 'do'];

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[k]] = [arr[k], arr[i]];
  }
  return arr;
}

interface EvidenceType {
    name: string;
    hint: string;
    definition?: string;
}

const evidenceTypes: EvidenceType[] = [
    { name: "scientific research", hint: "study, studies, meta-analysis" },
    { name: "statistic", hint: "%, percent, percentile, trend, number combos like \"1 in 10\" or \"3 in 100,\" fractions like ¼ or \"a quarter\"" },
    { name: "historical record", definition: "what we know from looking back at history", hint: "descriptions of events in specific years or time periods" },
    { name: "public opinion", definition: "what people in the community think or want", hint: "poll, survey, referendum, voted/voting" },
    { name: "photographic evidence", hint: "picture or mention of photo, video, etc." },
    { name: "expert opinion", definition: "evidence from people considered to have special knowledge on the topic: maybe doctors speaking about health or attorneys speaking about the law", hint: "\"leading,\" \"prominent,\" \"expertise,\" people with specific degrees like MD, professors at universities" },
    { name: "anecdotal evidence", definition: "lessons from personal stories that might only be true for one people or some people", hint: "name of a regular everyday person, \"in my experience,\" \"in my opinion,\" \"anecdotally,\"" },
    { name: "prediction", hint: "forecast, prognosis, hunch, if __ continues, future trajectory, probable/probability, likelihood, speculate/speculation, could cause/lead to/result in" },
    { name: "hypothetical situation", definition: "an imagined situation that shows what might happen and makes you think about how things might go if it turned out that way", hint: "hypothetically, imagine..., what if..., scenario" },
    { name: "fact", definition: "things that are definitely true and proven, not up for debate", hint: "dates, numbers, things that can be seen and measured, no positive/negative descriptor words like \"best\" or \"worst\"" }
];

const ArgumentativeExample = ({ onShowHelp, fontSizeClass = "text-xl" }: { onShowHelp: () => void, fontSizeClass?: string }) => (
    <div className="space-y-4 my-4 relative animate-fadeIn">
        <button 
            onClick={onShowHelp}
            className="absolute -top-4 -left-2 text-indigo-600 hover:text-indigo-800 bg-white rounded-full w-8 h-8 flex items-center justify-center border-2 border-indigo-100 shadow-sm transition-all font-black text-lg z-10"
            title="Explanation help"
        >
            ?
        </button>
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-slate-600 relative font-mono leading-relaxed overflow-hidden shadow-inner pt-8">
            <div className="text-[10px] uppercase font-bold text-indigo-500 mb-2 text-left tracking-wider">Example 1</div>
            <div className={`whitespace-normal text-center ${fontSizeClass}`}>
                As the author of <span className="text-indigo-600 font-bold underline">Source 1</span> urges, <span className="text-indigo-600 font-bold underline">"</span>Use quotation marks<span className="text-indigo-600 font-bold underline">"</span> (<span className="text-indigo-600 font-bold underline">line 3</span>).
            </div>
        </div>
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-slate-600 relative font-mono leading-relaxed overflow-hidden shadow-inner">
            <div className="text-[10px] uppercase font-bold text-indigo-500 mb-2 text-left tracking-wider">Example 2</div>
            <div className={`whitespace-normal text-center ${fontSizeClass}`}>
                We must keep in mind to <span className="text-indigo-600 font-bold underline">"</span>Use quotation marks<span className="text-indigo-600 font-bold underline">"</span> (<span className="text-indigo-100, line 3">Source 1, line 3</span>).
            </div>
        </div>
    </div>
);

// Count only sentences that are fully closed with sentence-ending punctuation (.?!).
// getSentences() always appends any trailing incomplete text as a final element,
// so this avoids the button pulsing the moment any character is typed.
const countCompleteSentences = (text: string): number =>
  getSentences(text).filter(s => /[.?!]["'"'\)]*$/.test(s.trim())).length;

// Wording for the prompt bar under the draft box: what the student does in this part.
// base fits "After you ___, click Next."  doing fits "Did you finish ___?"
const partPhrases = (step: Step): { base: string; doing: string } => {
  const id = step.id;
  const num = step.title.match(/#(\d+)/)?.[1];
  const n = num ? ` #${num}` : '';
  if (id === 'hook') return { base: 'write your hook', doing: 'writing your hook' };
  if (id === 'bridge_background') return { base: 'write your background information', doing: 'writing your background information' };
  if (id === 'bridge_counter' || id === 'evidence_counter_mixed') return { base: 'introduce the counterargument', doing: 'introducing the counterargument' };
  if (id === 'bridge_debate') return { base: 'sum up the debate', doing: 'summing up the debate' };
  if (id.startsWith('bridge')) return { base: 'write your bridge', doing: 'writing your bridge' };
  if (id === 'thesis') return { base: 'write your thesis statement', doing: 'writing your thesis statement' };
  if (id === 'topic_sentence' || /topic sentence/i.test(step.title)) return { base: 'write your topic sentence', doing: 'writing your topic sentence' };
  if (id.startsWith('evidence_counter')) return { base: `introduce your counter-evidence${n}`, doing: `introducing counter-evidence${n}` };
  if (id.startsWith('evidence')) return { base: `introduce your evidence${n}`, doing: `introducing evidence${n}` };
  if (step.stepType === 'analysis' || id.startsWith('analyze')) return { base: `analyze your evidence${n}`, doing: `analyzing evidence${n}` };
  if (step.stepType === 'rebuttal' || id.startsWith('rebuttal')) return { base: `write your rebuttal${n}`, doing: `writing your rebuttal${n}` };
  if (id.startsWith('conclusion_sentence')) return { base: 'write your concluding sentence', doing: 'writing your concluding sentence' };
  if (id === 'restate_claim') return { base: 'restate your claim', doing: 'restating your claim' };
  if (id === 'restate_points_body1') return { base: 'summarize your first body paragraph', doing: 'summarizing your first body paragraph' };
  if (id === 'restate_points_body2') return { base: 'summarize your second body paragraph', doing: 'summarizing your second body paragraph' };
  if (id === 'restate_points_body3') return { base: 'summarize your third body paragraph', doing: 'summarizing your third body paragraph' };
  if (id.startsWith('restate_points')) return { base: 'restate your main points', doing: 'restating your main points' };
  if (id === 'end_with_bang') return { base: 'write your ending', doing: 'writing your ending' };
  return { base: `write this part (${step.title})`, doing: `writing this part (${step.title})` };
};

const GuidancePanel: React.FC<GuidancePanelProps> = ({
  step: stepProp,
  paragraphTitle,
  onNextStep,
  onPreviousStep,
  isFirstStep,
  isLastStep,
  onFinish,
  punctuationError,
  autoAudio,
  isCheckingFlow,
  onHighlightSentence,
  onHighlightRanges,
  draftText,
  onForceNextStep,
  writingMode,
  onSetPunctuationError,
  isRevisionMode,
  onRevisionStepSelect,
  revisionSteps,
  currentParagraphType,
  fontSize = 'base',
  onMixedEvidenceChoice,
  onMixedEvidenceFinished,
  onAddMoreEvidence,
  onForceCounterDecision,
  hasAddedCounterEvidence,
  onFlowBlankIndexChange,
  onJumpToChecking,
  onBackToRevisionMenu,
  onRevisionsChecked,
  onSkipPreRevisionChecks,
  onStartFinalChecks,
  hasCompletedPreRevisionChecks,
  currentStepIndex,
  sentenceLabels,
  activeLabelingPart,
  onActiveLabelingPartChange,
  showPartLabels,
  onShowPartLabelsChange,
  onDraftChange,
  onLabelSentence,
  bodyParaRevisionType,
  onBodyParaRevisionTypeChange,
  bp3RevisionType,
  onBp3RevisionTypeChange,
  essayDraft,
  completedBridgeParts,
  onNavigateToBridgePart,
  onNextNudgeChange,
  nextActionRef,
  isEasyMode,
}) => {
  // True when a student in Revision Mode chose to WRITE a part that is missing.
  const [writingForced, setWritingForced] = useState(false);

  // Revision steps say "Revise your ..." and carry few or no sentence starters. The
  // matching step from the "Write a paragraph" flow has the full writing instruction,
  // starters and examples, so borrow those:
  //  - helpStep feeds the "How to fix it" starters for a revision question
  //  - step becomes the Write version while the student is writing a missing part
  const helpStep = useMemo<Step | null>(() => {
      if (!stepProp || !isRevisionMode) return stepProp;
      const w = getWriteStepFor(currentParagraphType, stepProp.id, { bodyParaRevisionType, bp3RevisionType });
      if (!w) return stepProp;
      return {
          ...stepProp,
          suggestions: (w.suggestions && w.suggestions.length > 0) ? w.suggestions : stepProp.suggestions,
          analysisStrategies: (w.analysisStrategies && w.analysisStrategies.length > 0) ? w.analysisStrategies : stepProp.analysisStrategies,
          stepType: stepProp.stepType || w.stepType,
      };
  }, [stepProp, isRevisionMode, currentParagraphType, bodyParaRevisionType, bp3RevisionType]);

  const step = useMemo<Step | null>(() => {
      if (!stepProp || !isRevisionMode || !writingForced || !helpStep) return stepProp;
      const w = getWriteStepFor(currentParagraphType, stepProp.id, { bodyParaRevisionType, bp3RevisionType });
      return w ? { ...helpStep, instruction: w.instruction } : stepProp;
  }, [stepProp, helpStep, isRevisionMode, writingForced, currentParagraphType, bodyParaRevisionType, bp3RevisionType]);

  // A part that is only a "[... goes here]." placeholder has nothing to revise yet, so opening
  // it shows the writing help instead of revision questions.
  useEffect(() => {
      if (!isRevisionMode || !stepProp?.id) return;
      const labeled = sentenceLabels?.[stepProp.id] || [];
      if (labeled.length === 0) return;
      const sentences = (draftText || '').split('\n\n').flatMap(p => getSentences(p));
      const onlyPlaceholders = labeled.every(i => /^\[.+ goes here\]\.?$/.test((sentences[i] || '').replace('➜', '').trim()));
      if (onlyPlaceholders) setWritingForced(true);
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepProp?.id, isRevisionMode]);

  const [playingText, setPlayingText] = useState<string | null>(null);
  const [suggestionMode, setSuggestionMode] = useState<'ask' | 'show' | 'hide'>('ask');
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);
  
  const [flowSentenceIndex, setFlowSentenceIndex] = useState(0);
  const [flowParaStart, setFlowParaStart] = useState(0);
  const [hasInitializedFlowIndex, setHasInitializedFlowIndex] = useState(false);
  const [flowCheckMode, setFlowCheckMode] = useState<'ask' | 'help' | 'none'>('ask');
  const [isBigJumpFlowMode, setIsBigJumpFlowMode] = useState(false);
  const [yellowSentenceAtStart, setYellowSentenceAtStart] = useState<string | null>(null);

  // Helper to determine if we should skip the first sentence
  // Standalone paragraphs (or first paragraph in essay) skip first sentence
  const shouldSkipFirstSentence = useMemo(() => {
    if (currentParagraphType === 'introduction') return true;
    // Check if there is any preceding text in the essay
    const precedingParts: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3'];
    const myIdx = precedingParts.indexOf(currentParagraphType || 'introduction');
    if (myIdx <= 0) return true;
    
    // If we're in revision mode, check if previous parts exist in the draft
    if (isRevisionMode && essayDraft) {
        for (let i = 0; i < myIdx; i++) {
            if (essayDraft.parts[precedingParts[i]]) return false;
        }
    }
    return true; // Default to skip if we can't find evidence of preceding context
  }, [currentParagraphType, isRevisionMode, essayDraft]);

  const [showFlowPunctuationPopUp, setShowFlowPunctuationPopUp] = useState(false);
  const [flowPunctuationPopUpType, setFlowPunctuationPopUpType] = useState<'comma' | 'capital' | 'lowercase' | 'both' | null>(null);
  
  // Consolidated Analysis States
  const [analysisMode, setAnalysisMode] = useState<'select' | 'sub_strategy_ask' | 'evidence_type_pick' | 'sub_strategy_show'>('select');
  const [selectedAnalysisStrategy, setSelectedAnalysisStrategy] = useState<string | null>(null);
  const [currentSubStrategyIndex, setCurrentSubStrategyIndex] = useState(0);
  const [selectedEvidenceType, setSelectedEvidenceType] = useState<string | null>(null);
  const [activeButtonTooltip, activeButtonTooltipSet] = useState<string | null>(null);

  const [conclusionStage, setConclusionStage] = useState<'transition' | 'restate'>('transition');
  const [repetitionWords, setRepetitionWords] = useState<string[]>([]);
  const [currentRepetitionWordIndex, setCurrentRepetitionWordIndex] = useState(0);
  const [repetitionMode, setRepetitionMode] = useState<'ask_help' | 'scanned' | 'fixing' | 'done'>('ask_help');
  const [repetitionModeHelp, setRepetitionModeHelp] = useState<'ask' | 'show' | 'none'>('ask');
  const [showHelpPopup, setShowHelpPopup] = useState(false);
  const [showArgHelpPopup, setShowArgHelpPopup] = useState(false);
  const [handwriteFlowCategory, setHandwriteFlowCategory] = useState<number | null>(null);
  const [showExampleInFlow, setShowExampleInFlow] = useState(false);
  // The flow-check example closes whenever a different transition, sentence or step is shown.
  useEffect(() => { setShowExampleInFlow(false); }, [stepProp?.id, currentSuggestionIndex, flowSentenceIndex, handwriteFlowCategory]);
  const [showSkipWarning, setShowSkipWarning] = useState(false);
  const [showRevisionSkipWarning, setShowRevisionSkipWarning] = useState(false);
  const [textAtStepStart, setTextAtStepStart] = useState(draftText);
  const [hookTypeIndex, setHookTypeIndex] = useState<number | null>(null);
  const [bangTypeIndex, setBangTypeIndex] = useState<number | null>(null);
  const [rebuttalTypeIndex, setRebuttalTypeIndex] = useState<number | null>(null);
  const [thesisChoice, setThesisChoice] = useState<'agree' | 'disagree' | null>(null);
  const [selectedRebuttalEvidenceType, setSelectedRebuttalEvidenceType] = useState<string | null>(null);

  const [argCheckStage, setArgCheckStage] = useState<'mandatory_broken' | 'mandatory_nested' | 'mandatory_citation_punctuation' | 'ask_help' | 'sentences'>('mandatory_broken');
  const [argSentenceIndex, setArgSentenceIndex] = useState(0);
  const [argIsCheckingCurrentSentence, setArgIsCheckingCurrentSentence] = useState(false);
  const [argWarningType, setArgWarningType] = useState<'topic' | 'ending' | null>(null);
  const [argLastSentenceHadQuote, setArgLastSentenceHadQuote] = useState(false);
  const [showArgAnalysisPrompt, setShowArgAnalysisPrompt] = useState(false);
  const [showArgAnalysisIdeas, setShowArgAnalysisIdeas] = useState(false);
  const [argBrokenQuoteResults, setArgBrokenQuoteResults] = useState<BrokenQuoteResult[]>([]);
  const [argNestedQuoteIndices, setArgNestedQuoteIndices] = useState<number[]>([]);
  const [argCitationPunctuationResults, setArgCitationPunctuationResults] = useState<number[]>([]);
  const [argSubStepIndex, setArgSubStepIndex] = useState(0);
  const [showArgSkipConfirm, setShowArgSkipConfirm] = useState(false);
  const [handwriteRepetitionInput, setHandwriteRepetitionInput] = useState("");

  const [showChecklistHint, setShowChecklistHint] = useState(false);
  const [checklistHintContent, setChecklistHintContent] = useState<{ title: string; content: string; example?: string } | null>(null);

  const checklistHints: Record<string, { title: string; content: string; example?: string }> = {
    "Check that you have quotation marks before AND after every quote you used": {
        title: "Quotation Marks",
        content: "Every time you use someone else's exact words, you must enclose them in quotation marks.",
        example: '"The rise in life satisfaction was clear," says the author (Source 1).'
    },
    "Check that you cited where each quote came from": {
        title: "Citations",
        content: "A citation tells the reader where you found the information. It usually goes in parentheses after the quote.",
        example: '"...rise in life satisfaction" (Source 1, line 23).'
    },
    "Check your citation punctuation": {
        title: "Citation Punctuation",
        content: "When a sentence ends with a citation, the period goes AFTER the parentheses, not inside the quotes.",
        example: 'Correct: ...quote” (Source 1).\nIncorrect: ...quote.” (Source 1)'
    },
    "Check that your counterargument transition is clear": {
        title: "Counterargument Transitions",
        content: "Use a transition to show you are introducing an opposing view.",
        example: "On the other hand, some people believe that..."
    },
    "Check that your rebuttal transition is clear": {
        title: "Rebuttal Transitions",
        content: "Use a transition to show you are returning to your own argument.",
        example: "However, this argument fails to consider..."
    },
    "Check that your topic sentence is clear": {
        title: "Topic Sentences",
        content: "The topic sentence should clearly state the main point of the paragraph.",
        example: "One reason money buys happiness is that it provides security."
    }
  };

  const handleShowChecklistHint = (question: string) => {
    const hint = checklistHints[question] || {
        title: "Revision Help",
        content: "Check this part of your paragraph carefully to make sure it meets the requirements.",
        example: "Refer to your outline or your sources if you're unsure."
    };
    setChecklistHintContent(hint);
    setShowChecklistHint(true);
  };
  const [argHelpFlowActive, setArgHelpFlowActive] = useState(false);
  const [argHelpFlowStep, setArgHelpFlowStep] = useState(0);
  const [argHelpFlowShowExplanation, setArgHelpFlowShowExplanation] = useState(false);
  const [nestedQuoteStartChecked, setNestedQuoteStartChecked] = useState(false);
  const [nestedQuoteEndChecked, setNestedQuoteEndChecked] = useState(false);
  const [confirmClearLabels, setConfirmClearLabels] = useState(false);
  const [showImNotSurePrompt, setShowImNotSurePrompt] = useState(false);

  const argHelpSteps = useMemo(() => [
    { id: 'open', text: 'Do you have an opening quotation mark (") at the start of copied words?', isQuote: true },
    {
      id: 'place',
      isQuote: true,
      text: 'Is your opening quotation mark (") placed RIGHT before the first quoted word?',
      subBullets: [
        'Make sure you did not add a space after the quotation mark.',
        'Make sure you did not accidentally place the quotation mark at the end of the sentence before the quote.'
      ]
    },
    {
      id: 'nested',
      isQuote: true,
      text: 'Do the copied words include a quote from someone who was speaking/quoted in the original text?',
      explanation: true,
      hasButtons: true
    },
    { id: 'extra', isQuote: true, text: 'Did you check for an extra quotation mark (") put in the middle of copied words by mistake?' },
    { id: 'close', isQuote: true, text: 'Do you have a closing quotation mark (") at the end of copied words?' },
    { id: 'citation', isCitation: true, text: 'Did you check the punctuation before your citation?' }
  ], []);

  const hasArgQuotationErrors = argBrokenQuoteResults.length > 0 || argNestedQuoteIndices.length > 0;
  const hasArgCitationErrors = argCitationPunctuationResults.length > 0;

  useEffect(() => {
    if (step?.id !== 'argumentative_check' || writingMode !== 'type' || !argHelpFlowActive) return;
    const firstErrorIdx = argHelpSteps.findIndex(s => (s.isQuote && hasArgQuotationErrors) || (s.isCitation && hasArgCitationErrors));
    if (firstErrorIdx !== -1 && firstErrorIdx < argHelpFlowStep) {
      setArgHelpFlowStep(firstErrorIdx);
      setArgHelpFlowShowExplanation(false);
      return;
    }

    const currentHelpStep = argHelpSteps[argHelpFlowStep];
    if (currentHelpStep) {
      const shouldSkip = (currentHelpStep.isQuote && !hasArgQuotationErrors) || (currentHelpStep.isCitation && !hasArgCitationErrors);
      if (shouldSkip) {
        if (argHelpFlowStep < argHelpSteps.length - 1) {
          setArgHelpFlowStep(prev => prev + 1);
          setArgHelpFlowShowExplanation(false);
        } else if (!hasArgQuotationErrors && !hasArgCitationErrors) {
          setArgHelpFlowActive(false);
          setArgHelpFlowStep(0);
        }
      }
    }
  }, [step?.id, writingMode, argHelpFlowActive, argHelpFlowStep, hasArgQuotationErrors, hasArgCitationErrors, argHelpSteps]);

  useEffect(() => {
    if (!argHelpFlowActive || argHelpFlowStep !== 1) {
      setNestedQuoteStartChecked(false);
      setNestedQuoteEndChecked(false);
    }
  }, [argHelpFlowActive, argHelpFlowStep]);

  const [flowCategoryPairIndex, setFlowCategoryPairIndex] = useState(0);
  const [flowTransitionPageIndex, setFlowTransitionPageIndex] = useState(0);

  const [showPunctuationMessage, setShowPunctuationMessage] = useState(false);
  const [showTransitionCommaWarning, setShowTransitionCommaWarning] = useState(false);
  
  const [showAnalyzeEvidenceCheck, setShowAnalyzeEvidenceCheck] = useState(false);
  // On an Analyze step: true once the student picks a "Give me ideas to..." button or "I'll write it myself".
  const [analysisUnlocked, setAnalysisUnlocked] = useState(false);
  const [showAnalyzeEvidenceStarters, setShowAnalyzeEvidenceStarters] = useState(false);
  const [textAtStartersStart, setTextAtStartersStart] = useState("");
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [isStructurePhase, setIsStructurePhase] = useState(true);
  const [checkedStructureIndices, setCheckedStructureIndices] = useState<Set<number>>(new Set());
  const [writingChoiceItem, setWritingChoiceItem] = useState<{ item: any; idx: number } | null>(null);
  const [argFocusParaRange, setArgFocusParaRange] = useState<{ start: number; end: number } | null>(null);

  const isBP3 = paragraphTitle.includes('Body Paragraph 3') || paragraphTitle.includes('Third Reason') || paragraphTitle.includes('Counterargument');

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Checklist states
  const [checkedRevisionIndices, setCheckedRevisionIndices] = useState<Set<number>>(new Set());
  const [revisionBatchStart, setRevisionBatchStart] = useState(0);
  // Revision questions are asked one at a time. "No" opens a fix for that question.
  const [revisionQuestionIndex, setRevisionQuestionIndex] = useState(0);
  const [revisionNeedsFix, setRevisionNeedsFix] = useState(false);
  const [revisionFixStemIndex, setRevisionFixStemIndex] = useState(0);
  const [dismissedLongQuoteNotice, setDismissedLongQuoteNotice] = useState(false);
  const [showBlockQuoteDone, setShowBlockQuoteDone] = useState(false);

  useEffect(() => {
      onBodyParaRevisionTypeChange?.(null);
      onBp3RevisionTypeChange?.(null);
  }, [paragraphTitle]);

  const randomizedQuestions = useMemo(() => {
    return shuffle(step?.revisionQuestions || []);
  }, [step?.id, step?.revisionQuestions]);

  useEffect(() => {
    setShowAnalyzeEvidenceCheck(false);
    setShowAnalyzeEvidenceStarters(false);
    setShowPunctuationMessage(false);
    setShowTransitionCommaWarning(false);
    setSuggestionMode('ask');
    setCurrentSuggestionIndex(0);
    setAnalysisMode('select');
    setAnalysisUnlocked(false);
  }, [step?.id]);

  const getFontSizeClass = (size: string) => {
    switch(size) {
        case 'sm': return 'text-base';
        case 'base': return 'text-lg';
        case 'lg': return 'text-xl';
        case 'xl': return 'text-2xl';
        default: return 'text-lg';
    }
  };

  const getTitleSizeClass = (size: string) => {
    switch(size) {
        case 'sm': return 'text-base';
        case 'base': return 'text-lg';
        case 'lg': return 'text-xl';
        case 'xl': return 'text-2xl';
        default: return 'text-lg';
    }
  };

  const getButtonPaddingClass = (size: string) => {
    switch(size) {
        case 'sm': return 'p-3';
        case 'base': return 'p-4';
        case 'lg': return 'p-5';
        case 'xl': return 'p-6';
        default: return 'p-4';
    }
  };

  const getIconSizeClass = (size: string) => {
    switch(size) {
        case 'sm': return 'w-6 h-6';
        case 'base': return 'w-7 h-7';
        case 'lg': return 'w-8 h-8';
        case 'xl': return 'w-9 h-9';
        default: return 'w-7 h-7';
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

  useEffect(() => {
    const unsubscribe = subscribe((playing, text) => { setPlayingText(playing ? text : null); });
    return unsubscribe;
  }, []);

  const flatSuggestions = useMemo<any[]>(() => {
    if (!step?.suggestions) return [];
    let stems: any[] = [];
    if (step.id === 'hook') {
      if (hookTypeIndex !== null) {
        stems = step.suggestions[hookTypeIndex]?.stems || [];
        return shuffle(stems);
      } else {
        return [];
      }
    } else if (step.id === 'end_with_bang') {
      if (bangTypeIndex !== null) {
        stems = step.suggestions[bangTypeIndex]?.stems || [];
        return shuffle(stems);
      } else {
        return [];
      }
    } else if (step.id === 'thesis' && thesisChoice !== null) {
        const group = step.suggestions.find(s => {
            const lowerPurpose = s.purpose.toLowerCase();
            return (thesisChoice === 'agree' && lowerPurpose.includes('agreement') && !lowerPurpose.includes('disagreement')) ||
                   (thesisChoice === 'disagree' && lowerPurpose.includes('disagreement'));
        });
        stems = group?.stems || [];
    } else if (step.stepType === 'rebuttal' || step.id === 'bridge_counter') {
        if (rebuttalTypeIndex !== null && step.suggestions && step.suggestions[rebuttalTypeIndex]) {
          const group = step.suggestions[rebuttalTypeIndex];
          if (group.isEvidenceTypePicker && selectedRebuttalEvidenceType) {
            const type = selectedRebuttalEvidenceType;
            const pairWithCounter = (text: string) => ({ reference: SAMPLE_QUOTE, referenceLabel: "Evidence Being Rebutted", usage: text });
            
            const pluralMap: Record<string, string> = {
                "statistic": "statistics",
                "historical record": "historical records",
                "photographic evidence": "photographs",
                "expert opinion": "expert opinions",
                "anecdotal evidence": "anecdotes",
                "prediction": "predictions",
                "hypothetical situation": "hypotheticals",
                "fact": "facts",
                "scientific research": "scientific research results"
            };
            const pluralType = pluralMap[type] || type;
            const aliasMap: Record<string, string> = {
                "scientific research": "scientific research",
                "statistic": "statistic",
                "historical record": "historical record",
                "public opinion": "public opinion",
                "photographic evidence": "photographic evidence",
                "expert opinion": "expert opinion",
                "anecdotal evidence": "anecdotal evidence",
                "prediction": "prediction",
                "hypothetical situation": "hypothetical situation",
                "fact": "fact"
            };
            const typeAlias = (aliasMap[type] || "evidence").replace(/\s+/g, '_');

            stems = [
                { stem: `${type.charAt(0).toUpperCase() + type.slice(1)} is used to back up the claim that placeholder_claim, but it is weak due to placeholder_weakness_of_${typeAlias}.`, example: pairWithCounter(`${type.charAt(0).toUpperCase() + type.slice(1)} is used to back up the claim that money makes life perfect, but it is weak due to the fact that researchers might be biased if they are paid by a group that wants a certain result.`) },
                { stem: `The author uses ${pluralType} to support the idea that placeholder_claim; however, this evidence is incomplete because ____.`, example: pairWithCounter(`The author uses ${pluralType} to support the idea that higher income equals more happiness; however, this evidence is incomplete because statistics don't tell us about the real human stories and feelings behind the numbers.`) },
                { stem: `While ${pluralType} may seem convincing, they often focus on placeholder_weakness_of_${typeAlias} rather than the whole truth.`, example: pairWithCounter(`While ${pluralType} may seem convincing, they often focus on small groups of people who might not represent everyone rather than the whole truth.`) }
            ];
          } else {
            stems = group.stems || [];
          }
        } else if (step.suggestions && step.suggestions.length > 0) {
          // If we have suggestions but no rebuttal type index yet, 
          // AND it is bridge_counter, just show the first group of suggestions directly
          if (step.id === 'bridge_counter') {
              stems = step.suggestions[0].stems || [];
          } else if (step.suggestions.length === 1) {
              stems = step.suggestions[0].stems || [];
          } else {
              stems = [];
          }
        } else {
          stems = [];
        }
    } else if (step.stepType === 'conclusion') {
      const transitionGroup = step.suggestions.find(s => s.purpose.toLowerCase().includes('transition'));
      const restateGroup = step.suggestions.find(s => !s.purpose.toLowerCase().includes('transition'));
      if (conclusionStage === 'transition' && transitionGroup) stems = transitionGroup.stems || [];
      else if (conclusionStage === 'restate' && restateGroup) stems = restateGroup.stems || [];
    } else {
        stems = step.suggestions.flatMap(s => s.stems || []);
    }
    return shuffle(stems);
  }, [step, hookTypeIndex, bangTypeIndex, rebuttalTypeIndex, conclusionStage, thesisChoice, selectedRebuttalEvidenceType]);

  const shuffledAnalysisStems = useMemo<any[]>(() => {
    if (step?.stepType !== 'analysis' && !showArgAnalysisIdeas) return [];
    if (selectedEvidenceType) {
        const type = selectedEvidenceType;
        const pluralMap: Record<string, string> = {
            "statistic": "statistics",
            "fact": "facts",
            "expert opinion": "expert opinions",
            "prediction": "predictions",
            "hypothetical situation": "hypothetical situations",
            "historical record": "historical records"
        };
        const aliasMap: Record<string, string> = {
            "scientific research": "research",
            "statistic": "statistics",
            "historical record": "history",
            "public opinion": "opinion",
            "photographic evidence": "photos",
            "expert opinion": "experts",
            "anecdotal evidence": "anecdote",
            "prediction": "predictions",
            "hypothetical situation": "hypothetical",
            "fact": "facts"
        };
        const pluralType = pluralMap[type] || type;
        const typeAlias = (aliasMap[type] || "evidence").replace(/\s+/g, '_');

        const dynamicStems = [
            { stem: `This ${type} is especially valuable evidence because ___.`, example: { reference: SAMPLE_QUOTE, referenceLabel: "Evidence Being Analyzed", usage: `This ${type === 'statistic' ? 'statistic' : (type === 'fact' ? 'fact' : type)} is especially valuable evidence because it shows exactly how much money is needed for stability.` } },
            { stem: `Trustworthy evidence like ${pluralType} backs up the claim that placeholder_claim, owing to ___..`, example: { reference: SAMPLE_QUOTE, referenceLabel: "Evidence Being Analyzed", usage: `Trustworthy evidence like ${pluralType} backs up the claim that money can buy happiness, owing to the way GDP rises with satisfaction.` } },
            { stem: `A strength of ${pluralType} is that placeholder_name_strength_of_${typeAlias}.`, example: { reference: SAMPLE_QUOTE, referenceLabel: "Evidence Being Analyzed", usage: `The strengths of ${pluralType} are that they provide objective data. In this case, the evidence strongly supports the idea that memories last longer than toys.` } }
        ];
        return shuffle(dynamicStems);
    }
    let strategies = step?.analysisStrategies;
    if (!strategies && showArgAnalysisIdeas && revisionSteps) {
        const anaStep = revisionSteps.find(s => s.stepType === 'analysis' || s.id.includes('analyze'));
        strategies = anaStep?.analysisStrategies;
    }
    const strategy = strategies?.find(s => s.purpose.includes(selectedAnalysisStrategy || ""));
    const researcher = strategy?.subStrategies[currentSubStrategyIndex];
    if (!researcher) return [];
    return shuffle(researcher.stems);
  }, [step, selectedAnalysisStrategy, currentSubStrategyIndex, selectedEvidenceType, showArgAnalysisIdeas, revisionSteps]);

  const prevHighlightsRef = useRef<string>("");
  const contentScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const checkScrollIndicator = useCallback(() => {
    const el = contentScrollRef.current;
    if (!el) return;
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  }, []);

  useEffect(() => {
    const el = contentScrollRef.current;
    if (!el) return;
    el.scrollTop = 0;
    checkScrollIndicator();
    el.addEventListener('scroll', checkScrollIndicator);
    const observer = new ResizeObserver(checkScrollIndicator);
    observer.observe(el);
    // Also observe every direct child so content size changes are detected
    Array.from(el.children).forEach(child => observer.observe(child));
    return () => {
      el.removeEventListener('scroll', checkScrollIndicator);
      observer.disconnect();
    };
  }, [checkScrollIndicator, step?.id]);

  useEffect(() => {
      if (!onHighlightRanges) return;
      
      let newHighlights: any[] | null = null;
      if (step?.id === 'spaces_check' && writingMode === 'type') {
          const spaceIndices = findMissingSpaceIndices(draftText);
          if (spaceIndices.length > 0) newHighlights = spaceIndices.map(i => ({...i, type: 'yellow-highlight'}));
      } else if (step?.id === 'repetition_check' && writingMode === 'type' && repetitionMode === 'scanned' && repetitionWords.length > 0) {
          const matches = findRepeatedWords(draftText);
          const currentWord = repetitionWords[currentRepetitionWordIndex];
          const match = matches.find(m => m.word === currentWord);
          if (match) newHighlights = match.indices.map(i => ({...i, type: 'yellow-highlight'}));
      } else if (step?.id === 'capitalization_check' && writingMode === 'type') {
          const capIndices = findCapitalizationIndices(draftText);
          if (capIndices.length > 0) newHighlights = capIndices.map(i => ({...i, type: 'yellow-highlight'}));
      } else if (showPunctuationMessage && writingMode === 'type') {
          const punctIndices = findPunctuationIndices(draftText);
          if (punctIndices.length > 0) newHighlights = punctIndices.map(i => ({...i, type: 'red-highlight'}));
      }

      const highlightsStr = JSON.stringify(newHighlights);
      if (highlightsStr !== prevHighlightsRef.current) {
          prevHighlightsRef.current = highlightsStr;
          onHighlightRanges(newHighlights);
      }
  }, [step?.id, repetitionMode, currentRepetitionWordIndex, repetitionWords, draftText, writingMode, onHighlightRanges, refreshTrigger]);

  useEffect(() => {
     if (step?.id === 'capitalization_check' && writingMode === 'type') {
         const capIndices = findCapitalizationIndices(draftText);
         if (capIndices.length === 0) {
             onNextStep();
         }
     }
  }, [step?.id, writingMode, draftText, onNextStep]);

  useEffect(() => {
    if (step?.id === 'flow_check' && flowCheckMode === 'help' && writingMode === 'type') {
          const cleanText = cleanArrows(draftText);
          const globalSentences = getSentences(cleanText);
          
          if (!hasInitializedFlowIndex) {
              // Find the global sentence offset of the paragraph marked with ➜.
              // The first sentence of that paragraph is blue (or, if it has a preceding paragraph,
              // the last sentence of the preceding paragraph is blue and the first of this one is yellow).
              let paraStart = 0;
              const rawParas = draftText.split('\n\n');
              let sentCount = 0;
              for (const para of rawParas) {
                  if (para.includes('➜')) { paraStart = sentCount; break; }
                  sentCount += getSentences(cleanArrows(para)).length;
              }
              const hasPrecedingParagraph = paraStart > 0;
              // If there is a preceding paragraph, we start at the last sentence before this paragraph
              // (i.e. paraStart - 1) so blue = last sentence of previous para, yellow = first of this.
              // If this is a standalone/first paragraph, blue = first sentence (paraStart), yellow = second.
              const startIdx = hasPrecedingParagraph ? paraStart : paraStart + 1;
              // Count sentences in the current (➜) paragraph to ensure there are enough to check
              const currentParaText = rawParas.find(p => p.includes('➜')) || cleanText;
              const localSentCount = getSentences(cleanArrows(currentParaText)).length;
              const minLocalSents = hasPrecedingParagraph ? 1 : 2;
              setFlowParaStart(paraStart);
              if (localSentCount < minLocalSents) {
                  setFlowSentenceIndex(globalSentences.length);
              } else {
                  setFlowSentenceIndex(startIdx);
              }
              setHasInitializedFlowIndex(true);
              return;
          }

          // Highlight current sentence (yellow) and previous sentence (blue)
          let yellowIdx = flowSentenceIndex;
          if (isBigJumpFlowMode && yellowSentenceAtStart) {
              const currentSents = getSentences(cleanText);
              // Find where the yellow sentence is now
              const newIdx = currentSents.findIndex(s => s.trim() === yellowSentenceAtStart.trim());
              if (newIdx !== -1) {
                  yellowIdx = newIdx;
              }
          }

          const blueIdx = yellowIdx - 1;
          const blueIndices = blueIdx >= 0 && blueIdx < globalSentences.length ? [blueIdx] : [];

          onHighlightSentence({
              yellow: yellowIdx < globalSentences.length ? [yellowIdx] : [],
              blue: blueIndices,
              arrow: undefined // Removed arrow as per request
          } as any);
      } else if (step?.stepType === 'conclusion' && writingMode === 'type') {
          const isRestateClaim = step.id === 'restate_claim' && conclusionStage === 'restate';
          const isRestatePoints = step?.id?.startsWith('restate_points');
          
          if (isRestateClaim) {
              // Do not highlight anything UNLESS part of full essay with intro
              if (essayDraft?.parts?.introduction) {
                  const introSents = getSentences(essayDraft.parts.introduction);
                  if (introSents.length > 0) {
                      // Thesis is usually last sentence of intro
                      onHighlightSentence({
                          yellow: [],
                          blue: [introSents.length - 1]
                      });
                  } else {
                      onHighlightSentence(null);
                  }
              } else {
                  onHighlightSentence(null);
              }
          } else if (isRestatePoints) {
              const bodyMatch = step.id.match(/restate_points_body(\d)/);
              if (bodyMatch && essayDraft) {
                  const bodyNum = bodyMatch[1];
                  const paraKey = `body${bodyNum}` as ParagraphType;
                  const targetParaText = essayDraft.parts[paraKey];
                  if (targetParaText) {
                      // Find sentence offset for this paragraph in the full essay
                      const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
                      let sentOffset = 0;
                      for (const type of order) {
                          if (type === paraKey) break;
                          const text = essayDraft.parts[type];
                          if (text) sentOffset += getSentences(text).length;
                      }
                      const bodySents = getSentences(targetParaText);
                      if (bodySents.length > 0) {
                          onHighlightSentence({
                              yellow: [],
                              blue: bodySents.length > 1 ? [sentOffset, sentOffset + bodySents.length - 1] : [sentOffset]
                          });
                      } else {
                          onHighlightSentence(null);
                      }
                  } else {
                      onHighlightSentence(null);
                  }
              } else {
                  // For standalone conclusion restate_points, don't highlight
                  onHighlightSentence(null);
              }
          } else {
              onHighlightSentence(null);
          }
      } else if (draftText.includes('➜') && !isRevisionMode && step?.id !== 'flow_check' && step?.id !== 'repetition_check' && step?.id !== 'spaces_check' && step?.id !== 'capitalization_check' && !step?.id?.includes('restate_points')) {
          onDraftChange?.(cleanArrows(draftText));
          onHighlightSentence(null);
      }
  }, [step?.id, flowCheckMode, flowSentenceIndex, writingMode, draftText, conclusionStage, onDraftChange, onHighlightSentence, hasInitializedFlowIndex, isRevisionMode, isBigJumpFlowMode, yellowSentenceAtStart]);

  const [showRunOnWarning, setShowRunOnWarning] = useState(false);
  const [pulseNext, setPulseNext] = useState(false);
  // How many complete sentences the student has added since this step started.
  const [newSentenceCount, setNewSentenceCount] = useState(0);
  // Tracks the sentence count when student clicks "I'll write it myself" on bridge_intro.
  // null = not clicked yet (Next won't show). non-null = baseline for counting 3 new sentences.
  const [selfWriteBaselineSentences, setSelfWriteBaselineSentences] = useState<number | null>(null);
  // Character length of draft at the moment "I'll write it myself" was clicked, used to detect
  // whether the student has added any content at all (vs. leaving it blank → skip warning).
  const [selfWriteBaselineLength, setSelfWriteBaselineLength] = useState<number | null>(null);
  // Warning shown when student clicks Next without meeting requirements on bridge_intro.
  const [bridgeIntroWarning, setBridgeIntroWarning] = useState<'skip' | 'punctuation' | null>(null);

  useEffect(() => {
    // Run-on check and Pulse Next logic
    const baseText = cleanArrows(draftText).trim();
    if (baseText.length === 0) {
        setShowRunOnWarning(false);
        setPulseNext(false);
        setNewSentenceCount(0);
        return;
    }

    const sentences = getSentences(baseText);
    const lastSentence = sentences[sentences.length - 1] || "";
    // A missing closing quotation mark makes getSentences treat everything after the opening
    // mark as one sentence (the quote checks rely on that). For this length warning only,
    // count just the words after the last period/!/? so two normal sentences are not
    // reported as one long one.
    let runOnPart = lastSentence;
    const quoteNormalized = normalizeQuotes(lastSentence);
    if ((quoteNormalized.match(/“/g) || []).length > (quoteNormalized.match(/”/g) || []).length) {
        const sentenceEnd = /[.?!][”’"'\)]*\s+/g;
        let lastEnd = 0;
        let m: RegExpExecArray | null;
        while ((m = sentenceEnd.exec(lastSentence)) !== null) lastEnd = m.index + m[0].length;
        runOnPart = lastSentence.slice(lastEnd);
    }
    const wordCount = runOnPart.split(/\s+/).filter(w => w.length > 0).length;
    const lastSentenceComplete = /(\.\.\.|…|\?\!|\!\?|[\.\!\?])["'"'\)]*$/.test(lastSentence.trim());

    // Only warn if the in-progress sentence is long — clear immediately when the
    // student ends it with a period/!/? (getSentences splits on punct+space, so a
    // trailing period with no space yet still reads as the last sentence; checking
    // for terminal punctuation clears the warning as soon as they type the period).
    setShowRunOnWarning(wordCount > 32 && !lastSentenceComplete);

    // Pulse next when at least one new *complete* sentence has been added since the step started.
    // Only complete sentences (ending in .?!) count — not trailing in-progress fragments.
    const startSentCount = countCompleteSentences(cleanArrows(textAtStepStart).trim());
    const currentSentCount = countCompleteSentences(baseText);
    setPulseNext(currentSentCount > startSentCount);
    setNewSentenceCount(Math.max(0, currentSentCount - startSentCount));
  }, [draftText, textAtStepStart]);

  useEffect(() => {
    setTextAtStepStart(draftText);
    setSuggestionMode('ask');
    setCurrentSuggestionIndex(0);
    setAnalysisMode('select');
    setSelectedEvidenceType(null);
    setConclusionStage(
      step?.stepType === 'conclusion' && step.suggestions?.some(s => s.purpose.toLowerCase().includes('transition'))
        ? 'transition' 
        : 'restate'
    );
    setHandwriteFlowCategory(null);
    setShowFlowPunctuationPopUp(false);
    setFlowPunctuationPopUpType(null);
    setShowSkipWarning(false);
    setHasInitializedFlowIndex(false);
    setHookTypeIndex(null);
    setBangTypeIndex(null);
    setRebuttalTypeIndex(null);
    setThesisChoice(null);

    if (step?.id?.startsWith('restate_points_body')) {
        setConclusionStage('transition');
    }

    if (step?.id === 'bridge_background' || step?.id === 'bridge_debate' || step?.id === 'bridge_counter') {
        setSuggestionMode('show');
    }
    
    if (step?.id === 'argumentative_check' && writingMode === 'type') {
        const paragraphs = draftText.split('\n\n');
        let globalSentenceOffset = 0;
        let focusGlobalStart = 0;
        let focusSentencesLen = 0;

        paragraphs.forEach((para) => {
            const paraSentences = getSentences(para);
            if (para.includes('➜')) {
                focusGlobalStart = globalSentenceOffset;
                focusSentencesLen = paraSentences.length;
            }
            globalSentenceOffset += paraSentences.length;
        });

        setArgSentenceIndex(focusGlobalStart);
        setArgFocusParaRange({ start: focusGlobalStart, end: focusGlobalStart + (focusSentencesLen || getSentences(draftText).length) });
        setArgCheckStage('mandatory_broken');
    } else {
        setArgCheckStage('mandatory_broken');
        setArgFocusParaRange(null);
        setArgSentenceIndex(0);
    }

    setArgSubStepIndex(0);
    setArgIsCheckingCurrentSentence(false);
    setArgWarningType(null);
    setArgLastSentenceHadQuote(false);
    setShowArgAnalysisPrompt(false);
    setShowArgAnalysisIdeas(false);
    setShowArgSkipConfirm(false);
    setArgHelpFlowActive(false);
    setArgHelpFlowStep(0);
    setArgHelpFlowShowExplanation(false);
    setFlowCheckMode('ask');
    
    setFlowCategoryPairIndex(0);
    setFlowTransitionPageIndex(0);
    setRepetitionModeHelp('ask');
    setRepetitionMode('ask_help');
    setShowPunctuationMessage(false);
    setExpandedGroup(null);
    onHighlightSentence(null);
    setCheckedRevisionIndices(new Set());
    setRevisionBatchStart(0);
    setRevisionQuestionIndex(0);
    setRevisionNeedsFix(false);
    setRevisionFixStemIndex(0);
    setDismissedLongQuoteNotice(false);
    setShowBlockQuoteDone(false);
    setHasInitializedFlowIndex(false);
    setFlowSentenceIndex(0);
    setFlowParaStart(0);
    setSelfWriteBaselineSentences(null);
    setSelfWriteBaselineLength(null);
    setBridgeIntroWarning(null);
  }, [step?.id, writingMode, onHighlightSentence, isRevisionMode]);
  
  useEffect(() => {
    // ONLY set activeLabelingPart if we are actually in the structure phase (labeling stage)
    // The labeling stage is when step is null and isStructurePhase is true.
    if (isRevisionMode && isStructurePhase && !step && onActiveLabelingPartChange) {
        // We don't auto-set it here anymore, it's set by clicking "Label" buttons in renderStructureCheck
    } else if (isRevisionMode && step?.id && onActiveLabelingPartChange) {
        // If we are in a specific revision step, we might want to highlight but NOT enable labeling clicks.
        // So we set activeLabelingPart to null to disable labeling clicks in DraftPanel,
        // but we'll handle highlighting via onHighlightSentence in a separate effect.
        onActiveLabelingPartChange(null);
    } else if (isRevisionMode && !step && !isStructurePhase && onActiveLabelingPartChange) {
        onActiveLabelingPartChange(null);
    }
  }, [step?.id, isRevisionMode, isStructurePhase, onActiveLabelingPartChange]);

  useEffect(() => {
    if (isRevisionMode) {
      if (isStructurePhase) {
        onShowPartLabelsChange?.(true);
      } else if (!step) {
        onShowPartLabelsChange?.(false);
      }
    }
  }, [isStructurePhase, isRevisionMode, step?.id, onShowPartLabelsChange]);

  useEffect(() => {
    // Highlight the appropriate sentence during revision steps based on previous labeling
    if (isRevisionMode && !isStructurePhase && step?.id && sentenceLabels) {
        const indices = sentenceLabels[step.id];
        if (indices && indices.length > 0) {
            onHighlightSentence(indices);
        } else if (step.id.startsWith('restate_points_body')) {
            // Check if this is a full essay (has other parts)
            const hasOtherParts = essayDraft && Object.entries(essayDraft.parts)
                .some(([type, content]) => type !== 'conclusion' && content && content.trim().length > 0);

            if (hasOtherParts) {
                const bodyNum = step.id.slice(-1);
                const partKey = `body${bodyNum}`;
                const bodyIndices = sentenceLabels[partKey];
                if (bodyIndices && bodyIndices.length > 0) {
                    if (bodyIndices.length === 1) {
                        onHighlightSentence([bodyIndices[0]]);
                    } else {
                        // Highlight first and last sentence of the body paragraph
                        onHighlightSentence([bodyIndices[0], bodyIndices[bodyIndices.length - 1]]);
                    }
                } else {
                    onHighlightSentence(null);
                }
            } else {
                onHighlightSentence(null);
            }
        } else {
            // Only clear if it's not a check that has its own highlighting logic
            const checksWithHighlights = ['repetition_check', 'argumentative_check', 'flow_check', 'capitalization_check', 'spaces_check'];
            if (!checksWithHighlights.includes(step.id)) {
                onHighlightSentence(null);
            }
        }
    }
  }, [step?.id, isRevisionMode, isStructurePhase, sentenceLabels, onHighlightSentence, essayDraft]);

  // Separate effect for re-checking quotation errors as text changes
  useEffect(() => {
    if (step?.id === 'argumentative_check' && writingMode === 'type') {
        const paragraphs = draftText.split('\n\n');
        let globalSentenceOffset = 0;
        let focusSentences: string[] = [];
        let focusGlobalStart = 0;

        paragraphs.forEach((para) => {
            const paraSentences = getSentences(para);
            if (para.includes('➜')) {
                focusSentences = paraSentences;
                focusGlobalStart = globalSentenceOffset;
            }
            globalSentenceOffset += paraSentences.length;
        });

        const sentencesToCheck = focusSentences.length > 0 ? focusSentences : getSentences(draftText);
        const globalOffset = focusSentences.length > 0 ? focusGlobalStart : 0;

        const broken = findBrokenQuoteIndices(sentencesToCheck);
        const mappedBroken = broken.map(b => ({
            index: b.index + globalOffset,
            context: [] // Removed context highlighting as requested
        }));
        setArgBrokenQuoteResults(mappedBroken);

        const nested = findNestedDoubleQuoteIndices(sentencesToCheck);
        const mappedNested = nested.map(n => n + globalOffset);
        setArgNestedQuoteIndices(mappedNested);

        const citationErrors = findCitationPunctuationErrors(sentencesToCheck);
        const mappedCitationErrors = citationErrors.map(c => c + globalOffset);
        setArgCitationPunctuationResults(mappedCitationErrors);

        // If we were in a mandatory stage and the errors are now gone, move to ask_help
        if (argCheckStage === 'mandatory_broken' && mappedBroken.length === 0) {
            if (argHelpFlowActive) {
                setArgHelpFlowActive(false);
                setArgHelpFlowStep(0);
            }
            if (mappedNested.length > 0) setArgCheckStage('mandatory_nested');
            else if (mappedCitationErrors.length > 0) setArgCheckStage('mandatory_citation_punctuation');
            else setArgCheckStage('ask_help');
        } else if (argCheckStage === 'mandatory_nested' && mappedNested.length === 0) {
            if (argHelpFlowActive) {
                setArgHelpFlowActive(false);
                setArgHelpFlowStep(0);
            }
            if (mappedCitationErrors.length > 0) setArgCheckStage('mandatory_citation_punctuation');
            else setArgCheckStage('ask_help');
        } else if (argCheckStage === 'mandatory_citation_punctuation' && mappedCitationErrors.length === 0) {
            setArgCheckStage('ask_help');
        } else if (argCheckStage === 'ask_help' && (mappedBroken.length > 0 || mappedNested.length > 0 || mappedCitationErrors.length > 0)) {
            // If errors reappear, go back to mandatory stages
            if (mappedBroken.length > 0) setArgCheckStage('mandatory_broken');
            else if (mappedNested.length > 0) setArgCheckStage('mandatory_nested');
            else setArgCheckStage('mandatory_citation_punctuation');
        }
    }
  }, [draftText, step?.id, writingMode]);

  // Notice quotes that are long enough to need an ellipsis or block-quote formatting.
  const longQuoteNotice = useMemo(() => {
      if (writingMode !== 'type' || !step) return null;
      const isQuoteStep = step.id.includes('evidence') || step.id === 'argumentative_check';
      if (!isQuoteStep) return null;
      const paragraphs = draftText.split('\n\n');
      const focusIdx = paragraphs.findIndex(p => p.includes('➜'));
      const focusPara = focusIdx === -1 ? draftText : paragraphs[focusIdx];
      // Where the focus paragraph starts in the whole draft
      const paraStart = focusIdx === -1 ? 0 : paragraphs.slice(0, focusIdx).reduce((n, p) => n + p.length + 2, 0);
      const longQuotes = findLongQuotes(focusPara);
      if (longQuotes.length === 0) return null;
      const first = longQuotes[0];
      return {
          message: `Your quote that starts "${first.preview}..." is ${first.wordCount} words long. ${BLOCK_QUOTE_TIP}`,
          start: paraStart + first.start,
          end: paraStart + first.end,
      };
  }, [draftText, step?.id, writingMode]);

  const handleAnalyzeRepetition = () => {
    const matches = findRepeatedWords(draftText);
    const words = matches.map(m => m.word);
    setRepetitionWords(words);
    setCurrentRepetitionWordIndex(0);
    setRepetitionMode(words.length > 0 ? 'scanned' : 'done');
    setRepetitionModeHelp('show');
  };


  const currentInstruction = useMemo(() => {
      if (!step && isRevisionMode) {
          if (isStructurePhase) {
              const isBody12 = paragraphTitle.includes('Body Paragraph 1') || paragraphTitle.includes('Body Paragraph 2');
              const isBP3 = paragraphTitle.includes('Body Paragraph 3') || paragraphTitle.includes('Third Reason') || paragraphTitle.includes('Counterargument');
              if (isBody12 && !bodyParaRevisionType) {
                  // Auto-set to standard to show the standard items by default
                  onBodyParaRevisionTypeChange?.('standard');
                  return "Match each part of the paragraph to your draft. Click LABEL next to a part, then click the sentence or sentences in your draft that belong to it. If you have not written a required part yet, click WRITE.";
              }
              if (isBP3 && !bp3RevisionType) return "Did you write a counterargument paragraph or did you write about a third reason?";
              return "Match each part of the paragraph to your draft. Click LABEL next to a part, then click the sentence or sentences in your draft that belong to it. If you have not written a required part yet, click WRITE.";
          }
          return "Which part do you want to revise? Pick one.";
      }
      if (isRevisionMode && step?.revisionQuestions && step.revisionQuestions.length > 0 && !writingForced) {
          return "Reread the highlighted part of your draft. Then answer each question about it.";
      }
        if (step?.id === 'restate_claim' && !isEasyMode) {
            if (conclusionStage === 'transition') return "Let's start your conclusion. First, pick a transition.";
            return "Step 2: Restate the claim from your thesis statement. Now, restate your claim in a new way. Try not to use the exact same wording as your thesis statement.";
        }
        if (step?.id?.startsWith('restate_points_body')) {
            if (suggestionMode !== 'show') return step.instruction || "";
            const ordinal = step.id.endsWith('body1') ? 'FIRST' : step.id.endsWith('body2') ? 'SECOND' : 'THIRD';
            return `Next, briefly summarize the main reason from your ${ordinal} body paragraph.`;
        }
      if (writingMode === 'handwrite') {
          if (step?.id === 'spaces_check') return "Add a space AFTER each of the highlighted marks.";
          if (step?.id === 'capitalization_check') return "Check that you capitalized the first letter of every sentence.";
          if (step?.id === 'flow_check') return "Look at one sentence at a time. Do you need to add a transition to help this sentence connect to the one before it?";
          if (step?.id === 'repetition_check') return "Read your paragraph sentence by sentence. Look for words you've used too many times in your notebook.";
          if (step?.id === 'argumentative_check') return "Check your paper for quotation marks and citations.";
      }
      if (step?.id === 'spaces_check' && writingMode === 'type') {
          const issues = findMissingSpaceIndices(draftText);
          if (issues.length === 0) return "Good work! You used spaces correctly with all punctuation.";
          return "Check for incorrect spaces BEFORE a punctuation mark, or missing spaces AFTER punctuation.";
      }
      if (step?.id === 'argumentative_check' && writingMode === 'type') {
          if (argCheckStage === 'mandatory_broken' && argBrokenQuoteResults.length > 0) return "Check the highlighted quotation marks. Something is missing or extra.";
          if (argCheckStage === 'mandatory_nested' && argNestedQuoteIndices.length > 0) return "Quotes within a quote use single quotation marks. Update the yellow sentence?";
          if (argCheckStage === 'mandatory_citation_punctuation' && argCitationPunctuationResults.length > 0) return "Check the punctuation before your citation. There should not be a period or comma inside the quotes.";
          if (argCheckStage === 'ask_help') return "Do you want help with checking quotation marks and citations?";
          if (argWarningType === 'topic') return "Usually, writers don't put quotes in the first sentence. Do you want to split up the yellow sentence?";
          if (argWarningType === 'ending') return "Usually, writers do not end with a quote. Do you need tips to analyze this quote?";
          if (showArgAnalysisPrompt) return "It's best to analyze each quote. Do you want to see analysis ideas?";
          if (showArgAnalysisIdeas) return "Choose an analysis strategy to explain your evidence:";
          if (argIsCheckingCurrentSentence) return "Check the yellow sentence for quotation marks and a citation!";
          const sentences = getSentences(draftText);
          if (argSentenceIndex >= sentences.length) return "Great job checking your work!";
          return "Does the yellow sentence include words copied from a text?";
      }
      if (step?.id === 'flow_check' && writingMode === 'type') {
          if (flowCheckMode === 'ask') return "Transition words or phrases help sentences flow, and they help your reader understand the connections between your ideas. Do you want help checking transitions?";
          const sentences = getSentences(draftText);
          if (flowSentenceIndex >= sentences.length) return "Nice work! You checked the flow of every sentence.";
          if (isBigJumpFlowMode) return "The yellow sentence makes a big jump and it doesn't feel connected to the blue sentence. Consider adding another sentence or two to the blue highlighted part to continue that point and bring it closer to the idea in the yellow sentence.";
          return `Do you need to add a transition to help the yellow sentence connect to the sentence before it?`;
      }
      if (step?.id === 'repetition_check') {
          if (repetitionMode === 'ask_help') {
              if (writingMode === 'handwrite') return "Underline words you used more than twice.";
              return "Do you want help checking for repeated words and phrases?";
          }
          if (repetitionWords.length > 0 && repetitionMode !== 'done') {
            const currentItem = repetitionWords[currentRepetitionWordIndex];
            if (repetitionModeHelp === 'show') return "Try to use different words or change the sentence structure.";
            return `I found the phrase "${currentItem}" repeated in the yellow areas. Do you want help rewording?`;
          }
      }
      return step?.instruction || "";
  }, [step, isRevisionMode, isStructurePhase, repetitionMode, repetitionWords, currentRepetitionWordIndex, writingMode, argCheckStage, argSentenceIndex, argIsCheckingCurrentSentence, argWarningType, draftText, flowCheckMode, flowSentenceIndex, repetitionModeHelp, conclusionStage, showArgAnalysisPrompt, showArgAnalysisIdeas, paragraphTitle, writingForced, bodyParaRevisionType, bp3RevisionType, suggestionMode, isEasyMode]);

  useEffect(() => {
     if (autoAudio && currentInstruction) speak(currentInstruction);
     return () => stopSpeech();
  }, [currentInstruction, step?.id, autoAudio]);

  // Re-check scroll indicator when font size or instruction text changes
  useEffect(() => {
    checkScrollIndicator();
  }, [fontSize, currentInstruction, checkScrollIndicator]);

  useEffect(() => {
      if (step?.id === 'argumentative_check' && writingMode === 'type') {
          if (argCheckStage === 'sentences') onHighlightSentence(argSentenceIndex);
          else if (argCheckStage === 'mandatory_broken') {
              const res = argBrokenQuoteResults[argSubStepIndex];
              if (res) onHighlightSentence({ yellow: [res.index], blue: res.context });
              else onHighlightSentence(null);
          } else if (argCheckStage === 'mandatory_nested') {
              const res = argNestedQuoteIndices[argSubStepIndex];
              if (res !== undefined) onHighlightSentence(res);
              else onHighlightSentence(null);
          } else if (argCheckStage === 'mandatory_citation_punctuation') {
              const res = argCitationPunctuationResults[argSubStepIndex];
              if (res !== undefined) onHighlightSentence(res);
              else onHighlightSentence(null);
          }
      } else if (step?.id === 'flow_check' && writingMode === 'type') {
          // Highlights handled in other effect for better transition/init
      } else if (step?.stepType === 'conclusion' && conclusionStage === 'restate' && writingMode === 'type') {
          // Highlights handled in other effect
      }
  }, [step?.id, step?.stepType, argCheckStage, argSentenceIndex, argSubStepIndex, argBrokenQuoteResults, argNestedQuoteIndices, argCitationPunctuationResults, flowCheckMode, onHighlightSentence, conclusionStage, writingMode]);

  const isWritingStep = useMemo(() => {
    if (!step) return false;
    const nonWritingIds = ['pre_revision_check', 'spaces_check', 'capitalization_check', 'flow_check', 'repetition_check', 'argumentative_check', 'check_more_evidence_standard', 'check_more_evidence_counter', 'check_mixed_evidence_final', 'check_mixed_force_counter'];
    return !nonWritingIds.includes(step.id) && !step.id.includes('mixed_evidence_choice');
  }, [step]);

  const didTextChangeInThisStep = useMemo(() => {
      // Arrows and spacing are moved around by the app itself (for example when leaving the
      // "More evidence?" screen), so only a change in the actual words counts as typing.
      const wordsOnly = (t: string) => t.replace(/➜/g, '').replace(/\s+/g, ' ').trim();
      const currentClean = wordsOnly(draftText);
      const startClean = wordsOnly(textAtStepStart);
      return currentClean !== startClean && currentClean.length > 0;
  }, [draftText, textAtStepStart]);

  const isPunctuationMissing = useMemo(() => {
    if (writingMode !== 'type' || !isWritingStep || !didTextChangeInThisStep) return false;
    // Only check punctuation on text added in THIS step — not earlier content the student
    // already wrote (and which may contain accidental line-breaks from previous steps).
    const cleanCurrent = cleanArrows(draftText).trim();
    const cleanStart  = cleanArrows(textAtStepStart).trim();
    const newText = cleanCurrent.startsWith(cleanStart)
        ? cleanCurrent.slice(cleanStart.length).trim()
        : cleanCurrent; // fallback if student edited text non-linearly
    return newText.length > 0 && !checkPunctuation(newText);
  }, [writingMode, isWritingStep, didTextChangeInThisStep, draftText, textAtStepStart]);

  useEffect(() => {
    if (!isPunctuationMissing) setShowPunctuationMessage(false);
  }, [isPunctuationMissing]);

  useEffect(() => {
    if (showAnalyzeEvidenceCheck) {
        const currentSents = getSentences(draftText);
        const startSents = getSentences(textAtStepStart);
        const newIndices = currentSents
            .map((sent, idx) => ({ sent, idx }))
            .filter(({ sent, idx }) => idx >= startSents.length || (startSents[idx] !== sent))
            .map(item => item.idx);
        
        if (newIndices.length > 0) {
            onHighlightSentence(newIndices);
        }
    }
  }, [showAnalyzeEvidenceCheck, draftText, textAtStepStart, onHighlightSentence]);

  const handleNextClick = () => {
    if (isPunctuationMissing) { 
        setShowPunctuationMessage(true); 
        return; 
    }
    setShowPunctuationMessage(false);

    // Revision Mode: moving on with questions still unanswered asks first.
    if (isRevisionMode && hasCompletedPreRevisionChecks && step && !writingForced && !showRevisionSkipWarning
        && randomizedQuestions.length > 0 && revisionQuestionIndex < randomizedQuestions.length) {
        setShowRevisionSkipWarning(true);
        return;
    }
    setShowRevisionSkipWarning(false);

    // Analyze Evidence Screening Flow (type mode only — handwrite students write on paper)
    if (writingMode === 'type' && isWritingStep && !isRevisionMode && step?.stepType === 'analysis') {
        if (!showAnalyzeEvidenceCheck && !showAnalyzeEvidenceStarters) {
            if (!didTextChangeInThisStep) {
                setShowSkipWarning(true);
                return;
            } else {
                setShowAnalyzeEvidenceCheck(true);
                return;
            }
        }
    }

    if (writingMode === 'type' && showAnalyzeEvidenceStarters) {
        const currentClean = draftText.replace(/➜\s?/g, '').trim();
        const startersStartClean = textAtStartersStart.replace(/➜\s?/g, '').trim();
        if (currentClean === startersStartClean) {
            setShowSkipWarning(true);
            return;
        }
    }

    if (writingMode === 'type' && isWritingStep && !isRevisionMode && !didTextChangeInThisStep) { setShowSkipWarning(true); return; }
    
    if (isRevisionMode && step?.id && onRevisionsChecked) onRevisionsChecked();
    
    // reset analysis flow states for next step
    setShowAnalyzeEvidenceCheck(false);
    setShowAnalyzeEvidenceStarters(false);
    
    const stepHasTransitions = step?.suggestions?.some(s => s.purpose.toLowerCase().includes('transition'));
    if (!isRevisionMode && writingMode === 'type' && step?.stepType === 'conclusion' && stepHasTransitions && conclusionStage === 'transition') {
      if (!didTextChangeInThisStep && !showSkipWarning) {
        setShowSkipWarning(true);
        return;
      }
      setConclusionStage('restate');
      return;
    }

    // If we are in revision mode and haven't finished pre-checks, 
    // we should always call onNextStep to let App.tsx handle the transition to the menu.
    if (isRevisionMode && !hasCompletedPreRevisionChecks) {
        onNextStep();
        return;
    }

    // Finishing the last part in Revision Mode runs the same end checks (flow, repeated
    // words) as the "Finish Revision" button on the parts list.
    if (isLastStep) { if (isRevisionMode && onStartFinalChecks) onStartFinalChecks(); else onFinish(); }
    else onNextStep();
  };

  // Whether the main Next button is on screen for this step.
  const showMainNext = !isCheckingFlow && step?.id !== 'bridge_intro' && step?.id !== 'repetition_check' && step?.id !== 'argumentative_check' && step?.id !== 'flow_check' && step?.id !== 'capitalization_check' && step?.id !== 'spaces_check' && (!isRevisionMode || (isRevisionMode && !step && !isStructurePhase)) && !writingForced && !step?.id?.includes('mixed_evidence_choice') && step?.id !== 'check_more_evidence_standard' && step?.id !== 'check_more_evidence_counter' && step?.id !== 'check_mixed_evidence_final' && step?.id !== 'check_mixed_force_counter' && !(step?.stepType === 'conclusion' && step?.suggestions?.some(s => s.purpose.toLowerCase().includes('transition')) && conclusionStage === 'transition') && !showAnalyzeEvidenceCheck && !showAnalyzeEvidenceStarters;

  // Prompt bar under the draft box. Only while typing a new paragraph, on steps where the student writes.
  const typingNewParagraph = !!step && writingMode === 'type' && isWritingStep && !isRevisionMode;
  const nudgeActive = showMainNext && typingNewParagraph;
  // Set while drawing the step, when the "Give me ideas / I'll write it myself" choice is on screen.
  const askChoiceShownRef = useRef(false);
  askChoiceShownRef.current = false;
  const lastNudgeSent = useRef<string>('null');

  useEffect(() => {
    if (!onNextNudgeChange) return;
    // The draft box stays locked until the student makes that choice (unless they already wrote something here).
    // It is also locked on the yes/no question screens ("More evidence?" and the like).
    const onQuestionScreen = !!step && writingMode === 'type' && !isRevisionMode && (step.id.startsWith('check_more_evidence') || step.id === 'check_mixed_evidence_final' || step.id === 'check_mixed_force_counter' || step.id.includes('mixed_evidence_choice'));
    const locked = onQuestionScreen || (typingNewParagraph && askChoiceShownRef.current && !didTextChangeInThisStep);
    let nudge: NextNudge | null = null;
    if (step && (locked || nudgeActive)) {
      const buttonLabel = isLastStep ? 'Finish & Save' : 'Next';
      const { base, doing } = partPhrases(step);
      const level: NextNudge['level'] = locked ? 'locked' : newSentenceCount >= 3 ? 'extra' : newSentenceCount >= 1 ? 'ready' : 'idle';
      const prompt = level === 'locked'
        ? (onQuestionScreen ? 'Answer the question on the left to keep going.' : 'To start typing, click "Give me ideas" or "I\'ll write it myself."')
        : level === 'idle'
          ? `After you ${base}, click ${buttonLabel}.`
          : isLastStep
            ? `Did you finish ${doing}? If so, click ${buttonLabel}.`
            : `Did you finish ${doing}? If so, click ${buttonLabel} to write the next part.`;
      nudge = {
        level, prompt, buttonLabel, isLastStep,
        showNext: nudgeActive,
        warning: !nudgeActive ? null : showPunctuationMessage ? 'punctuation' : showRunOnWarning ? 'runon' : null,
      };
    }
    const key = JSON.stringify(nudge);
    if (key !== lastNudgeSent.current) {
      lastNudgeSent.current = key;
      onNextNudgeChange(nudge);
    }
  });

  useEffect(() => () => { lastNudgeSent.current = 'null'; onNextNudgeChange?.(null); }, [onNextNudgeChange]);

  // Lets the Next button under the draft box do exactly what the main Next button does.
  useEffect(() => {
    if (!nextActionRef) return;
    nextActionRef.current = handleNextClick;
    return () => { nextActionRef.current = null; };
  });

  const handleBackAction = () => {
    if (writingForced) { setWritingForced(false); onBackToRevisionMenu?.(); return; }
    if (activeLabelingPart) {
        onActiveLabelingPartChange?.(null);
        return;
    }
    if (step?.id === 'flow_check') {
        if (isBigJumpFlowMode) {
            setIsBigJumpFlowMode(false);
            return;
        }
        // Minimum index: if preceding paragraph exists, blue starts at paraStart-1 (flowParaStart - 1
        // would show last sentence of prior para as blue). Without a preceding paragraph, blue starts
        // at the first sentence of this paragraph (flowParaStart), so yellow is flowParaStart + 1.
        const minFlowIdx = flowParaStart > 0 ? flowParaStart : flowParaStart + 1;
        if (flowSentenceIndex > minFlowIdx) {
            setFlowSentenceIndex(prev => prev - 1);
            return;
        }
        if (handwriteFlowCategory !== null) {
            setHandwriteFlowCategory(null);
            return;
        }
        if (flowCheckMode === 'help') {
            setFlowCheckMode('ask');
            setHasInitializedFlowIndex(false);
            return;
        }
    }
    if (step?.id === 'repetition_check') {
        if (repetitionMode === 'scanned') {
            setRepetitionMode('ask_help');
            return;
        }
    }
    if (isRevisionMode && !step && !isStructurePhase) {
        setIsStructurePhase(true);
        onShowPartLabelsChange?.(true);
        return;
    }
    if (isRevisionMode && isStructurePhase) {
        if (bp3RevisionType) {
            onBp3RevisionTypeChange?.(null);
            return;
        }
        if (bodyParaRevisionType) {
            onBodyParaRevisionTypeChange?.(null);
            return;
        }
    }
    if (argWarningType !== null) { setArgWarningType(null); setArgIsCheckingCurrentSentence(false); return; }
    if (showArgAnalysisPrompt) { setShowArgAnalysisPrompt(false); return; }
    if (showArgAnalysisIdeas) {
        if (analysisMode === 'sub_strategy_show') { setAnalysisMode('sub_strategy_ask'); return; }
        if (analysisMode === 'sub_strategy_ask') { setAnalysisMode('select'); return; }
        setShowArgAnalysisIdeas(false);
        setShowArgAnalysisPrompt(true);
        return;
    }
    if (suggestionMode === 'show') {
        if (step?.id === 'hook' && hookTypeIndex !== null) { setHookTypeIndex(null); setCurrentSuggestionIndex(0); return; }
        if (step?.id === 'end_with_bang' && bangTypeIndex !== null) { setBangTypeIndex(null); setCurrentSuggestionIndex(0); return; }
        if (step?.stepType === 'rebuttal' && rebuttalTypeIndex !== null) { setRebuttalTypeIndex(null); setCurrentSuggestionIndex(0); return; }
        if (step?.id === 'thesis' && thesisChoice !== null) { setThesisChoice(null); setCurrentSuggestionIndex(0); return; }
        setSuggestionMode('ask');
        return;
    }
    if (step?.stepType === 'analysis') {
        if (showAnalyzeEvidenceCheck) {
            setShowAnalyzeEvidenceCheck(false);
            return;
        }
        if (showAnalyzeEvidenceStarters) {
            setShowAnalyzeEvidenceStarters(false);
            setShowAnalyzeEvidenceCheck(true);
            return;
        }
        if (selectedEvidenceType) { setSelectedEvidenceType(null); setAnalysisMode('evidence_type_pick'); return; }
        if (analysisMode !== 'select') { setAnalysisMode('select'); return; }
    }
    if (step?.id === 'restate_claim' && conclusionStage === 'restate') { setConclusionStage('transition'); setSuggestionMode('ask'); return; }
    if (step?.id?.startsWith('restate_points_body') && conclusionStage === 'restate') { setConclusionStage('transition'); setSuggestionMode('ask'); return; }
    if (step?.stepType === 'conclusion' && conclusionStage === 'restate') { 
        setConclusionStage('transition'); 
        setSuggestionMode('ask');
        return; 
    }

    if (flowCheckMode === 'help') {
        if (handwriteFlowCategory !== null) {
            setHandwriteFlowCategory(null);
            setFlowTransitionPageIndex(0);
            setCurrentSuggestionIndex(0);
            setShowExampleInFlow(false);
            return;
        }
        setFlowCheckMode('ask');
        return;
    }

    if (repetitionMode === 'scanned' || repetitionMode === 'fixing' || repetitionMode === 'done') {
        setRepetitionMode('ask_help');
        onHighlightRanges?.(null);
        return;
    }

    onPreviousStep();
  };

  const renderButtonContent = (label: string, onClick: () => void, extraClasses: string = "", alwaysShowAudio: boolean = false, forceNestedText: boolean = false) => {
      const isLong = label.split(/\s+/).length >= 2 || alwaysShowAudio;
      return (
          <div 
            role="button"
            tabIndex={0}
            onClick={onClick} 
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
            className={`group relative flex items-center justify-between gap-3 text-left transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${getButtonPaddingClass(fontSize)} ${extraClasses}`}
          >
              <div className="flex-grow">
                  <TextAsImage text={label} fontSize={fontSize} hideAudioIcon={true} isNested={forceNestedText || extraClasses.includes('bg-indigo-600')} />
              </div>
              {isLong && (
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleAudioToggle(label); }} 
                    className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${playingText === label ? 'bg-indigo-200 text-indigo-800' : 'text-indigo-400 group-hover:text-indigo-600 group-hover:bg-indigo-50'}`}
                    aria-label="Play audio"
                  >
                      <SpeakerWaveIcon className="w-4 h-4" />
                  </button>
              )}
          </div>
      );
  };

  const handleAudioToggle = (textToPlay: string) => {
    if (playingText === textToPlay) stopSpeech();
    else speak(textToPlay);
  };

  useEffect(() => {
    if (showSkipWarning && autoAudio) {
        handleAudioToggle("Did you mean to skip this step? You haven't changed your paragraph for this part.");
    }
  }, [showSkipWarning, autoAudio]);

  useEffect(() => {
    if (showChecklistHint && checklistHintContent && autoAudio) {
        handleAudioToggle(`${checklistHintContent.title}. ${checklistHintContent.content}. ${checklistHintContent.example || ""}`);
    }
  }, [showChecklistHint, checklistHintContent, autoAudio]);

  const handleEvidenceTypeSelect = (typeName: string) => {
      setSelectedEvidenceType(typeName);
      setAnalysisMode('sub_strategy_show');
  };

  const renderStructureCheck = () => {
      const isIntro = paragraphTitle.toLowerCase().includes('introduction');
      const isConclusion = paragraphTitle.toLowerCase().includes('conclusion');
      const isBody12 = paragraphTitle.includes('Body Paragraph 1') || paragraphTitle.includes('Body Paragraph 2');

      // Prerequisite questions for Body Paragraphs in Revision Mode
      if (isBody12 && !bodyParaRevisionType) {
          // Skip question and go straight to labeling
          onBodyParaRevisionTypeChange?.('mixed');
          return null;
      }

      if (isBP3 && !bp3RevisionType) {
          return (
              <div className="space-y-4 animate-fadeIn">
                  <p className={`font-bold text-slate-800 ${getFontSizeClass(fontSize)}`}>Did you write a counterargument paragraph or did you write about a third reason?</p>
                  <button onClick={() => onBp3RevisionTypeChange?.('counter')} className={`w-full bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 transition-all font-bold text-indigo-700 text-left ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>
                      I wrote a counterargument paragraph
                  </button>
                  <button onClick={() => onBp3RevisionTypeChange?.('reason')} className={`w-full bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 transition-all font-bold text-indigo-700 text-left ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>
                      I wrote about a third reason
                  </button>
              </div>
          );
      }

      interface StructureItem { label: string; mnemonic: string; stepId: string; isHeader?: boolean; isSubItem?: boolean; isOptional?: boolean; }

      let items: StructureItem[] = [];
      if (isIntro) {
          items = [
              { mnemonic: 'A', label: 'Hook (Attention Getter)', stepId: 'hook' },
              { mnemonic: 'B', label: 'Bridge', stepId: '', isHeader: true },
              { mnemonic: '', label: 'Background Information', stepId: 'bridge_background', isSubItem: true },
              { mnemonic: '', label: 'Sum up the Debate', stepId: 'bridge_debate', isSubItem: true },
              { mnemonic: '', label: 'Counterargument', stepId: 'bridge_counter', isSubItem: true },
              { mnemonic: 'C', label: 'Thesis statement (Claim)', stepId: 'thesis' }
          ];
      } else if (isConclusion) {
          items = [
              { mnemonic: 'X', label: 'Restate claim (Explain claim again)', stepId: 'restate_claim' },
              { mnemonic: 'Y', label: 'Summarize main point: Body 1', stepId: 'restate_points_body1' },
              { mnemonic: 'Y', label: 'Summarize main point: Body 2', stepId: 'restate_points_body2' },
              { mnemonic: 'Y', label: 'Summarize main point: Body 3', stepId: 'restate_points_body3' },
              { mnemonic: 'Z', label: 'End with a bang! (Zing them with a lasting thought)', stepId: 'end_with_bang' }
          ];
      } else if (isBody12) {
          items = [
              { mnemonic: 'T', label: 'Topic sentence', stepId: 'topic_sentence' },
              { mnemonic: 'I', label: 'Important evidence #1', stepId: 'evidence1' },
              { mnemonic: 'D', label: 'Detailed explanation #1', stepId: 'analyze1' },
              { mnemonic: 'I', label: 'Important evidence #2', stepId: 'evidence2' },
              { mnemonic: 'D', label: 'Detailed explanation #2', stepId: 'analyze2' },
              { mnemonic: 'I', label: 'Important evidence #3', stepId: 'evidence3', isOptional: true },
              { mnemonic: 'D', label: 'Detailed explanation #3', stepId: 'analyze3', isOptional: true },
              { mnemonic: 'I', label: 'Important evidence from the other side', stepId: 'evidence_counter_mixed', isOptional: true },
              { mnemonic: 'D', label: 'Detailed explanation (rebuttal)', stepId: 'rebuttal_mixed', isOptional: true },
              { mnemonic: 'E', label: 'Ending (concluding sentence)', stepId: 'conclusion_sentence' }
          ];
      } else if (isBP3) {
          if (bp3RevisionType === 'counter') {
              items = [
                  { mnemonic: 'T', label: "Topic sentence (the other side's view)", stepId: 'topic_sentence' },
                  { mnemonic: 'I', label: 'Important evidence from the other side #1', stepId: 'evidence_counter_1' },
                  { mnemonic: 'D', label: 'Detailed explanation (rebuttal) #1', stepId: 'rebuttal_1' },
                  { mnemonic: 'I', label: 'Important evidence from the other side #2', stepId: 'evidence_counter_2' },
                  { mnemonic: 'D', label: 'Detailed explanation (rebuttal) #2', stepId: 'rebuttal_2' },
                  { mnemonic: 'E', label: 'Ending (concluding sentence)', stepId: 'conclusion_sentence_counter' }
              ];
          } else {
              items = [
                  { mnemonic: 'T', label: 'Topic sentence', stepId: 'topic_sentence' },
                  { mnemonic: 'I', label: 'Important evidence #1', stepId: 'evidence1' },
                  { mnemonic: 'D', label: 'Detailed explanation #1', stepId: 'analyze1' },
                  { mnemonic: 'I', label: 'Important evidence #2', stepId: 'evidence2' },
                  { mnemonic: 'D', label: 'Detailed explanation #2', stepId: 'analyze2' },
                  { mnemonic: 'E', label: 'Ending (concluding sentence)', stepId: 'conclusion_sentence' }
              ];
          }
      }

      // Adds a "[... goes here]." placeholder sentence for a part the student has not written yet,
      // and labels it. Everything stays inside the paragraph being revised, and sentence numbers
      // are counted the same way DraftPanel counts them (paragraph by paragraph).
      const insertPartPlaceholder = (item: StructureItem, itemIdx: number) => {
          const paragraphs = draftText.split('\n\n');
          let focusP = paragraphs.findIndex(p => p.includes('➜'));
          if (focusP === -1) focusP = paragraphs.length - 1;
          const focusStart = paragraphs.slice(0, focusP).reduce((n, p) => n + getSentences(p).length, 0);
          const focusSents = getSentences(paragraphs[focusP]);
          const focusEnd = focusStart + focusSents.length;
          const labelsInFocus = (stepId: string) =>
              (sentenceLabels?.[stepId] || []).filter(i => i >= focusStart && i < focusEnd);

          // Where does it go? Right after the nearest labeled part before it; otherwise right
          // before the nearest labeled part after it; otherwise at the start or end of the paragraph.
          let insertAt = -1;
          const realParts = items.filter(it => !it.isHeader);
          // The last part of the paragraph always goes at the very end, after any sentences
          // the student has not labeled yet.
          if (realParts[realParts.length - 1]?.stepId === item.stepId) insertAt = focusEnd;
          // ...and the first part always goes at the very start.
          else if (realParts[0]?.stepId === item.stepId) insertAt = focusStart;
          for (let i = itemIdx - 1; i >= 0 && insertAt === -1; i--) {
              const found = labelsInFocus(items[i].stepId);
              if (found.length > 0) insertAt = Math.max(...found) + 1;
          }
          for (let i = itemIdx + 1; i < items.length && insertAt === -1; i++) {
              const found = labelsInFocus(items[i].stepId);
              if (found.length > 0) insertAt = Math.min(...found);
          }
          if (insertAt === -1) {
              const realItems = items.filter(it => !it.isHeader);
              const isFirstPart = realItems[0]?.stepId === item.stepId;
              insertAt = isFirstPart ? focusStart : focusEnd;
          }

          // The period makes the placeholder count as its own sentence.
          const placeholder = `[${item.label} goes here].`;
          const local = insertAt - focusStart;
          const parts = focusSents.slice();
          const hadArrow = parts.length > 0 && /^➜\s?/.test(parts[0]);
          if (hadArrow) parts[0] = parts[0].replace(/^➜\s?/, '');
          if (local > 0 && !/\s$/.test(parts[local - 1])) parts[local - 1] += ' ';
          parts.splice(local, 0, placeholder + (local < focusSents.length ? ' ' : ''));
          const isOnlyArrow = focusSents.length === 1 && focusSents[0].replace('➜', '').trim() === '';
          paragraphs[focusP] = (hadArrow || paragraphs[focusP].includes('➜') ? '➜ ' : '') + parts.join('').trim();

          onDraftChange?.(paragraphs.join('\n\n'));
          onHighlightSentence?.(insertAt);
          // An empty paragraph (just the arrow) already counted as one sentence, so nothing shifts.
          onLabelSentence?.(item.stepId, insertAt, !isOnlyArrow);
      };

      const allChecked = items.every((item, idx) => item.isHeader || item.isOptional || checkedStructureIndices.has(idx) || (sentenceLabels && sentenceLabels[item.stepId]?.length > 0));

      const nextItemToLabel = items.find((item, idx) => !item.isHeader && !item.isOptional && !checkedStructureIndices.has(idx) && !(sentenceLabels && sentenceLabels[item.stepId]?.length > 0));
      const goToRevisionMenu = () => { stopSpeech(); setIsStructurePhase(false); onShowPartLabelsChange?.(false); };

      if (writingChoiceItem) {
        return (
          <div className="space-y-6 animate-fadeIn p-2">
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900 leading-tight">
                Ready to write?
              </h3>
              <p className={`text-slate-600 font-medium ${getFontSizeClass(fontSize)}`}>
                Are you ready to write this part now, or do you just want to mark the spot where it will go?
              </p>
            </div>
            
            <div className="grid gap-3">
              <button 
                onClick={() => {
                  setWritingForced(true);
                  jumpToStepById(writingChoiceItem.item.stepId);
                  setWritingChoiceItem(null);
                }}
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
              >
                Ready to write
              </button>
              
              <button 
                onClick={() => {
                  insertPartPlaceholder(writingChoiceItem.item, writingChoiceItem.idx);
                  setWritingChoiceItem(null);
                }}
                className="w-full bg-white border-2 border-indigo-100 text-indigo-700 py-4 rounded-2xl font-black text-lg hover:bg-indigo-50 transition-all active:scale-[0.98]"
              >
                Just label where it goes
              </button>
              
              <button 
                onClick={() => setWritingChoiceItem(null)}
                className="text-slate-400 font-bold text-sm hover:text-slate-600 py-2 transition-colors"
              >
                Go back
              </button>
            </div>
          </div>
        );
      }

      return (
          <div className="space-y-6 animate-fadeIn">
              {activeLabelingPart ? (
                  <div className="bg-indigo-600 text-white p-4 rounded-xl shadow-lg mb-4">
                      <div className="flex justify-between items-center gap-3">
                          <div>
                              <p className="text-xs font-black uppercase tracking-widest opacity-80">Labeling: {items.find(it => it.stepId === activeLabelingPart)?.label || 'this part'}</p>
                              <p className="font-bold">In your draft, click every sentence that belongs to this part. Click a sentence again to undo. Then click Done.</p>
                          </div>
                          <button 
                            onClick={() => {
                                onActiveLabelingPartChange?.(null);
                                // Everything is labeled: move on and ask what to revise.
                                if (allChecked) goToRevisionMenu();
                            }}
                            className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-black text-sm hover:bg-indigo-50 transition-all flex-shrink-0"
                          >
                            Done
                          </button>
                      </div>
                  </div>
              ) : allChecked ? (
                  <div className="bg-green-50 border-2 border-green-200 p-4 rounded-xl space-y-3">
                      <p className={`text-green-900 font-bold ${getFontSizeClass(fontSize)}`}>Every part is labeled. Next, choose what you want to revise.</p>
                      <button onClick={goToRevisionMenu} className={`w-full bg-indigo-600 text-white rounded-xl font-black shadow-lg hover:bg-indigo-700 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Choose what to revise</button>
                  </div>
              ) : nextItemToLabel ? (
                  <div className="bg-amber-50 border-2 border-amber-200 p-4 rounded-xl space-y-3">
                      <p className={`text-amber-900 font-bold ${getFontSizeClass(fontSize)}`}>
                          Next part to find: <span className="font-black">{nextItemToLabel.mnemonic ? `${nextItemToLabel.mnemonic}: ` : ''}{nextItemToLabel.label}</span>
                      </p>
                      <div className="flex gap-2">
                          <button onClick={() => onActiveLabelingPartChange?.(nextItemToLabel.stepId)} className="flex-1 bg-indigo-600 text-white rounded-lg font-black py-2.5 px-3 hover:bg-indigo-700 transition-all">I wrote it. Let me label it</button>
                          <button onClick={() => setWritingChoiceItem({ item: nextItemToLabel, idx: items.indexOf(nextItemToLabel) })} className="flex-1 bg-white border-2 border-indigo-100 text-indigo-700 rounded-lg font-black py-2.5 px-3 hover:bg-indigo-50 transition-all">I didn't write it yet</button>
                      </div>
                  </div>
              ) : null}
              <div className="bg-indigo-50 p-6 rounded-2xl border-2 border-indigo-100 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                      <h4 className="text-indigo-900 font-black text-xs uppercase tracking-[0.2em]">Paragraph Parts</h4>
                      {sentenceLabels && Object.values(sentenceLabels).some(indices => indices.length > 0) && (
                          confirmClearLabels ? (
                              <div className="flex items-center gap-2">
                                  <button
                                      onClick={() => {
                                          Object.keys(sentenceLabels).forEach(partId => {
                                              onLabelSentence?.(partId, -1, false);
                                          });
                                          setConfirmClearLabels(false);
                                      }}
                                      className="text-white bg-red-600 hover:bg-red-700 px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider transition-colors"
                                  >
                                      Confirm remove all
                                  </button>
                                  <button
                                      onClick={() => setConfirmClearLabels(false)}
                                      className="text-slate-500 text-[10px] font-black uppercase tracking-wider hover:text-slate-700"
                                  >
                                      Cancel
                                  </button>
                              </div>
                          ) : (
                              <button 
                                  onClick={() => setConfirmClearLabels(true)}
                                  className="text-red-500 text-[10px] font-black uppercase tracking-wider hover:text-red-700 transition-colors"
                              >
                                  Remove all labels
                              </button>
                          )
                      )}
                  </div>
                  <div className="space-y-4">
                      {items.map((item, idx) => {
                          const pTitleLower = paragraphTitle.toLowerCase();
                          const isCounterMode = pTitleLower.includes('counterargument') || (isBP3 && bp3RevisionType === 'counter');

                          const isLabeled = sentenceLabels && sentenceLabels[item.stepId]?.length > 0;
                          const isSkipped = checkedStructureIndices.has(idx);
                          const isChecked = isSkipped || isLabeled;
                          const isOrange = (isCounterMode && (item.mnemonic === 'T' || item.stepId.includes('evidence'))) || item.stepId.includes('evidence_counter') || item.stepId.includes('counter');
                          
                          let bgColorClass = 'bg-indigo-600';
                          if (isOrange) bgColorClass = 'bg-orange-500';
                          else if (item.isOptional) bgColorClass = 'bg-indigo-400';

                          let textColorClass = 'text-indigo-900';
                          if (isOrange) textColorClass = 'text-orange-600';
                          else if (item.isOptional) textColorClass = 'text-indigo-400';

                          const getSmallerFontSizeClass = (size: string) => {
                              switch(size) {
                                  case 'sm': return 'text-base';
                                  case 'base': return 'text-lg';
                                  case 'lg': return 'text-xl';
                                  case 'xl': return 'text-2xl';
                                  default: return 'text-lg';
                              }
                          };
                          
                          return (
                            <div key={idx} className="flex flex-col gap-2">
                              <div className={`flex gap-4 items-center group ${item.isHeader ? 'mt-4' : ''} ${item.isSubItem ? 'ml-12' : ''}`}>
                                  {item.mnemonic !== '' ? (
                                      <div 
                                        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shadow-sm ${bgColorClass} text-white ${!item.isHeader && isChecked ? 'opacity-40' : ''}`}
                                        title={item.label}
                                      >
                                          {item.mnemonic}
                                      </div>
                                  ) : !item.isHeader && (
                                      <div className="w-8 flex-shrink-0" />
                                  )}
                                  
                                  {item.isHeader ? (
                                      <span className={`font-black text-indigo-900 ${getFontSizeClass(fontSize)} uppercase tracking-tight`}>
                                          {item.mnemonic}: {item.label}
                                      </span>
                                  ) : (
                                      <>
                                          <div className={`flex-grow flex items-center gap-3`}>
                                              <span className={`font-bold ${item.isOptional || item.stepId === 'thesis' ? getSmallerFontSizeClass(fontSize) : getFontSizeClass(fontSize)} ${textColorClass} ${isChecked ? 'opacity-40 line-through' : ''}`}>
                                                  {(item.mnemonic !== '' && item.mnemonic !== '•') ? `${item.mnemonic}: ` : ''}{item.label}
                                                  {item.isOptional && " [OPTIONAL]"}
                                              </span>
                                          </div>
                                          <div className="flex gap-2">
                                              {!isChecked && (
                                                  <button 
                                                      onClick={() => setWritingChoiceItem({ item, idx })}
                                                      className={`text-[10px] font-black uppercase ${isOrange ? 'text-orange-500 hover:text-orange-700 border-orange-100' : 'text-indigo-500 hover:text-indigo-700 border-indigo-100'} bg-white px-3 py-1 rounded-lg border shadow-sm whitespace-nowrap`}
                                                  >
                                                      Write
                                                  </button>
                                              )}
                                              {item.isOptional && (
                                                  <button 
                                                      onClick={() => {
                                                          const newSet = new Set(checkedStructureIndices);
                                                          const isSkipping = !newSet.has(idx);
                                                          if (newSet.has(idx)) newSet.delete(idx); else newSet.add(idx);
                                                          
                                                          // Clicking "not using" for either the counterargument or the additional important evidence 
                                                          // should immediately cross out the detailed analysis or detailed rebuttal that follows it.
                                                          if (isSkipping) {
                                                              if (item.stepId === 'evidence3') {
                                                                  const analyze3Idx = items.findIndex(i => i.stepId === 'analyze3');
                                                                  if (analyze3Idx !== -1) newSet.add(analyze3Idx);
                                                              } else if (item.stepId === 'evidence_counter_mixed') {
                                                                  const rebuttalIdx = items.findIndex(i => i.stepId === 'rebuttal_mixed');
                                                                  if (rebuttalIdx !== -1) newSet.add(rebuttalIdx);
                                                              }
                                                          }
                                                          
                                                          setCheckedStructureIndices(newSet);
                                                      }}
                                                      className={`text-[10px] font-black uppercase px-3 py-1 rounded-lg border shadow-sm whitespace-nowrap transition-all ${isSkipped ? 'bg-slate-500 text-white border-slate-600' : 'bg-white text-slate-500 border-slate-100 hover:text-slate-700'}`}
                                                  >
                                                      {isSkipped ? 'Using' : 'Not using'}
                                                  </button>
                                              )}
                                              <button 
                                                  onClick={() => onActiveLabelingPartChange?.(activeLabelingPart === item.stepId ? null : item.stepId)}
                                                  className={`text-[10px] font-black uppercase px-3 py-1 rounded-lg border shadow-sm whitespace-nowrap transition-all ${activeLabelingPart === item.stepId ? (isOrange ? 'bg-orange-500 text-white border-orange-600' : 'bg-indigo-600 text-white border-indigo-700') : (isOrange ? 'bg-white text-orange-500 border-orange-100 hover:text-orange-700' : 'bg-white text-indigo-500 border-indigo-100 hover:text-indigo-700')}`}
                                              >
                                                  {isLabeled ? `Labeled (${sentenceLabels[item.stepId].length})` : 'Label'}
                                              </button>
                                              {isLabeled && (
                                                  <button 
                                                      onClick={() => onLabelSentence?.(item.stepId, -1, false)}
                                                      className="text-red-500 text-[10px] font-black uppercase tracking-wider hover:text-red-700 transition-colors"
                                                  >
                                                      Remove label
                                                  </button>
                                              )}
                                          </div>
                                      </>
                                  )}
                              </div>
                            </div>
                          );
                      })}
                  </div>
              </div>
              {allChecked && !activeLabelingPart && (
                  <button onClick={goToRevisionMenu} className={`w-full bg-indigo-600 text-white rounded-xl font-black shadow-xl hover:bg-indigo-700 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Choose what to revise</button>
              )}
          </div>
      );
  };

  const jumpToStepById = (stepId: string) => {
      if (!revisionSteps || !onRevisionStepSelect) return;
      const idx = revisionSteps.findIndex(s => s.id === stepId || s.id.startsWith(stepId));
      if (idx !== -1) onRevisionStepSelect(idx);
  };

  const renderRevisionMenu = () => {
        const isIntro = paragraphTitle.toLowerCase().includes('introduction');
        const isConclusion = paragraphTitle.toLowerCase().includes('conclusion');
        const isBody12 = paragraphTitle.includes('Body Paragraph 1') || paragraphTitle.includes('Body Paragraph 2');
        const isBP3 = paragraphTitle.includes('Body Paragraph 3') || paragraphTitle.includes('Third Reason') || paragraphTitle.includes('Counterargument');

        const getMnemonicForStep = (stepId: string) => {
            if (isIntro) {
                if (stepId === 'hook') return 'A';
                if (stepId === 'bridge') return 'B';
                if (stepId === 'thesis') return 'C';
            } else if (isConclusion) {
                if (stepId === 'thesis') return 'X';
                if (stepId === 'reasons') return 'Y';
                if (stepId === 'zinger') return 'Z';
            } else if (isBody12 || isBP3) {
                if (stepId === 'topic') return 'T';
                if (stepId === 'evidence') return 'I';
                if (stepId === 'analysis') return 'D';
                if (stepId === 'conclusion') return 'E';
            }
            return '';
        };

        interface RevisionGroup { label: string; id: string; subParts: { label: string; index: number }[]; }
        let groups: RevisionGroup[] = [];
        const isLabeled = (index: number) => {
            const step = revisionSteps?.[index];
            if (!step) return false;
            return !!sentenceLabels?.[step.id]?.length;
        };

        if (isIntro) {
            const hookIdx = (revisionSteps || []).findIndex(s => s.id === 'hook');
            const bgIdx = (revisionSteps || []).findIndex(s => s.id === 'bridge_background');
            const debateIdx = (revisionSteps || []).findIndex(s => s.id === 'bridge_debate');
            const counterIdx = (revisionSteps || []).findIndex(s => s.id === 'bridge_counter');
            const thesisIdx = (revisionSteps || []).findIndex(s => s.id === 'thesis');
            
            groups = [
                { label: "Hook", id: "hook", subParts: [{ label: "Hook sentence", index: hookIdx }] },
                { label: "Bridge", id: "bridge", subParts: [
                    { label: "Background info", index: bgIdx }, { label: "Sum up the debate", index: debateIdx }, { label: "Introduce counterargument", index: counterIdx }
                ].filter(sp => sp.index !== -1)},
                { label: "Thesis Statement", id: "thesis", subParts: [{ label: "Main thesis", index: thesisIdx }] }
            ].filter(g => g.subParts.length > 0);
        } else if (isConclusion) {
            const claimIdx = (revisionSteps || []).findIndex(s => s.id === 'restate_claim');
            // Dynamic steps use restate_points_body1/2/3 instead of restate_points
            const pointsIndices = (revisionSteps || [])
                .map((s, i) => s.id.startsWith('restate_points') ? i : -1)
                .filter(i => i !== -1);
            const bangIdx = (revisionSteps || []).findIndex(s => s.id === 'end_with_bang');

            groups = [
                { label: "Restated Thesis", id: "thesis", subParts: [{ label: "Restate claim", index: claimIdx }] },
                { label: "Restate Reasons", id: "reasons", subParts: pointsIndices.map((idx, n) => ({
                    label: (revisionSteps?.[idx]?.title || `Summarize points ${n + 1}`),
                    index: idx
                })) },
                { label: "End with a Bang", id: "zinger", subParts: [{ label: "Final thought", index: bangIdx }] }
            ].filter(g => g.subParts.length > 0 && g.subParts.every(sp => sp.index !== -1));
        } else {
            const evIndices = (revisionSteps || []).map((s, i) => s.id.includes('evidence') ? i : -1).filter(i => i !== -1);
            const anaIndices = (revisionSteps || []).map((s, i) => (s.stepType === 'analysis' || s.stepType === 'rebuttal') ? i : -1).filter(i => i !== -1);
            const conclIndices = (revisionSteps || []).map((s, i) => s.stepType === 'conclusion' ? i : -1).filter(i => i !== -1);
            
            groups = [
                { label: "Topic Sentence", id: "topic", subParts: [{ label: "Topic intro", index: 0 }] },
                { label: "Introduce Evidence", id: "evidence", subParts: evIndices.map((idx) => ({ label: revisionSteps![idx].title, index: idx })) },
                { label: "Analyze / Rebut", id: "analysis", subParts: anaIndices.map((idx) => ({ label: revisionSteps![idx].title, index: idx })) },
                { label: "Concluding Sentence", id: "conclusion", subParts: conclIndices.map((idx) => ({ label: revisionSteps![idx].title, index: idx })) }
            ];
        }

            groups = groups.map(g => ({
                ...g,
                subParts: g.subParts.filter(sp => {
                    const step = revisionSteps?.[sp.index];
                    if (!step) return false;
                    
                    // Always show evidence3 if it exists in revisionSteps
                    if (step.id === 'evidence3') return true;
                    
                    // Show analyze3 only if evidence3 is labeled
                    if (step.id === 'analyze3') {
                        const ev3Idx = (revisionSteps || []).findIndex(s => s.id === 'evidence3');
                        return ev3Idx !== -1 && isLabeled(ev3Idx);
                    }

                    // Show rebuttals only if their corresponding evidence is labeled
                    if (step.id === 'rebuttal_mixed') {
                        const evIdx = (revisionSteps || []).findIndex(s => s.id === 'evidence_counter_mixed');
                        return evIdx !== -1 && isLabeled(evIdx);
                    }
                    if (step.id === 'rebuttal_1') {
                        const evIdx = (revisionSteps || []).findIndex(s => s.id === 'evidence_counter_1');
                        return evIdx !== -1 && isLabeled(evIdx);
                    }
                    if (step.id === 'rebuttal_2') {
                        const evIdx = (revisionSteps || []).findIndex(s => s.id === 'evidence_counter_2');
                        return evIdx !== -1 && isLabeled(evIdx);
                    }
                    
                    return isLabeled(sp.index);
                })
            })).filter(g => g.subParts.length > 0);

            const onImNotSure = () => {
                setShowImNotSurePrompt(true);
            };

            return (
                <div className="grid grid-cols-1 gap-3">
                    {groups.map((group) => {
                        const isExpanded = expandedGroup === group.id;
                        const hasMultiple = group.subParts.length > 1;
                        
                        const pTitleLower = paragraphTitle.toLowerCase();
                        const isCounterMode = pTitleLower.includes('counterargument') || (isBP3 && bp3RevisionType === 'counter');
                        const isOrangeGroup = isCounterMode && (group.id === 'topic' || group.id === 'evidence');
                        
                        if (!hasMultiple) {
                            const mnemonic = getMnemonicForStep(group.id);
                            return (
                                <button key={group.id} onClick={() => onRevisionStepSelect?.(group.subParts[0].index)} className={`w-full text-left font-black ${isOrangeGroup ? 'text-orange-700 border-orange-100 hover:bg-orange-50' : 'text-indigo-700 border-indigo-100 hover:bg-indigo-50'} bg-white border-2 rounded-xl shadow-sm transition-all flex justify-between items-center group ${getButtonPaddingClass(fontSize)}`}>
                                    <div className="flex items-center gap-3">
                                        {mnemonic && <span className={`w-6 h-6 rounded-full ${isOrangeGroup ? 'bg-orange-100 text-orange-600' : 'bg-indigo-100 text-indigo-600'} flex items-center justify-center text-[10px]`}>{mnemonic}</span>}
                                        <span className={getFontSizeClass(fontSize)}>{group.label}</span>
                                    </div>
                                    <ChevronDownIcon className={`w-6 h-6 -rotate-90 ${isOrangeGroup ? 'text-orange-300' : 'text-indigo-300'}`} />
                                </button>
                            );
                        }
                        const mnemonic = getMnemonicForStep(group.id);
                        return (
                            <div key={group.id} className={`border-2 ${isOrangeGroup ? 'border-orange-100' : 'border-indigo-100'} rounded-xl overflow-hidden bg-white shadow-sm`}>
                                <button onClick={() => setExpandedGroup(isExpanded ? null : group.id)} className={`w-full text-left font-black ${isOrangeGroup ? 'text-orange-700' : 'text-indigo-700'} transition-all flex justify-between items-center group ${getButtonPaddingClass(fontSize)} ${isExpanded ? (isOrangeGroup ? 'bg-orange-50 border-b border-orange-100' : 'bg-indigo-50 border-b border-indigo-100') : (isOrangeGroup ? 'hover:bg-orange-50/50' : 'hover:bg-indigo-50/50')}`}>
                                    <div className="flex items-center gap-3">
                                        {mnemonic && <span className={`w-6 h-6 rounded-full ${isOrangeGroup ? 'bg-orange-100 text-orange-600' : 'bg-indigo-100 text-indigo-600'} flex items-center justify-center text-[10px]`}>{mnemonic}</span>}
                                        <span className={getFontSizeClass(fontSize)}>{group.label}</span>
                                    </div>
                                    <ChevronDownIcon className={`w-6 h-6 transition-transform ${isOrangeGroup ? 'text-orange-300' : 'text-indigo-300'} ${isExpanded ? '' : '-rotate-90'}`} />
                                </button>
                                {isExpanded && (
                                    <div className="bg-white p-2 flex flex-col gap-1 animate-fadeIn">
                                        {group.subParts.map((sub, sIdx) => {
                                            const step = revisionSteps?.[sub.index];
                                            const isSubOrange = step?.id.includes('counter');
                                            return (
                                                <button key={sIdx} onClick={() => onRevisionStepSelect?.(sub.index)} className={`w-full text-left p-3 rounded-lg font-bold ${isOrangeGroup || isSubOrange ? 'text-orange-700 hover:bg-orange-50 hover:text-orange-800' : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-800'} transition-colors flex items-center justify-between`}>
                                                    <span className={getFontSizeClass(fontSize)}>{sub.label}</span>
                                                    <ChevronDownIcon className="w-4 h-4 -rotate-90 opacity-40" />
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    <div className="mt-8 flex flex-col gap-3">
                        {showImNotSurePrompt ? (
                            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 space-y-3 text-left">
                                <p className={`text-amber-900 font-bold ${getFontSizeClass(fontSize)}`}>I can help you figure out which part is which! Would you like to label the parts together or start from the beginning?</p>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    <button onClick={() => { setShowImNotSurePrompt(false); setIsStructurePhase(true); }} className="flex-1 bg-indigo-600 text-white py-2.5 px-4 rounded-lg font-bold hover:bg-indigo-700">Help me label parts</button>
                                    <button onClick={() => { setShowImNotSurePrompt(false); onRevisionStepSelect?.(0); }} className="flex-1 bg-white border border-slate-300 text-slate-700 py-2.5 px-4 rounded-lg font-bold hover:bg-slate-50">Start at first part</button>
                                </div>
                                <button onClick={() => setShowImNotSurePrompt(false)} className="text-xs font-bold text-slate-500 hover:text-slate-700">Cancel</button>
                            </div>
                        ) : (
                            <button onClick={onImNotSure} className={`w-full bg-white border-2 border-slate-200 text-slate-500 rounded-xl font-bold hover:bg-slate-50 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I'm not sure / Help me find the parts</button>
                        )}
                        <button onClick={onStartFinalChecks} className={`w-full bg-indigo-600 text-white rounded-xl font-black shadow-lg hover:bg-indigo-700 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Finish Revision</button>
                        <button onClick={() => setIsStructurePhase(true)} className="text-indigo-500 font-bold hover:underline self-center text-sm">← Back to structure check</button>
                    </div>
                </div>
            );
  };

  const renderRevisionQuestions = () => {
    const questions = randomizedQuestions;
    const total = questions.length;
    const finished = revisionQuestionIndex >= total;
    const goToQuestion = (idx: number) => {
        stopSpeech();
        setRevisionQuestionIndex(idx);
        setRevisionNeedsFix(false);
        setRevisionFixStemIndex(0);
        setSuggestionMode('hide');
    };

    if (finished) {
        return (
            <div className="space-y-4 animate-fadeIn">
                <div className="bg-green-50 p-6 rounded-2xl border-2 border-green-200 text-center space-y-2">
                    <p className={`text-green-900 font-black ${getFontSizeClass(fontSize)}`}>You checked every question for this part.</p>
                    <p className={`text-green-800 font-bold ${getLabelSizeClass(fontSize)}`}>Click "{isLastStep ? 'Finish revising' : 'Revise next part'}" to keep going, or "Go to Menu" to pick a different part.</p>
                </div>
                <button onClick={() => goToQuestion(0)} className="text-indigo-600 text-sm font-bold">← Go through the questions again</button>
            </div>
        );
    }

    const question = questions[revisionQuestionIndex];
    const withWriteStarters = (s: Step): Step => {
        const w = getWriteStepFor(currentParagraphType, s.id, { bodyParaRevisionType, bp3RevisionType });
        return w && w.suggestions && w.suggestions.length > 0 ? { ...s, suggestions: w.suggestions } : s;
    };
    const fix = revisionNeedsFix && helpStep ? getRevisionFix(question, helpStep, (revisionSteps || []).map(withWriteStarters)) : null;
    const fixStems = fix?.stems || [];
    const currentFixStem = fixStems.length > 0 ? fixStems[revisionFixStemIndex % fixStems.length] : null;

    return (
        <div className="space-y-5 animate-fadeIn">
            <div className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-amber-900 font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2"><span className="w-2 h-2 bg-amber-500 rounded-full" />Question {revisionQuestionIndex + 1} of {total}</h4>
                    <button onClick={() => handleAudioToggle(question)} className={`p-1.5 rounded-full flex-shrink-0 ${playingText === question ? 'bg-amber-200 text-amber-800' : 'text-amber-500 hover:text-amber-700'}`} aria-label="Read the question aloud"><SpeakerWaveIcon className="w-5 h-5" /></button>
                </div>
                {/* TextAsImage makes glossary words (claim, thesis, evidence...) clickable for a definition */}
                <TextAsImage text={question} hideAudioIcon={true} hideReference={true} defineCoreTerms={true} textClassName={`text-amber-900 font-bold leading-snug ${getFontSizeClass(fontSize)}`} />
            </div>

            {!revisionNeedsFix ? (
                <div className="grid grid-cols-2 gap-3">
                    <button onClick={() => goToQuestion(revisionQuestionIndex + 1)} className={`bg-indigo-600 text-white rounded-xl font-black shadow-md hover:bg-indigo-700 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Yes</button>
                    <button onClick={() => { stopSpeech(); setRevisionNeedsFix(true); setRevisionFixStemIndex(0); }} className={`bg-white border-2 border-indigo-200 text-indigo-700 rounded-xl font-black shadow-sm hover:bg-indigo-50 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>No / Not sure</button>
                </div>
            ) : fix && (
                <div className="space-y-4 animate-fadeIn">
                    <div className="bg-indigo-50 p-5 rounded-2xl border-2 border-indigo-100">
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="text-indigo-900 font-black text-xs uppercase tracking-[0.2em]">How to fix it</h4>
                            <button onClick={() => handleAudioToggle(fix.tip)} className={`p-1.5 rounded-full flex-shrink-0 ${playingText === fix.tip ? 'bg-indigo-200 text-indigo-800' : 'text-indigo-400 hover:text-indigo-600'}`} aria-label="Read the tip aloud"><SpeakerWaveIcon className="w-5 h-5" /></button>
                        </div>
                        <p className={`text-indigo-900 font-bold leading-snug ${getFontSizeClass(fontSize)}`}>{fix.tip}</p>
                    </div>

                    {fix.example && (
                        <div className="bg-white p-5 rounded-2xl border-2 border-slate-200 space-y-3">
                            <h4 className="text-slate-700 font-black text-xs uppercase tracking-[0.2em]">Example</h4>
                            {fix.example.before && (
                                <div>
                                    <p className="text-xs font-black uppercase tracking-wider text-rose-600 mb-1">Before</p>
                                    <p className={`text-slate-600 leading-snug ${getLabelSizeClass(fontSize)}`}>{fix.example.before}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-xs font-black uppercase tracking-wider text-green-700 mb-1">{fix.example.before ? 'After' : 'A sentence you could add'}</p>
                                <p className={`text-slate-900 font-bold leading-snug ${getLabelSizeClass(fontSize)}`}>{fix.example.after}</p>
                            </div>
                        </div>
                    )}

                    {currentFixStem && (
                        <div className="space-y-3">
                            <p className={`font-black text-slate-700 ${getLabelSizeClass(fontSize)}`}>{fix.stemsLabel || 'Sentence starters'} ({(revisionFixStemIndex % fixStems.length) + 1} of {fixStems.length})</p>
                            {currentFixStem.purpose && (
                                <p className={`font-black text-indigo-900 ${getLabelSizeClass(fontSize)}`}>{currentFixStem.purpose}</p>
                            )}
                            <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm">
                                <TextAsImage key={currentFixStem.stem} text={currentFixStem.stem} example={currentFixStem.example} fontSize={fontSize} />
                            </div>
                            {fixStems.length > 1 && (
                                <button onClick={() => setRevisionFixStemIndex(prev => (prev + 1) % fixStems.length)} className={`w-full bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-200 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>New Idea</button>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => goToQuestion(revisionQuestionIndex + 1)} className={`bg-indigo-600 text-white rounded-xl font-black shadow-md hover:bg-indigo-700 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I fixed it</button>
                        <button onClick={() => goToQuestion(revisionQuestionIndex + 1)} className={`bg-white border-2 border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Skip this question</button>
                    </div>
                    <button onClick={() => setRevisionNeedsFix(false)} className="text-indigo-600 text-sm font-bold">← Back to the question</button>
                </div>
            )}

            {revisionQuestionIndex > 0 && !revisionNeedsFix && (
                <button onClick={() => goToQuestion(revisionQuestionIndex - 1)} className="text-indigo-600 text-sm font-bold">← Previous question</button>
            )}
        </div>
    );
  };

  const renderRebuttalInteraction = () => {
    const suggestions = step?.suggestions || [];
    if (rebuttalTypeIndex === null) {
      return (
        <div className="space-y-4 animate-fadeIn">
          <p className={`font-bold text-slate-800 ${getFontSizeClass(fontSize)}`}>How will you rebut this evidence?</p>
          <div className="grid grid-cols-1 gap-3">
            {suggestions.map((group, i) => (
              <div key={i} className="flex">
                {renderButtonContent(
                  group.purpose, 
                  () => { setRebuttalTypeIndex(i); setCurrentSuggestionIndex(0); }, 
                  "flex-1 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 shadow-sm"
                )}
              </div>
            ))}
          </div>
        </div>
      );
    } else {
        const group = suggestions[rebuttalTypeIndex];
        if (group?.isEvidenceTypePicker && !selectedRebuttalEvidenceType) {
            return (
                <div className="space-y-4 animate-fadeIn">
                    <p className={`font-black text-indigo-900 uppercase ${getFontSizeClass(fontSize)}`}>Pick the evidence type to critique:</p>
                    <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-1">
                        {evidenceTypes.map((type, i) => (
                            <button key={i} onClick={() => { setSelectedRebuttalEvidenceType(type.name); setCurrentSuggestionIndex(0); }} className={`w-full text-left bg-white border-2 border-slate-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all shadow-sm ${getButtonPaddingClass(fontSize)}`}>
                                <span className={`font-black text-indigo-700 capitalize ${getFontSizeClass(fontSize)}`}>{type.name}</span>
                                <span className={`block font-bold text-slate-400 text-xs mt-1`}>look for: {type.hint}</span>
                            </button>
                        ))}
                    </div>
                    <button onClick={() => setRebuttalTypeIndex(null)} className="text-indigo-600 text-sm font-bold pt-2">← Back to Options</button>
                </div>
            );
        }
    }
    return null;
  };

  const renderStemsOrStrategies = () => {
    if (step?.id && step.id.includes('mixed_evidence_choice')) {
      return (
          <div className="grid grid-cols-1 gap-3 animate-fadeIn">
              {renderButtonContent("Evidence for my side", () => onMixedEvidenceChoice?.('standard'), "bg-white border-2 border-indigo-200 rounded-xl hover:bg-indigo-50 font-bold text-indigo-700 shadow-sm")}
              {renderButtonContent("Evidence for the counterargument", () => onMixedEvidenceChoice?.('counter'), "bg-white border-2 border-indigo-200 rounded-xl hover:bg-indigo-50 font-bold text-indigo-700 shadow-sm")}
          </div>
      );
    }

    if (step?.stepType === 'analysis') return renderAnalysisInteraction();

    // Easy Mode: one starter for each part, shown straight away. No "Give me ideas",
    // no "New Idea", no choosing a type.
    if (isEasyMode && !isRevisionMode && isWritingStep && step?.suggestions && step.suggestions.length > 0) {
        const groups = step.suggestions.filter(g => g.stems && g.stems.length > 0);
        return (
            <div className="space-y-5 animate-fadeIn">
                {groups.map((group, gi) => {
                    const item: any = (group.stems || [])[0];
                    return (
                        <div key={gi}>
                            {groups.length > 1 && (
                                <p className={`font-black text-indigo-900 mb-2 ${getLabelSizeClass(fontSize)}`}>{group.purpose}</p>
                            )}
                            <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm relative">
                                {gi === 0 && <button onClick={() => setShowHelpPopup(true)} className="absolute -top-4 -left-4 text-indigo-600 bg-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-indigo-100 shadow-md font-black text-xl z-10">?</button>}
                                <TextAsImage text={typeof item === 'string' ? item : item.stem} example={typeof item === 'object' ? item.example : undefined} fontSize={fontSize} />
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }

    if (suggestionMode === 'show' && step?.id === 'hook' && hookTypeIndex === null && step.suggestions) {
      return (
        <div className="space-y-4 animate-fadeIn">
          <p className={`font-bold text-slate-800 ${getFontSizeClass(fontSize)} text-center`}>Choose a type of hook:</p>
          <div className="grid grid-cols-1 gap-3">
            {step.suggestions.map((group, i) => (
              <div key={i} className="flex">
                {renderButtonContent(
                  group.purpose,
                  () => { setHookTypeIndex(i); setCurrentSuggestionIndex(0); },
                  "flex-1 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 shadow-sm"
                )}
              </div>
            ))}
          </div>
          <button onClick={() => setSuggestionMode('ask')} className="text-indigo-600 text-sm font-bold pt-1">← Write it myself</button>
        </div>
      );
    }

    // End with a Bang type picker — mirrors the hook type picker
    if (suggestionMode === 'show' && step?.id === 'end_with_bang' && bangTypeIndex === null && step.suggestions) {
      return (
        <div className="space-y-4 animate-fadeIn">
          <p className={`font-bold text-slate-800 ${getFontSizeClass(fontSize)} text-center`}>Choose a type of ending:</p>
          <div className="grid grid-cols-1 gap-3">
            {step.suggestions.map((group, i) => (
              <div key={i} className="flex">
                {renderButtonContent(
                  group.purpose,
                  () => { setBangTypeIndex(i); setCurrentSuggestionIndex(0); },
                  "flex-1 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 shadow-sm"
                )}
              </div>
            ))}
          </div>
          <button onClick={() => setSuggestionMode('ask')} className="text-indigo-600 text-sm font-bold pt-1">← Write it myself</button>
        </div>
      );
    }

    // Rebuttal interaction
    if (suggestionMode === 'show' && step?.stepType === 'rebuttal') {
        const suggestions = step?.suggestions || [];
        const currentGroup = rebuttalTypeIndex === null ? null : suggestions[rebuttalTypeIndex];
        
        // Show types menu if there's more than one group OR we are in a group that needs evidence type picking
        if (suggestions.length > 1 || (currentGroup?.isEvidenceTypePicker && !selectedRebuttalEvidenceType)) {
            if (rebuttalTypeIndex === null || (currentGroup?.isEvidenceTypePicker && !selectedRebuttalEvidenceType)) {
                return renderRebuttalInteraction();
            }
        }
    }
    
    // Check for nested questions specifically for Thesis step in Revision Mode
    if (step?.id === 'thesis' && thesisChoice === null) {
        return (
            <div className="space-y-4 animate-fadeIn">
                <p className={`font-bold text-slate-800 ${getFontSizeClass(fontSize)}`}>Does your thesis agree or disagree with the previous sentence?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button onClick={() => setThesisChoice('agree')} className="bg-indigo-600 text-white p-5 rounded-xl font-black text-lg shadow-md hover:bg-indigo-700 transition-all">It Agrees</button>
                    <button onClick={() => setThesisChoice('disagree')} className="bg-white border-2 border-indigo-600 text-indigo-600 p-5 rounded-xl font-black text-lg hover:bg-indigo-50 transition-all">It Disagrees</button>
                </div>
            </div>
        );
    }


    if (step?.stepType === 'conclusion') {
      const transitionGroup = step.suggestions?.find(s => s.purpose.toLowerCase().includes('transition'));
      const restateGroup = step.suggestions?.find(s => !s.purpose.toLowerCase().includes('transition'));
      
      const hasTransitions = !!transitionGroup;
      const hasRestate = !!restateGroup;
      
      const items = (conclusionStage === 'transition' && hasTransitions)
        ? (transitionGroup?.stems || []) 
        : (restateGroup?.stems || transitionGroup?.stems || []);
      
      return (
        <div className="space-y-4 animate-fadeIn">
            {suggestionMode === 'ask' ? (
                <div className="flex flex-col gap-3">
                    {(askChoiceShownRef.current = true) && null}
                    <button onClick={() => setSuggestionMode('show')} className={`w-full bg-indigo-600 text-white rounded-lg font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Give me ideas</button>
                    <button onClick={() => setSuggestionMode('hide')} className={`w-full bg-white border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I'll write it myself</button>
                </div>
            ) : suggestionMode === 'show' ? (
                <div className="space-y-4">
                    <p className={`text-center font-bold text-slate-700 ${getFontSizeClass(fontSize)}`}>
                        {hasTransitions && conclusionStage === 'transition'
                            ? "Step 1: Pick a transition"
                            : step?.id === 'restate_points_body1'
                                ? "Step 2: Next, briefly summarize your first body paragraph."
                                : step?.id === 'restate_points_body2'
                                ? "Step 2: Next, briefly summarize your second body paragraph."
                                : step?.id === 'restate_points_body3'
                                ? "Step 2: Next, briefly summarize your third body paragraph."
                                : step?.id === 'conclusion_sentence_counter'
                                    ? "Step 2: Strongly restate YOUR claim — make it clear which side you are on."
                                    : hasTransitions
                                        ? (step?.id === 'restate_claim' ? "Step 2: Restate the claim from your thesis statement" : "Step 2: Restate your topic sentence")
                                        : "Ideas for restating"
                        }
                    </p>
                    {step?.id === 'restate_points_body3' && conclusionStage === 'restate' && (
                        <p className="text-center italic text-slate-500 mb-2 -mt-2">
                            Restate your rebuttal alongside the counterargument, if this was a counterargument paragraph.
                        </p>
                    )}
                    <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm relative">
                        <button onClick={() => setShowHelpPopup(true)} className="absolute -top-4 -left-4 text-indigo-600 bg-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-indigo-100 shadow-md font-black text-xl z-10">?</button>
          <TextAsImage text={items[currentSuggestionIndex]?.stem || ""} example={conclusionStage === 'transition' && hasTransitions ? undefined : items[currentSuggestionIndex]?.example} fontSize={fontSize} />
        </div>
        <div className="flex gap-2">
            {items.length > 1 && <button onClick={() => setCurrentSuggestionIndex(prev => (prev + 1) % items.length)} className={`flex-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-200 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>New Idea</button>}
            {hasTransitions && conclusionStage === 'transition' ? (
                <div className="flex flex-col gap-2 flex-grow">
                    {showTransitionCommaWarning && (
                        <p className="text-center text-orange-600 font-bold animate-fadeIn text-sm">
                            Did you mean to add a comma?
                        </p>
                    )}
                    <button
                    onClick={() => {
                        if (writingMode === 'type' && !didTextChangeInThisStep && !showSkipWarning) {
                            setShowSkipWarning(true);
                            return;
                        }
                        if (writingMode === 'type' && !showTransitionCommaWarning) {
                            const paragraphs = draftText.split(/\n\s*\n/);
                            const focusPara = paragraphs.find(p => p.includes('➜')) || "";
                            // Explicitly check for comma or comma+space at the end of the transition sentence
                            const cleanFocus = focusPara.replace(/➜\s?/g, '').trimEnd();
                            if (cleanFocus.length > 0 && !cleanFocus.endsWith(',')) {
                                setShowTransitionCommaWarning(true);
                                return;
                            }
                        }
                        setConclusionStage('restate'); 
                        setCurrentSuggestionIndex(0); 
                        setSuggestionMode('show'); 
                        setShowTransitionCommaWarning(false);
                    }} 
                    className={`w-full bg-indigo-600 text-white rounded-lg font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                    >
                    Got it, next step
                    </button>
                </div>
            ) : hasTransitions ? (
                 <button onClick={() => { setConclusionStage('transition'); setCurrentSuggestionIndex(0); setSuggestionMode('show'); }} className={`flex-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-600 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Choose a transition</button>
            ) : null}
        </div>
                </div>
            ) : (
                conclusionStage === 'transition' && hasTransitions ? (
                    <div className="space-y-3">
                        <p className="text-center italic text-slate-500 py-1">Write your transition word or phrase, then click below to see how to finish the sentence.</p>
                        <button
                            onClick={() => { setConclusionStage('restate'); setSuggestionMode('show'); setCurrentSuggestionIndex(0); }}
                            className={`w-full bg-indigo-600 text-white rounded-lg font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                        >
                            I wrote my transition — show me what's next
                        </button>
                    </div>
                ) : (
                    <div className="text-center italic text-slate-500 py-4">You are writing this section yourself. Click "Next" when finished.</div>
                )
            )}
        </div>
      );
    }

    if (step?.id === 'check_more_evidence_standard' || step?.id === 'check_more_evidence_counter') {
        const type = step.id === 'check_more_evidence_standard' ? 'standard' : 'counter';
        return (
            <div className="flex gap-4 animate-fadeIn">
                {renderButtonContent("Yes", () => onAddMoreEvidence?.(type), "flex-1 bg-white border-2 border-indigo-200 rounded-xl hover:bg-indigo-50 font-bold text-indigo-700 shadow-sm")}
                {renderButtonContent("No", onNextStep, "flex-1 bg-white border-2 border-slate-200 rounded-xl hover:bg-slate-50 font-bold text-slate-700 shadow-sm")}
            </div>
        );
    }

    if (step?.id === 'check_mixed_evidence_final') {
        return (
            <div className="space-y-3 animate-fadeIn">
                {renderButtonContent("Yes, add evidence for my side", () => onAddMoreEvidence?.('standard'), "w-full bg-white border-2 border-indigo-200 rounded-xl hover:bg-indigo-50 font-bold text-indigo-700 shadow-sm")}
                {renderButtonContent("Yes, add evidence for counterargument", () => onAddMoreEvidence?.('counter'), "w-full bg-white border-2 border-indigo-200 rounded-xl hover:bg-indigo-50 font-bold text-indigo-700 shadow-sm")}
                {renderButtonContent("No, finish paragraph", onNextStep, "w-full bg-white border-2 border-slate-200 rounded-xl hover:bg-slate-50 font-bold text-slate-700 shadow-sm")}
            </div>
        );
    }

    if (step?.id === 'check_mixed_force_counter') {
        return (
            <div className="flex gap-4 animate-fadeIn">
                {renderButtonContent("Yes", () => onForceCounterDecision?.(true), "flex-1 bg-white border-2 border-indigo-200 rounded-xl hover:bg-indigo-50 font-bold text-indigo-700 shadow-sm")}
                {renderButtonContent("No", () => onForceCounterDecision?.(false), "flex-1 bg-white border-2 border-slate-200 rounded-xl hover:bg-slate-50 font-bold text-slate-700 shadow-sm")}
            </div>
        );
    }

    if (suggestionMode === 'ask' && step?.suggestions && step.suggestions.length > 0) {
        askChoiceShownRef.current = true;
        return (
            <div className="flex flex-col gap-3">
                <button onClick={() => setSuggestionMode('show')} className={`w-full bg-indigo-600 text-white rounded-lg font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Give me ideas</button>
                <button onClick={() => setSuggestionMode('hide')} className={`w-full bg-white border border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-50 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I'll write it myself</button>
            </div>
        );
    }
    if (suggestionMode === 'show' && flatSuggestions[currentSuggestionIndex]) {
        const hasMultiple = flatSuggestions.length > 1;
        const currentItem = flatSuggestions[currentSuggestionIndex];
        const isRebuttal = step?.stepType === 'rebuttal' || step?.id === 'bridge_counter';
        const isHook = step?.id === 'hook';
        const isBang = step?.id === 'end_with_bang';
        
        return (
            <div className="space-y-4 animate-fadeIn">
                <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm relative">
                    <button onClick={() => setShowHelpPopup(true)} className="absolute -top-4 -left-4 text-indigo-600 bg-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-indigo-100 shadow-md font-black text-xl z-10">?</button>
                    <TextAsImage text={typeof currentItem === 'string' ? currentItem : currentItem.stem} example={typeof currentItem === 'object' ? currentItem.example : undefined} fontSize={fontSize} />
                </div>
                <div className="flex gap-2">
                    {hasMultiple && <button onClick={() => setCurrentSuggestionIndex(prev => (prev + 1) % flatSuggestions.length)} className={`flex-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-200 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>New Idea</button>}
                    <button onClick={() => {
                        if (isRebuttal && selectedRebuttalEvidenceType) {
                            setSelectedRebuttalEvidenceType(null);
                            setCurrentSuggestionIndex(0);
                        } else if (isRebuttal && rebuttalTypeIndex !== null && (step?.suggestions?.length || 0) > 1) {
                            setRebuttalTypeIndex(null);
                        } else if (isHook && hookTypeIndex !== null && (step?.suggestions?.length || 0) > 1) {
                            setHookTypeIndex(null);
                            setCurrentSuggestionIndex(0);
                        } else if (isBang && bangTypeIndex !== null && (step?.suggestions?.length || 0) > 1) {
                            setBangTypeIndex(null);
                            setCurrentSuggestionIndex(0);
                        } else if (hasMultiple && currentSuggestionIndex > 0) {
                            setCurrentSuggestionIndex(prev => prev - 1);
                        } else {
                            setSuggestionMode('ask');
                        }
                    }} className={`flex-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-600 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>
                        {isRebuttal && selectedRebuttalEvidenceType ? "Back to types" : (isRebuttal && rebuttalTypeIndex !== null && (step?.suggestions?.length || 0) > 1 ? "Back to types" : isHook && hookTypeIndex !== null && (step?.suggestions?.length || 0) > 1 ? "Back to hook types" : isBang && bangTypeIndex !== null && (step?.suggestions?.length || 0) > 1 ? "Back to ending types" : "Back")}
                    </button>
                </div>
            </div>
        );
    }
    return null;
  };

  const renderAnalysisInteraction = () => {
    let strategies = step?.analysisStrategies;
    if (!strategies && showArgAnalysisIdeas && revisionSteps) {
        const anaStep = revisionSteps.find(s => s.stepType === 'analysis' || s.id.includes('analyze'));
        strategies = anaStep?.analysisStrategies;
    }
    if (analysisMode === 'select') {
        // The draft box stays locked until one of these buttons is clicked.
        if (!analysisUnlocked) askChoiceShownRef.current = true;
        return (
            <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3">
                    {(strategies || []).map(strat => (
                        <div key={strat.purpose} className="flex">{renderButtonContent(`Give me ideas to ${strat.purpose.split('(')[0].trim()}`, () => { setAnalysisUnlocked(true); setSelectedAnalysisStrategy(strat.purpose); setAnalysisMode('sub_strategy_ask'); }, `flex-1 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 shadow-sm`)}</div>
                    ))}
                    <div className="flex">{renderButtonContent("I'll write it myself", () => { setAnalysisUnlocked(true); setSuggestionMode('ask'); }, `flex-1 border-2 rounded-xl font-bold shadow-sm ${analysisUnlocked ? 'bg-emerald-100 border-emerald-400 text-emerald-900' : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-400 text-emerald-800'}`)}</div>
                </div>
            </div>
        );
    }
    if (analysisMode === 'sub_strategy_ask') {
        const strategy = strategies?.find(s => s.purpose === selectedAnalysisStrategy);
        // Hide evidence-comparison sub-strategies when there is no prior evidence to compare to
        // (i.e., the very first piece of evidence in body paragraph 1)
        const isFirstEvidenceInBody1 = currentParagraphType === 'body1' && step?.id === 'analyze1';
        const COMPARISON_SUBS = new Set(['show how pieces of evidence are similar', 'show how pieces of evidence are different']);
        const visibleSubStrategies = (strategy?.subStrategies ?? []).filter(
            sub => !isFirstEvidenceInBody1 || !COMPARISON_SUBS.has(sub.name)
        );
        return (
            <div className="space-y-4">
                <p className={`font-bold text-slate-800 ${getFontSizeClass(fontSize)}`}>Choose how to analyze:</p>
                <div className="grid grid-cols-1 gap-2">
                    {visibleSubStrategies.map((sub, i) => (
                        <div key={i} className="flex">{renderButtonContent(sub.name, () => { setCurrentSubStrategyIndex(strategy?.subStrategies.indexOf(sub) ?? i); setCurrentSuggestionIndex(0); if (sub.isEvidenceTypePicker) setAnalysisMode('evidence_type_pick'); else setAnalysisMode('sub_strategy_show'); }, `flex-1 bg-white border border-slate-300 rounded-lg font-medium text-slate-700 shadow-sm`)}</div>
                    ))}
                </div>
                <button onClick={() => setAnalysisMode('select')} className="text-indigo-600 text-sm font-bold pt-2">← Back to Options</button>
            </div>
        );
    }
    if (analysisMode === 'sub_strategy_show') {
        const currentStemObj = shuffledAnalysisStems[currentSuggestionIndex];
        const hasMultiple = (shuffledAnalysisStems || []).length > 1;
        return (
            <div className="space-y-4 animate-fadeIn">
                <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm relative">
                    <button onClick={() => setShowHelpPopup(true)} className="absolute -top-4 -left-4 text-indigo-600 bg-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-indigo-100 shadow-md font-black text-xl z-10">?</button>
                    {currentStemObj && <TextAsImage text={currentStemObj.stem} example={currentStemObj.example} fontSize={fontSize} />}
                </div>
                <div className="flex gap-2">
                    {hasMultiple && <button onClick={() => setCurrentSuggestionIndex(prev => (prev + 1) % shuffledAnalysisStems.length)} className={`flex-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-200 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>New Idea</button>}
                    <button onClick={() => {
                        if (selectedEvidenceType) {
                            setSelectedEvidenceType(null);
                            setAnalysisMode('evidence_type_pick');
                        } else {
                            setAnalysisMode('sub_strategy_ask');
                        }
                    }} className={`flex-1 bg-white border border-slate-300 rounded-lg font-bold text-slate-600 shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>
                        {selectedEvidenceType ? "Back to Types" : "Different Strategy"}
                    </button>
                </div>
            </div>
        );
    }
    if (analysisMode === 'evidence_type_pick') {
        return (
            <div className="space-y-4 animate-fadeIn">
                <p className={`font-black text-indigo-900 uppercase ${getFontSizeClass(fontSize)}`}>Pick a type of evidence:</p>
                <div className="grid grid-cols-1 gap-3">
                    {evidenceTypes.map((type, i) => (
                        <button key={i} onClick={() => handleEvidenceTypeSelect(type.name)} className={`w-full text-left bg-white border-2 border-slate-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all shadow-sm ${getButtonPaddingClass(fontSize)}`}>
                            <span className={`font-black text-indigo-700 capitalize ${getFontSizeClass(fontSize)}`}>{type.name}</span>
                            <span className={`block font-bold text-slate-400 text-xs mt-1`}>look for: {type.hint}</span>
                        </button>
                    ))}
                </div>
                <button onClick={() => setAnalysisMode('sub_strategy_ask')} className="text-indigo-600 text-sm font-bold pt-2">← Back to Strategies</button>
            </div>
        );
    }
    return null;
  };

  const renderArgHelpFlow = () => {
    const allSteps = argHelpSteps;
    const hasQuotationErrors = hasArgQuotationErrors;
    const hasCitationErrors = hasArgCitationErrors;

    // Filter out quote steps if no quote errors exist, but only if we are past them or they are fixed
    const visibleSteps = allSteps.filter((s, idx) => {
        if (s.isQuote && !hasQuotationErrors) return false;
        if (s.isCitation && !hasCitationErrors) return false;
        return idx <= argHelpFlowStep;
    });

    if (visibleSteps.length === 0) return null;

    return (
        <div className="space-y-4 animate-fadeIn">
            <div className="space-y-3">
                {visibleSteps.map((step, idx) => {
                    const isLast = idx === visibleSteps.length - 1;
                    const isChecked = !isLast || argHelpFlowShowExplanation;
                    
                    return (
                        <div key={idx} className="space-y-3">
                            <div className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all duration-300 ${isChecked ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-slate-100 shadow-sm'}`}>
                                <input 
                                    type="checkbox" 
                                    checked={isChecked}
                                    disabled={isChecked || (isLast && step.hasButtons)}
                                    className={`mt-1 w-6 h-6 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 ${isChecked ? 'cursor-default' : 'cursor-pointer'}`}
                                    onChange={(e) => {
                                        if (e.target.checked && !isChecked) {
                                            setTimeout(() => {
                                                if (step.explanation) {
                                                    setArgHelpFlowShowExplanation(true);
                                                } else if (argHelpFlowStep < allSteps.length - 1) {
                                                    setArgHelpFlowStep(prev => prev + 1);
                                                } else {
                                                    setArgHelpFlowActive(false);
                                                    setArgHelpFlowStep(0);
                                                }
                                            }, 300);
                                        }
                                    }}
                                />
                                <p className={`font-bold ${isChecked ? 'text-indigo-900/60' : 'text-slate-800'} ${getFontSizeClass(fontSize)}`}>{step.text}</p>
                            </div>
                            
                            {step.subBullets && !isChecked && (
                                <ul className="ml-12 space-y-2 list-disc text-slate-600 font-medium text-sm animate-fadeIn">
                                    {step.subBullets.map((bullet, bIdx) => (
                                        <li key={bIdx}>{bullet}</li>
                                    ))}
                                </ul>
                            )}
                            
                            {isLast && !argHelpFlowShowExplanation && step.hasButtons && (
                                <div className="flex gap-3 ml-9 animate-fadeIn">
                                    <button 
                                        onClick={() => {
                                            setArgHelpFlowShowExplanation(true);
                                        }}
                                        className="bg-indigo-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-indigo-700 shadow-md transition-all active:scale-95"
                                    >
                                        Yes
                                    </button>
                                    <button 
                                        onClick={() => {
                                            // Check off the box and go to final step
                                            if (argHelpFlowStep < allSteps.length - 1) {
                                                setArgHelpFlowStep(allSteps.length - 1);
                                            } else {
                                                setArgHelpFlowActive(false);
                                                setArgHelpFlowStep(0);
                                            }
                                        }}
                                        className="bg-white border-2 border-slate-200 text-slate-600 px-8 py-2 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95"
                                    >
                                        No
                                    </button>
                                </div>
                            )}
                            
                            {isLast && argHelpFlowShowExplanation && step.explanation && (
                                <div className="space-y-4 animate-fadeIn ml-9">
                                    <div className={`bg-indigo-50 p-4 rounded-xl border border-indigo-100 text-indigo-900 ${getFontSizeClass(fontSize)}`}>
                                        <p className="font-bold mb-2">Words that were spoken by a person or are copied from an outside text can be called quotes within a quote.</p>
                                        <p className="mb-4">Put all quotes within a quote in single quotation marks ('). For example:</p>
                                        <ul className="list-disc pl-5 space-y-2 italic">
                                            <li>"The so-called 'solution' did not fix the problem"</li>
                                            <li>"Jill said, 'Yes.' Joe responded, 'But why?'"</li>
                                            <li>"As the expert scientist reminds us, 'The Earth is round' (Source 3, line 5)"</li>
                                        </ul>
                                    </div>
                                    <div className="space-y-3">
                                        <div className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all duration-300 ${nestedQuoteStartChecked ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-slate-100 shadow-sm'}`}>
                                            <input 
                                                type="checkbox" 
                                                checked={nestedQuoteStartChecked}
                                                onChange={(e) => {
                                                    setNestedQuoteStartChecked(e.target.checked);
                                                    if (e.target.checked && nestedQuoteEndChecked) {
                                                        setTimeout(() => {
                                                            setArgHelpFlowShowExplanation(false);
                                                            setNestedQuoteStartChecked(false);
                                                            setNestedQuoteEndChecked(false);
                                                            if (argHelpFlowStep < allSteps.length - 1) {
                                                                setArgHelpFlowStep(prev => prev + 1);
                                                            } else {
                                                                setArgHelpFlowActive(false);
                                                                setArgHelpFlowStep(0);
                                                            }
                                                        }, 300);
                                                    }
                                                }}
                                                className="mt-1 w-6 h-6 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                            />
                                            <p className={`font-bold ${nestedQuoteStartChecked ? 'text-indigo-900/60' : 'text-slate-800'} ${getFontSizeClass(fontSize)}`}>I used a single quotation mark at the start of quotes-within-a-quote.</p>
                                        </div>
                                        <div className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all duration-300 ${nestedQuoteEndChecked ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-slate-100 shadow-sm'}`}>
                                            <input 
                                                type="checkbox" 
                                                checked={nestedQuoteEndChecked}
                                                onChange={(e) => {
                                                    setNestedQuoteEndChecked(e.target.checked);
                                                    if (e.target.checked && nestedQuoteStartChecked) {
                                                        setTimeout(() => {
                                                            setArgHelpFlowShowExplanation(false);
                                                            setNestedQuoteStartChecked(false);
                                                            setNestedQuoteEndChecked(false);
                                                            if (argHelpFlowStep < allSteps.length - 1) {
                                                                setArgHelpFlowStep(prev => prev + 1);
                                                            } else {
                                                                setArgHelpFlowActive(false);
                                                                setArgHelpFlowStep(0);
                                                            }
                                                        }, 300);
                                                    }
                                                }}
                                                className="mt-1 w-6 h-6 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                            />
                                            <p className={`font-bold ${nestedQuoteEndChecked ? 'text-indigo-900/60' : 'text-slate-800'} ${getFontSizeClass(fontSize)}`}>I used a single quotation mark at the end of quotes-within-a-quote.</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            {!argHelpFlowShowExplanation && (
                <button 
                    onClick={() => { setArgHelpFlowActive(false); setArgHelpFlowStep(0); }} 
                    className="text-indigo-600 text-sm font-bold hover:underline"
                >
                    ← Back to check
                </button>
            )}
        </div>
    );
  };

  const renderArgumentativeCheck = () => {
    if (writingMode === 'handwrite') {
      return (
        <div className="space-y-6">
            <ArgumentativeExample onShowHelp={() => setShowArgHelpPopup(true)} fontSizeClass={getFontSizeClass(fontSize)} />
            <button onClick={onNextStep} className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I'm finished checking</button>
        </div>
      );
    }
    
    if (argHelpFlowActive) return renderArgHelpFlow();

    const hasActiveMandatoryIssues =
        (argCheckStage === 'mandatory_broken' && argBrokenQuoteResults.length > 0) ||
        (argCheckStage === 'mandatory_nested' && argNestedQuoteIndices.length > 0) ||
        (argCheckStage === 'mandatory_citation_punctuation' && argCitationPunctuationResults.length > 0);

    if (hasActiveMandatoryIssues) {
        const isActuallyBroken = argCheckStage === 'mandatory_broken';
        const isCitationPunct = argCheckStage === 'mandatory_citation_punctuation';
        
        return (
            <div className="space-y-6 animate-fadeIn">
                {isCitationPunct && (
                    <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-900">
                        <p className="font-bold mb-2">Check your citation punctuation:</p>
                        <p className="text-sm">If a sentence ends with a citation in parentheses, the quoted words should not end with a period or comma; instead, there should be just one period after the citation in parentheses.</p>
                        <div className="mt-3 p-3 bg-white rounded-lg border border-amber-100 text-xs">
                            <p className="font-black text-slate-400 uppercase mb-1">Example:</p>
                            <p className="line-through text-red-500">...important.” (Source 1, lines 6-7).</p>
                            <p className="text-green-600 font-bold">...important” (Source 1, lines 6-7).</p>
                        </div>
                    </div>
                )}
                <div className="flex flex-col gap-3">
                    <button onClick={() => {
                        if (argCheckStage === 'mandatory_broken') {
                            if (argSubStepIndex < argBrokenQuoteResults.length - 1) {
                                setArgSubStepIndex(prev => prev + 1);
                            } else if (argNestedQuoteIndices.length > 0) {
                                setArgSubStepIndex(0);
                                setArgCheckStage('mandatory_nested');
                            } else if (argCitationPunctuationResults.length > 0) {
                                setArgSubStepIndex(0);
                                setArgCheckStage('mandatory_citation_punctuation');
                            } else {
                                setArgCheckStage('ask_help');
                            }
                        } else if (argCheckStage === 'mandatory_nested') {
                            if (argSubStepIndex < argNestedQuoteIndices.length - 1) {
                                setArgSubStepIndex(prev => prev + 1);
                            } else if (argCitationPunctuationResults.length > 0) {
                                setArgSubStepIndex(0);
                                setArgCheckStage('mandatory_citation_punctuation');
                            } else {
                                setArgCheckStage('ask_help');
                            }
                        } else {
                            if (argSubStepIndex < argCitationPunctuationResults.length - 1) setArgSubStepIndex(prev => prev + 1);
                            else setArgCheckStage('ask_help');
                        }
                    }} className={`bg-indigo-600 text-white rounded-lg font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I fixed it, next</button>
                    <button onClick={() => setArgHelpFlowActive(true)} className={`bg-white border-2 border-indigo-100 text-indigo-600 rounded-lg font-bold shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I need help</button>
                    {!isActuallyBroken && !isCitationPunct && <button onClick={() => setArgCheckStage('ask_help')} className={`bg-white border-2 border-slate-200 text-slate-700 rounded-lg font-bold ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Skip</button>}
                    {isCitationPunct && <button onClick={() => setArgCheckStage('ask_help')} className={`bg-white border-2 border-slate-200 text-slate-700 rounded-lg font-bold ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Skip</button>}
                </div>
            </div>
        );
    }
    if (argCheckStage === 'ask_help') {
        onNextStep();
        return null;
    }
    const sentences = getSentences(draftText);
    const endIndex = argFocusParaRange ? argFocusParaRange.end : sentences.length;
    if (argSentenceIndex >= endIndex) return <button onClick={onNextStep} className={`w-full bg-indigo-600 text-white rounded-lg font-bold ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Finish Checks</button>;
    return (
        <div className="space-y-4">
            <div className="flex gap-4">
                <button onClick={() => setArgSentenceIndex(prev => prev + 1)} className={`flex-1 bg-indigo-600 text-white rounded-lg font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Yes</button>
                <button onClick={() => setArgSentenceIndex(prev => prev + 1)} className={`flex-1 bg-white border-2 border-slate-200 text-slate-700 rounded-lg font-bold shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>No</button>
            </div>
            <button onClick={() => setArgHelpFlowActive(true)} className={`w-full bg-white border-2 border-indigo-100 text-indigo-600 rounded-lg font-bold shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I need help</button>
        </div>
    );
  };

  const renderAnalyzeEvidenceFlow = () => {
    if (showAnalyzeEvidenceCheck) {
      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-indigo-50 p-6 rounded-2xl border-2 border-indigo-100 shadow-sm transition-all duration-500 scale-105 ring-4 ring-indigo-200">
            <h3 className="font-black text-indigo-900 mb-2 uppercase tracking-tighter">Wait!</h3>
            <p className={`text-indigo-800 font-bold leading-relaxed ${getFontSizeClass(fontSize)}`}>Did you write why THIS specific evidence SUPPORTS the CLAIM your essay is making?</p>
            <p className="text-indigo-600/70 text-xs mt-3 font-bold">(I've highlighted your analysis in the draft area to help you check.)</p>
          </div>

          <div className="flex flex-col gap-3">
            <button 
                onClick={() => { setShowAnalyzeEvidenceCheck(false); if (isLastStep) { if (isRevisionMode && onStartFinalChecks) onStartFinalChecks(); else onFinish(); } else onNextStep(); }} 
                className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md transform active:scale-95 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
            >
                Yes
            </button>
            <button 
                onClick={() => { setShowAnalyzeEvidenceCheck(false); setShowAnalyzeEvidenceStarters(true); setTextAtStartersStart(draftText); }} 
                className={`w-full bg-indigo-50 text-indigo-700 rounded-xl font-bold hover:bg-indigo-100 shadow-sm transform active:scale-95 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
            >
                No
            </button>
          </div>
        </div>
      );
    }
    
    if (showAnalyzeEvidenceStarters) {
      // Index 1, sub-strategy 2 (index 2): show how relates to reason
      // Index 2, sub-strategy 4 (index 4): draw a conclusion
      let strategies = step?.analysisStrategies;
      if (!strategies && revisionSteps) {
          const anaStep = revisionSteps.find(s => s.stepType === 'analysis' || s.id.includes('analyze'));
          strategies = anaStep?.analysisStrategies;
      }

      const relatesToReason = strategies?.[1]?.subStrategies?.[2];
      const drawConclusion = strategies?.[2]?.subStrategies?.[4];
      
      const combinedStems = [
          ...(relatesToReason?.stems || []),
          ...(drawConclusion?.stems || [])
      ];

      const hasMultiple = combinedStems.length > 1;
      const currentStemObj = combinedStems[currentSuggestionIndex % combinedStems.length];

      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-indigo-50 p-6 rounded-2xl border-2 border-indigo-100 shadow-sm">
             <p className={`text-indigo-800 font-bold leading-relaxed ${getFontSizeClass(fontSize)}`}>Try these sentence starters once you have explained your quote to show the link between the evidence and your claim/reason:</p>
          </div>
          <div className="space-y-4">
             {currentStemObj && (
                <div className="w-full text-left bg-white p-6 rounded-2xl border-2 border-indigo-100 shadow-sm relative animate-fadeIn">
                  <button onClick={() => setShowHelpPopup(true)} className="absolute -top-4 -left-4 text-indigo-600 bg-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-indigo-100 shadow-md font-black text-xl z-20">?</button>
                  <TextAsImage text={currentStemObj.stem} fontSize={fontSize} />
                </div>
             )}
             
             <div className="flex gap-2">
                {hasMultiple && (
                    <button 
                        onClick={() => setCurrentSuggestionIndex(prev => (prev + 1) % combinedStems.length)} 
                        className={`flex-1 bg-indigo-50 text-indigo-700 rounded-xl font-black border-2 border-indigo-200 transition-all active:scale-95 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                    >
                        New Idea
                    </button>
                )}
                <button 
                    onClick={() => { setShowAnalyzeEvidenceStarters(false); setShowAnalyzeEvidenceCheck(true); }} 
                    className={`flex-1 bg-white border-2 border-slate-200 text-slate-500 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                >
                    Back
                </button>
             </div>
          </div>
          <button 
            onClick={handleNextClick} 
            className={`w-full bg-indigo-600 text-white p-5 rounded-2xl font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 transform transition-all active:scale-95 ${getFontSizeClass(fontSize)}`}
          >
            I've added analysis, next!
          </button>
        </div>
      );
    }
    return null;
  };

  const renderStepContent = () => {
    const analyzeEvidenceUI = renderAnalyzeEvidenceFlow();
    if (analyzeEvidenceUI) return analyzeEvidenceUI;

    if (step?.id === 'bridge_intro') {
      const allBridgeParts = [
        { id: 'bridge_background', label: 'Background info on the essay topic' },
        { id: 'bridge_debate', label: 'Sum up the debate people have been having' },
        { id: 'bridge_counter', label: 'Introduce the counterargument (the side you will argue against)' },
      ];
      const completed = completedBridgeParts || [];
      const allDone = allBridgeParts.every(p => completed.includes(p.id));
      return (
        <div className="space-y-3 animate-fadeIn">
          {allBridgeParts.map(part => {
            const isDone = completed.includes(part.id);
            return (
              <button
                key={part.id}
                onClick={() => onNavigateToBridgePart?.(part.id)}
                className={`w-full text-left p-4 rounded-xl font-bold transition-all shadow-sm flex items-center gap-3 ${isDone ? 'bg-green-50 border-2 border-green-300 text-green-700 hover:bg-green-100' : 'bg-white border-2 border-indigo-200 text-indigo-700 hover:border-indigo-500 hover:bg-indigo-50'} ${getFontSizeClass(fontSize)}`}
              >
                {isDone && <span className="text-green-600 flex-shrink-0">✓</span>}
                <span>{part.label}</span>
              </button>
            );
          })}
          {allDone && (
            <button
              onClick={() => onNavigateToBridgePart?.('thesis')}
              className={`w-full bg-indigo-600 text-white p-4 rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-all ${getFontSizeClass(fontSize)}`}
            >
              Continue to Thesis Statement →
            </button>
          )}
          <div className="pt-2 border-t border-slate-200 space-y-2">
            {selfWriteBaselineSentences === null ? (
              <button
                onClick={() => {
                  const cleanText = cleanArrows(draftText).trim();
                  setSelfWriteBaselineSentences(countCompleteSentences(cleanText));
                  setSelfWriteBaselineLength(cleanText.length);
                  setBridgeIntroWarning(null);
                }}
                className={`w-full bg-white border-2 border-slate-200 text-slate-600 p-4 rounded-xl font-bold hover:bg-slate-50 transition-all ${getFontSizeClass(fontSize)}`}
              >
                I'll write it myself
              </button>
            ) : (() => {
              const cleanText = cleanArrows(draftText).trim();
              const newComplete = countCompleteSentences(cleanText) - (selfWriteBaselineSentences ?? 0);
              const hasNewContent = cleanText.length > (selfWriteBaselineLength ?? 0);
              const ready = newComplete >= 3;
              // Auto-resolve warnings if the student has now satisfied the condition
              const effectiveWarning =
                (bridgeIntroWarning === 'skip' && hasNewContent) ? null :
                (bridgeIntroWarning === 'punctuation' && newComplete > 0) ? null :
                bridgeIntroWarning;
              return (
                <>
                  <div className={`w-full bg-green-50 border-2 border-green-200 text-green-800 p-4 rounded-xl font-bold ${getFontSizeClass(fontSize)}`}>
                    Great! Include the 3 parts in any order
                  </div>
                  {effectiveWarning === 'skip' && (
                    <div className="bg-amber-50 border-2 border-amber-200 text-amber-800 p-4 rounded-xl space-y-3">
                      <p className={`font-bold ${getFontSizeClass(fontSize)}`}>Did you mean to skip this? The bridge helps connect your hook to your thesis. Try to write at least a sentence or two.</p>
                      <div className="flex gap-2">
                        <button onClick={() => setBridgeIntroWarning(null)} className={`flex-1 bg-amber-600 text-white rounded-lg font-bold py-2 hover:bg-amber-700 ${getFontSizeClass(fontSize)}`}>I'll add something</button>
                        <button onClick={() => onNavigateToBridgePart?.('thesis')} className={`flex-1 bg-white border border-amber-300 text-amber-700 rounded-lg font-bold py-2 hover:bg-amber-50 ${getFontSizeClass(fontSize)}`}>Skip anyway</button>
                      </div>
                    </div>
                  )}
                  {effectiveWarning === 'punctuation' && (
                    <div className="bg-amber-50 border-2 border-amber-200 text-amber-800 p-4 rounded-xl space-y-3">
                      <p className={`font-bold ${getFontSizeClass(fontSize)}`}>Make sure each sentence ends with a period, question mark, or exclamation mark before moving on.</p>
                      <button onClick={() => setBridgeIntroWarning(null)} className={`w-full bg-amber-600 text-white rounded-lg font-bold py-2 hover:bg-amber-700 ${getFontSizeClass(fontSize)}`}>OK, I'll fix it</button>
                    </div>
                  )}
                  {effectiveWarning === null && (
                    <button
                      onClick={() => {
                        if (ready) {
                          onNavigateToBridgePart?.('thesis');
                        } else if (!hasNewContent) {
                          setBridgeIntroWarning('skip');
                        } else {
                          setBridgeIntroWarning('punctuation');
                        }
                      }}
                      className={`w-full p-4 rounded-xl font-bold shadow-md transition-all ${ready ? 'bg-amber-500 text-white animate-pulse ring-4 ring-amber-200 hover:bg-amber-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'} ${getFontSizeClass(fontSize)}`}
                    >
                      Next
                    </button>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      );
    }

    if (!step && isRevisionMode) {
        if (isStructurePhase) return renderStructureCheck();
        return renderRevisionMenu();
    }
    if (writingForced) {
        return (
            <div className="space-y-6 animate-fadeIn">
                {renderStemsOrStrategies()}
                <button 
                    onClick={() => { setWritingForced(false); onBackToRevisionMenu?.(); }} 
                    className={`w-full bg-white border-2 border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                >
                    Back to paragraph parts list
                </button>
            </div>
        );
    }
    if (isRevisionMode && step?.revisionQuestions && step.revisionQuestions.length > 0) return renderRevisionQuestions();
    
    // Unified interactive checks for Revision mode
    if (step?.id === 'pre_revision_check') {
        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="flex flex-col gap-3">
                    <button onClick={onNextStep} className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>OK</button>
                    <button onClick={onSkipPreRevisionChecks} className={`w-full bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Skip</button>
                </div>
            </div>
        );
    }
    if (step?.id === 'spaces_check') {
        if (writingMode === 'handwrite') {
            onNextStep?.();
            return null;
        }
        const issues = findMissingSpaceIndices(draftText);
        return (
            <div className="space-y-6 animate-fadeIn">
                {issues.length === 0 ? <div className="bg-green-50 p-6 rounded-xl text-green-800 font-bold text-center">Good work! You used spaces correctly with all punctuation.</div> : <div className="text-center"><p className={`text-slate-600 font-bold ${getFontSizeClass(fontSize)}`}>{issues.length === 1 ? 'There is 1 spot to check. It is highlighted in yellow.' : `There are ${issues.length} spots to check. They are highlighted in yellow.`}</p></div>}
                <button onClick={onNextStep} className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Finished checking spaces</button>
            </div>
        );
    }
    if (step?.id === 'capitalization_check') {
        return (
            <div className="space-y-6 animate-fadeIn">
                {writingMode === 'type' && <div className="text-center"><p className={getFontSizeClass(fontSize)}>Check highlighted letters. Are they capitalized?</p></div>}
                <button onClick={onNextStep} className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Finished checking capitalization</button>
            </div>
        );
    }
    if (step?.id === 'argumentative_check') return renderArgumentativeCheck();
    if (step?.id === 'flow_check') {
        // Punctuation check logic moved to inline pop-up over the "I used one!" button
        if (flowCheckMode === 'ask') return <div className="flex flex-col gap-3">{renderButtonContent("Yes, help me check transitions", () => setFlowCheckMode('help'), "bg-indigo-600 text-white rounded-lg font-bold justify-center", false, true)}{renderButtonContent("No, I'm finished", onNextStep, "bg-white border-2 border-slate-200 text-slate-700 rounded-lg font-bold justify-center")}</div>;
        
        const sentences = getSentences(draftText);
        if (writingMode === 'type' && flowSentenceIndex >= sentences.length) {
            return (
                <div className="text-center animate-fadeIn">
                    <div className="bg-green-50 p-6 rounded-xl text-green-800 font-bold mb-4">Nice work! You checked the flow of every sentence.</div>
                    <button onClick={onNextStep} className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Finished Flow Check</button>
                </div>
            );
        }

    if (isBigJumpFlowMode) {
        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="bg-blue-50 p-6 rounded-xl border-2 border-blue-100 text-blue-900">
                    <p className="font-bold mb-2">Consider adding more context:</p>
                    <p>Try adding another sentence or two to the blue highlighted part to continue that point and bring it closer to the idea in the yellow sentence.</p>
                </div>
                <button 
                    onClick={() => {
                        const cleanText = cleanArrows(draftText);
                        const currentSents = getSentences(cleanText);
                        if (yellowSentenceAtStart) {
                            const newIdx = currentSents.findIndex(s => s.trim() === yellowSentenceAtStart.trim());
                            if (newIdx !== -1) {
                                setFlowSentenceIndex(newIdx);
                            }
                        }
                        setIsBigJumpFlowMode(false);
                    }}
                    className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                >
                    Next
                </button>
                <button 
                    onClick={() => setIsBigJumpFlowMode(false)}
                    className={`w-full bg-white border-2 border-slate-200 text-slate-500 rounded-xl font-bold ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                >
                    Back to questions
                </button>
            </div>
        );
    }

    if (handwriteFlowCategory === null) {
            const contextText = writingMode === 'type' ? "Do you need a transition to help this sentence connect to the one before it?" : "Look at your notebook. Read one sentence at a time. Do you need a transition to help it connect?";
            return (
                <div className="space-y-4 animate-fadeIn">
                    <div className="bg-indigo-50 p-4 rounded-xl text-indigo-900 font-bold text-center mb-2">
                        {contextText}
                    </div>

                    {writingMode === 'type' && (
                        <button 
                            onClick={() => {
                                if (flowSentenceIndex < sentences.length - 1) {
                                    setFlowSentenceIndex(prev => prev + 1);
                                } else {
                                    onNextStep();
                                }
                            }} 
                            className={`w-full bg-white border-2 border-indigo-100 text-indigo-700 rounded-xl font-bold py-4 hover:bg-indigo-50 transition-all ${getFontSizeClass(fontSize)} shadow-sm mb-4`}
                        >
                            Sentence flows well or already has a transition
                        </button>
                    )}

                    <p className="text-slate-600 font-bold text-center text-sm">What does the next sentence do?</p>
                    <div className="grid grid-cols-1 gap-2">
                        <button
                            onClick={() => {
                                const sents = getSentences(cleanArrows(draftText));
                                setYellowSentenceAtStart(sents[flowSentenceIndex] || null);
                                setIsBigJumpFlowMode(true);
                            }}
                            className={`w-full text-left bg-amber-50 border-2 border-amber-300 rounded-xl p-4 hover:border-amber-400 hover:bg-amber-100 transition-all font-bold text-amber-800 ${getFontSizeClass(fontSize)} shadow-sm`}
                        >
                            The yellow sentence makes a big jump and it doesn't feel connected to the blue sentence.
                        </button>
                        {flowCheckQuestions.map((q, idx) => (
                            <button key={idx} onClick={() => { setHandwriteFlowCategory(idx); setCurrentSuggestionIndex(0); }} className={`w-full text-left bg-white border-2 border-slate-200 rounded-xl p-4 hover:border-indigo-400 hover:bg-indigo-50 transition-all font-bold text-slate-700 ${getFontSizeClass(fontSize)} shadow-sm`}>
                                {q.question}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <button 
                                onClick={onNextStep} 
                                className={`flex-1 bg-white border-2 border-slate-200 text-slate-500 rounded-xl font-bold shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                            >
                            {flowSentenceIndex < sentences.length - 1 ? 'Skip the rest' : 'Finish'}
                        </button>
                    </div>
                </div>
            );
        }

        const currentCategory = flowCheckQuestions[handwriteFlowCategory];
        const stems = currentCategory.stems;
        const currentStemObj = stems[currentSuggestionIndex % stems.length];
        const currentStem = typeof currentStemObj === 'string' ? currentStemObj : currentStemObj.stem;
        const currentExample = typeof currentStemObj === 'string' ? undefined : currentStemObj.example;
        const hasMultiple = stems.length > 1;

        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="bg-white p-6 rounded-2xl border-2 border-indigo-100 shadow-sm">
                    <p className="text-xs font-black text-indigo-400 uppercase tracking-[0.15em] mb-3">Try starting with:</p>
                    <div className="text-2xl font-black text-slate-800 leading-tight mb-4">
                        <TextAsImage text={currentStem} fontSize={fontSize} />
                    </div>
                    <div className="animate-fadeIn">
                        {currentExample && (
                            <button 
                                onClick={() => setShowExampleInFlow(!showExampleInFlow)}
                                className={`text-[10px] sm:text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border-2 transition-all flex items-center gap-2 ${showExampleInFlow ? 'bg-indigo-600 text-white border-indigo-700 shadow-md' : 'bg-indigo-50 text-indigo-500 border-indigo-100 hover:bg-indigo-100'}`}
                            >
                                {showExampleInFlow ? 'Hide Example' : 'See Example'}
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className={`w-3 h-3 transition-transform ${showExampleInFlow ? 'rotate-180' : ''}`}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                </svg>
                            </button>
                        )}
                        {showExampleInFlow && currentExample && (
                            <div className="mt-3 space-y-4">
                                <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 text-slate-800">
                                    <div className="mb-4">
                                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Previous version:</div>
                                        <div className="p-3 bg-white rounded-lg border border-slate-100 text-sm leading-relaxed">
                                            <span className="bg-blue-100 rounded px-0.5">{(typeof currentExample !== 'string' && (currentExample as ExamplePair).reference) || "Previous sentence."}</span>
                                            {" "}
                                            <span className="bg-yellow-100 rounded px-0.5">{(typeof currentExample === 'string' ? currentExample : (currentExample as ExamplePair).usage).replace(/\*\*.*?\*\*/g, '').trim()}</span>
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <div className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2">With the transition:</div>
                                        <div className="p-3 bg-white rounded-lg border border-indigo-100 text-sm leading-relaxed">
                                            <span className="text-slate-500">{(typeof currentExample !== 'string' && (currentExample as ExamplePair).reference) || "Previous sentence."}</span>
                                            {" "}
                                            <span>
                                                {(() => {
                                                    const rawUsage = (typeof currentExample === 'string' ? currentExample : (currentExample as ExamplePair).usage);
                                                    const parts = rawUsage.split(/(\*\*.*?\*\*)/);
                                                    return parts.map((part, i) => {
                                                        if (part.startsWith('**') && part.endsWith('**')) {
                                                            return <strong key={i} className="text-indigo-600 underline underline-offset-4 decoration-2">{part.slice(2, -2)}</strong>;
                                                        }
                                                        return part;
                                                    });
                                                })()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex flex-col gap-3">
                    {hasMultiple && (
                        <button onClick={() => setCurrentSuggestionIndex(prev => (prev + 1) % stems.length)} className={`w-full bg-indigo-600 text-white rounded-xl font-black shadow-lg hover:bg-indigo-700 active:scale-95 transition-all ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>New Idea</button>
                    )}
                    {showFlowPunctuationPopUp && (
                        <div className="bg-amber-50 border-2 border-amber-400 text-amber-900 p-3 rounded-xl animate-fadeIn">
                            <p className="text-xs font-black uppercase tracking-widest mb-1">
                                {flowPunctuationPopUpType === 'both' ? 'Check punctuation & capitalization!' :
                                 flowPunctuationPopUpType === 'comma' ? 'Needs a comma!' :
                                 flowPunctuationPopUpType === 'capital' ? 'Needs a capital letter!' :
                                 'Check capitalization!'}
                            </p>
                            <p className={`font-bold ${getFontSizeClass(fontSize)}`}>
                                {flowPunctuationPopUpType === 'both' ? 'Add a comma after your transition, and lowercase the word after it.' :
                                 flowPunctuationPopUpType === 'comma' ? 'Did you mean to add a comma after your transition word or phrase?' :
                                 flowPunctuationPopUpType === 'capital' ? 'The first letter of your transition should be a capital letter.' :
                                 'Did you mean to lowercase the word after your transition?'}
                            </p>
                            <p className="text-xs text-amber-700 mt-1">Click "I used one!" again to continue anyway.</p>
                        </div>
                    )}
                    <div className="flex gap-2">
                        <button onClick={() => { setHandwriteFlowCategory(null); setShowFlowPunctuationPopUp(false); setFlowPunctuationPopUpType(null); }} className={`flex-1 bg-white border-2 border-slate-200 text-slate-500 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Back to categories</button>
                        <button onClick={() => {
                            if (writingMode === 'type') {
                                const cleanText = cleanArrows(draftText);
                                const localSentences = getSentences(cleanText);
                                const currentSent = localSentences[flowSentenceIndex];
                                if (currentSent) {
                                    const transitionClean = currentStem.replace(/,/g, '').toLowerCase().trim();
                                    const trimmedSent = currentSent.trim();
                                    const transitionKeywords = transitionClean.split(/\s+/);
                                    const transitionRegex = new RegExp('^' + transitionKeywords.join('\\s+'), 'i');
                                    if (transitionRegex.test(trimmedSent)) {
                                        const matchResult = trimmedSent.match(transitionRegex);
                                        const actualMatchLength = matchResult ? matchResult[0].length : transitionClean.length;
                                        const afterPart = trimmedSent.slice(actualMatchLength);
                                        const hasComma = /^\s*,/.test(afterPart);
                                        const restOfSent = afterPart.replace(/^\s*,\s*/, '').trim();
                                        let nextWordIsLower = true;
                                        if (restOfSent.length > 0) {
                                            const firstWordOfRest = restOfSent.split(/[^\w']/)[0];
                                            if (firstWordOfRest && firstWordOfRest !== 'I' && /^[A-Z]/.test(firstWordOfRest)) {
                                                nextWordIsLower = false;
                                            }
                                        }
                                        const needsComma = !hasComma;
                                        const needsLower = !nextWordIsLower;
                                        if ((needsComma || needsLower) && !showFlowPunctuationPopUp) {
                                            if (needsComma && needsLower) setFlowPunctuationPopUpType('both');
                                            else if (needsComma) setFlowPunctuationPopUpType('comma');
                                            else setFlowPunctuationPopUpType('lowercase');
                                            setShowFlowPunctuationPopUp(true);
                                            return;
                                        }
                                    }
                                }
                            }
                            setHandwriteFlowCategory(null);
                            setShowFlowPunctuationPopUp(false);
                            setFlowPunctuationPopUpType(null);
                            if (writingMode === 'type') {
                                if (flowSentenceIndex < sentences.length - 1) {
                                    setFlowSentenceIndex(prev => prev + 1);
                                } else {
                                    onNextStep();
                                }
                            }
                        }} className={`flex-1 bg-indigo-50 text-indigo-700 rounded-xl font-bold border-2 border-indigo-100 hover:bg-indigo-100 transition-all active:scale-95 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>I used one! Next sentence.</button>
                    </div>
                </div>
            </div>
        );
    }
    if (step?.id === 'repetition_check') {
        if (repetitionMode === 'ask_help') {
            return (
                <div className="space-y-6 animate-fadeIn">
                    {writingMode === 'handwrite' ? (
                        <div className="bg-indigo-50 p-6 rounded-xl text-indigo-900 space-y-4">
                            <p className={`font-bold text-center ${getFontSizeClass(fontSize)}`}>Underline/highlight any word you used more than twice. Type one word at a time into this box to get help.</p>
                            <div className="space-y-2">
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={handwriteRepetitionInput}
                                        onChange={(e) => setHandwriteRepetitionInput(e.target.value)}
                                        placeholder="Type one word..."
                                        className="flex-1 p-3 rounded-lg border-2 border-indigo-200 focus:border-indigo-500 outline-none font-bold"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && handwriteRepetitionInput.trim()) {
                                                setRepetitionWords([handwriteRepetitionInput.trim()]);
                                                setRepetitionMode('scanned');
                                                setRepetitionModeHelp('show');
                                                setCurrentRepetitionWordIndex(0);
                                                setHandwriteRepetitionInput("");
                                            }
                                        }}
                                    />
                                    <button 
                                        onClick={() => {
                                            if (handwriteRepetitionInput.trim()) {
                                                setRepetitionWords([handwriteRepetitionInput.trim()]);
                                                setRepetitionMode('scanned');
                                                setRepetitionModeHelp('show');
                                                setCurrentRepetitionWordIndex(0);
                                                setHandwriteRepetitionInput("");
                                            }
                                        }}
                                        className="bg-indigo-600 text-white px-6 rounded-lg font-bold"
                                    >
                                        Go
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={handleAnalyzeRepetition} 
                                className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
                            >
                                <TextAsImage text="Help me check" isNested={true} fontSize={fontSize} hideAudioIcon={true} />
                            </button>
                        </div>
                    )}
                    <button onClick={onNextStep} className={`w-full bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold shadow-sm ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Skip / I'm finished</button>
                </div>
            );
        }

        if (repetitionMode === 'done') {
            return (
                <div className="space-y-6 animate-fadeIn text-center">
                    <div className="bg-green-50 p-6 rounded-xl text-green-800 font-bold mb-4">
                        {repetitionWords.length > 0
                            ? "You finished checking for repeated words. Nice work!"
                            : "I couldn't find any words repeated too many times. Great job!"}
                    </div>
                    <button onClick={onNextStep} className={`w-full bg-indigo-600 text-white rounded-xl font-bold shadow-md ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Finish Checks</button>
                </div>
            );
        }

        if (repetitionWords.length > 0) {
      const currentItem = repetitionWords[currentRepetitionWordIndex];
      const hasMore = currentRepetitionWordIndex < repetitionWords.length - 1;
      const suggestions = getStaticSynonyms(currentItem);

      return (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm text-center">
            <p className={getFontSizeClass(fontSize)}>Let's find synonyms for <span className="text-indigo-600 font-black">"{currentItem}"</span>.</p>
          </div>

          {repetitionModeHelp === 'show' && (
            <div className="animate-fadeIn p-4 bg-white rounded-xl border-2 border-indigo-100 text-indigo-900 shadow-sm">
              {suggestions.length > 0 && (
                <div className="mb-4">
                  <p className="font-black mb-2 uppercase text-[10px] tracking-widest text-indigo-400">Synonym Ideas:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s, i) => (
                      <span key={i} className="bg-white px-3 py-1.5 rounded-lg border border-indigo-200 font-bold text-indigo-700 shadow-sm">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              <p className="font-bold mb-2 text-indigo-600 uppercase text-[10px] tracking-widest">Strategies:</p>
              <ul className="list-disc pl-5 space-y-2 text-sm italic text-slate-600">
                <li>Check <a href={`https://www.thesaurus.com/browse/${currentItem}`} target="_blank" rel="noreferrer" className="text-indigo-600 underline font-bold">thesaurus.com</a> for more!</li>
                <li>Combine two sentences into one longer sentence.</li>
                <li>Start your sentence in a different way.</li>
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  if (hasMore) {
                    setCurrentRepetitionWordIndex(prev => prev + 1);
                  } else {
                    setRepetitionMode('done');
                  }
                }} 
                className={`flex-1 bg-indigo-600 text-white rounded-xl font-bold shadow-lg transition-all active:scale-95 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}
              >
                {hasMore ? "Next repeated word" : "I'm finished checking"}
              </button>
              {hasMore && (
                <button onClick={() => setRepetitionMode('done')} className={`flex-1 bg-white border-2 border-slate-200 text-slate-500 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95 ${getButtonPaddingClass(fontSize)} ${getFontSizeClass(fontSize)}`}>Skip the other words</button>
              )}
            </div>
          </div>
        </div>
      );
    }
    }

    return renderStemsOrStrategies();
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border border-slate-200 relative z-20">
      <div className="flex-shrink-0 p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
         <h2 className={`font-black text-slate-800 pr-2 ${getTitleSizeClass(fontSize)}`}>{step?.title || (bp3RevisionType === 'reason' ? "Third Reason Paragraph" : (bp3RevisionType === 'counter' ? "Counterargument Paragraph" : paragraphTitle))}</h2>
         {isRevisionMode && hasCompletedPreRevisionChecks && (
              <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase text-slate-400">Show/hide part labels</span>
                  <button 
                      onClick={() => onShowPartLabelsChange?.(!showPartLabels)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${showPartLabels ? 'bg-indigo-600' : 'bg-slate-300'}`}
                  >
                      <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${showPartLabels ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
              </div>
          )}
      </div>
      <div className="flex-grow relative overflow-hidden">
      <div ref={contentScrollRef} className="h-full overflow-y-auto p-6 space-y-6">
          <div className="flex gap-3">
              <button onClick={() => handleAudioToggle(currentInstruction)} className={`p-2 rounded-full transition-colors flex-shrink-0 self-start mt-1 ${playingText === currentInstruction ? "text-indigo-800 bg-indigo-100 ring-2 ring-indigo-200" : "text-indigo-600 hover:bg-indigo-50"}`}><SpeakerWaveIcon className={getIconSizeClass(fontSize)} /></button>
              <div className={`bg-indigo-50 p-4 rounded-2xl rounded-tl-none text-indigo-900 shadow-sm flex-grow relative group whitespace-pre-wrap ${getFontSizeClass(fontSize)}`}>
                <TextAsImage text={currentInstruction} hideAudioIcon fontSize={fontSize} />
              </div>
          </div>
          {longQuoteNotice && !dismissedLongQuoteNotice && (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between gap-2">
                      <h4 className="text-amber-900 font-black text-xs uppercase tracking-[0.2em]">Long quote</h4>
                      <button onClick={() => handleAudioToggle(longQuoteNotice.message)} className="p-1 rounded-full text-amber-500 hover:text-amber-700 flex-shrink-0" aria-label="Read aloud"><SpeakerWaveIcon className="w-4 h-4" /></button>
                  </div>
                  <p className={`text-amber-900 font-bold ${getFontSizeClass(fontSize)}`}>{longQuoteNotice.message}</p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                      {onDraftChange && (
                          <button
                              onClick={() => {
                                  onDraftChange(formatRangeAsBlockQuote(draftText, longQuoteNotice.start, longQuoteNotice.end));
                                  setShowBlockQuoteDone(true);
                              }}
                              className="bg-amber-600 hover:bg-amber-700 text-white font-black text-sm px-4 py-2 rounded-xl shadow-sm"
                          >
                              Make it a block quote
                          </button>
                      )}
                      <button onClick={() => setDismissedLongQuoteNotice(true)} className="text-amber-700 font-black text-sm underline">OK, got it</button>
                  </div>
              </div>
          )}
          {showBlockQuoteDone && (
              <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-4 space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between gap-2">
                      <h4 className="text-green-900 font-black text-xs uppercase tracking-[0.2em]">Block quote</h4>
                      <button onClick={() => handleAudioToggle(BLOCK_QUOTE_DONE_TIP)} className="p-1 rounded-full text-green-600 hover:text-green-800 flex-shrink-0" aria-label="Read aloud"><SpeakerWaveIcon className="w-4 h-4" /></button>
                  </div>
                  <p className={`text-green-900 font-bold ${getFontSizeClass(fontSize)}`}>{BLOCK_QUOTE_DONE_TIP}</p>
                  <button onClick={() => setShowBlockQuoteDone(false)} className="text-green-700 font-black text-sm underline">OK, got it</button>
              </div>
          )}
          <div className="mt-4">
              {renderStepContent()}
          </div>
      </div>
      {canScrollDown && (
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" aria-hidden="true" />
      )}
      </div>
      <div className="flex-shrink-0 p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center gap-2">
          <button onClick={handleBackAction} className={`text-slate-500 font-bold px-4 py-2 rounded hover:bg-slate-200 ${getFontSizeClass(fontSize)}`}>Back</button>
          
          <div className="relative">
            {showRunOnWarning && !nudgeActive && (
                <div className="absolute bottom-full right-0 mb-4 w-64 bg-amber-500 text-white p-3 rounded-2xl shadow-2xl text-center animate-bounce ring-4 ring-amber-100 z-[100]">
                    <div className="text-xs font-black mb-1 uppercase tracking-widest">Sentence getting long?</div>
                    <div className="text-sm mt-1">Consider breaking it into two shorter sentences.</div>
                    <div className="absolute top-full right-6 border-[12px] border-transparent border-t-amber-500" />
                </div>
            )}
            {showPunctuationMessage && !nudgeActive && (
                <div className="absolute bottom-full right-0 mb-4 w-64 bg-amber-500 text-white p-3 rounded-2xl shadow-2xl text-center animate-bounce ring-4 ring-amber-100 z-[100]">
                    <div className="text-xs font-black mb-1 uppercase tracking-widest">End punctuation needed</div>
                    <div className="flex justify-center gap-4 text-2xl font-bold">
                        <span>.</span>
                        <span>!</span>
                        <span>?</span>
                    </div>
                    <div className="absolute top-full right-6 border-[12px] border-transparent border-t-amber-500" />
                </div>
            )}
            {showMainNext && !nudgeActive && (
              <button 
                onClick={handleNextClick} 
                className={`px-6 py-3 rounded-lg font-bold shadow-md transition-all ${showPunctuationMessage ? 'bg-amber-500 text-white animate-pulse ring-4 ring-amber-200' : pulseNext ? 'bg-indigo-600 text-white animate-pulse ring-4 ring-indigo-200' : 'bg-indigo-600 text-white hover:brightness-110'} ${getFontSizeClass(fontSize)}`}
              >
                {isLastStep ? 'Finish & Save' : 'Next'}
              </button>
            )}
          </div>

          {isRevisionMode && step && !writingForced && !showAnalyzeEvidenceCheck && !showAnalyzeEvidenceStarters && (
              <div className="flex gap-2">
                   <button onClick={() => { stopSpeech(); onBackToRevisionMenu?.(); }} className={`bg-white border-2 border-indigo-100 text-indigo-600 px-4 py-3 rounded-lg font-black shadow-sm ${getFontSizeClass(fontSize)}`}>Go to Menu</button>
                   <button onClick={handleNextClick} className={`bg-indigo-600 text-white px-6 py-3 rounded-lg font-black shadow-md transition-all ${pulseNext ? 'animate-pulse ring-4 ring-indigo-200' : ''} ${getFontSizeClass(fontSize)}`}>{isLastStep ? 'Finish revising' : 'Revise next part'}</button>
              </div>
          )}
          {writingForced && (
              <div className="flex gap-2">
                   <button onClick={() => { setWritingForced(false); onBackToRevisionMenu?.(); }} className={`bg-white border-2 border-indigo-100 text-indigo-600 px-4 py-3 rounded-lg font-black shadow-sm ${getFontSizeClass(fontSize)}`}>Go to Menu</button>
                   <button onClick={() => { setWritingForced(false); onBackToRevisionMenu?.(); }} className={`bg-indigo-600 text-white px-6 py-3 rounded-lg font-black shadow-md ${getFontSizeClass(fontSize)}`}>I'm finished with this part</button>
              </div>
          )}
      </div>
      {showSkipWarning && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[10000] p-4 backdrop-blur-sm animate-fadeIn pointer-events-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden p-8 text-center ring-4 ring-black/5 animate-scaleIn relative z-[10001]">
                <div className="flex items-center justify-center gap-3 mb-6">
                    <h3 className={`font-black text-slate-800 leading-tight ${getFontSizeClass(fontSize)}`}>Did you mean to skip this step?</h3>
                    <button 
                        onClick={() => handleAudioToggle("Did you mean to skip this step? You haven't changed your paragraph for this part.")}
                        className={`transition-colors p-2 rounded-full ${playingText === "Did you mean to skip this step? You haven't changed your paragraph for this part." ? 'bg-indigo-100 text-indigo-600' : 'text-indigo-300 hover:text-indigo-600 hover:bg-indigo-50'}`}
                    >
                        <SpeakerWaveIcon className="w-5 h-5" />
                    </button>
                </div>
                <p className={`text-slate-600 mb-8 font-medium leading-relaxed ${getLabelSizeClass(fontSize)}`}>You haven't changed your paragraph for this part.</p>
                <div className="flex flex-col gap-3">
                    <button onClick={() => { setShowSkipWarning(false); if (isLastStep) { if (isRevisionMode && onStartFinalChecks) onStartFinalChecks(); else onFinish(); } else onNextStep(); }} className={`bg-indigo-600 text-white py-4 rounded-xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 ${getFontSizeClass(fontSize)}`}>Yes, skip it</button>
                    <button onClick={() => setShowSkipWarning(false)} className={`bg-slate-100 text-slate-600 py-4 rounded-xl font-black hover:bg-slate-200 transition-all active:scale-95 ${getFontSizeClass(fontSize)}`}>No, go back</button>
                </div>
            </div>
        </div>
      )}
      {showRevisionSkipWarning && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[10000] p-4 backdrop-blur-sm animate-fadeIn pointer-events-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden p-8 text-center ring-4 ring-black/5 animate-scaleIn relative z-[10001]">
                <h3 className={`font-black text-slate-800 leading-tight mb-4 ${getFontSizeClass(fontSize)}`}>Skip the rest of this part?</h3>
                <p className={`text-slate-600 mb-8 font-medium leading-relaxed ${getLabelSizeClass(fontSize)}`}>
                    You have answered {revisionQuestionIndex} of {randomizedQuestions.length} questions about this part.
                </p>
                <div className="flex flex-col gap-3">
                    <button onClick={() => setShowRevisionSkipWarning(false)} className={`bg-indigo-600 text-white py-4 rounded-xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 ${getFontSizeClass(fontSize)}`}>Keep answering</button>
                    <button onClick={handleNextClick} className={`bg-slate-100 text-slate-600 py-4 rounded-xl font-black hover:bg-slate-200 transition-all active:scale-95 ${getFontSizeClass(fontSize)}`}>Skip this part</button>
                </div>
            </div>
        </div>
      )}
      <HelpPopup isOpen={showHelpPopup} onClose={() => setShowHelpPopup(false)} autoAudio={autoAudio} />
      <ArgCheckHelpPopup isOpen={showArgHelpPopup} onClose={() => setShowArgHelpPopup(false)} autoAudio={autoAudio} />
      {showChecklistHint && checklistHintContent && (
          <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[500] p-4 backdrop-blur-sm">
              <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden animate-fadeIn">
                  <div className="bg-amber-500 p-6 text-white flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <h3 className="font-black text-xl uppercase tracking-tight">{checklistHintContent.title}</h3>
                        <button 
                            onClick={() => handleAudioToggle(`${checklistHintContent.title}. ${checklistHintContent.content}. ${checklistHintContent.example || ""}`)}
                            className={`p-2 rounded-full transition-colors ${playingText === `${checklistHintContent.title}. ${checklistHintContent.content}. ${checklistHintContent.example || ""}` ? 'bg-white text-amber-600' : 'bg-amber-400 text-white hover:bg-amber-300'}`}
                        >
                            <SpeakerWaveIcon className="w-5 h-5" />
                        </button>
                      </div>
                      <button onClick={() => setShowChecklistHint(false)} className="text-white hover:scale-110 transition-transform"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg></button>
                  </div>
                  <div className="p-8 space-y-6">
                      <p className="text-slate-600 font-bold text-lg leading-relaxed">{checklistHintContent.content}</p>
                      {checklistHintContent.example && (
                          <div className="bg-slate-50 p-6 rounded-2xl border-2 border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Example:</p>
                              <p className="text-indigo-900 font-mono text-lg italic leading-relaxed">
                                  {checklistHintContent.example}
                              </p>
                          </div>
                      )}
                      <button 
                          onClick={() => setShowChecklistHint(false)} 
                          className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95"
                      >
                          Got it, thanks!
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
export default GuidancePanel;