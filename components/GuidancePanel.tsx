import React, { useState, useEffect, useMemo } from 'react';
import { Step, WritingMode } from '../types';
import { ChevronDownIcon, SpeakerWaveIcon } from './icons';
import TextAsImage from './TextAsImage';
import { speak, stopSpeech, subscribe, prefetch } from '../services/speechService';
import { findRepeatedWords, checkPunctuation, getSentences, findCapitalizationIndices, findMissingSpaceIndices, STOP_WORDS, isProperNoun, isEvidenceSentence, findBrokenQuoteIndices, findNestedDoubleQuoteIndices, BrokenQuoteResult } from '../services/textUtils';
import HelpPopup from './HelpPopup';
import ArgCheckHelpPopup from './ArgCheckHelpPopup';
import { flowCheckQuestions } from '../services/contentService';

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
  onFlowBlankIndexChange?: (index: number | null) => void;
  onJumpToChecking?: () => void;
  onBackToRevisionMenu?: () => void;
  onRevisionsChecked?: (count: number) => void;
}

const VAGUE_WORDS = ['thing', 'things', 'stuff', 'person', 'people', 'get', 'do'];

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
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

const ArgumentativeExample = ({ onShowHelp }: { onShowHelp: () => void }) => (
    <div className="space-y-4 my-4 relative animate-fadeIn">
        <button 
            onClick={onShowHelp}
            className="absolute -top-4 -left-2 text-indigo-600 hover:text-indigo-800 bg-white rounded-full w-8 h-8 flex items-center justify-center border-2 border-indigo-100 shadow-sm transition-all font-black text-lg z-10"
            title="Explanation help"
        >
            ?
        </button>
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-slate-600 relative font-mono text-xs sm:text-sm leading-relaxed overflow-hidden shadow-inner pt-8">
            <div className="text-[10px] uppercase font-bold text-indigo-500 mb-2 text-left tracking-wider">Example 1</div>
            <div className="whitespace-normal text-center">
                As the author of <span className="text-indigo-600 font-bold underline">Text 1</span> urges, <span className="text-indigo-600 font-bold underline">"</span>Use quotation marks<span className="text-indigo-600 font-bold underline">"</span> (<span className="text-indigo-600 font-bold underline">line 3</span>).
            </div>
        </div>
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 text-slate-600 relative font-mono text-xs sm:text-sm leading-relaxed overflow-hidden shadow-inner">
            <div className="text-[10px] uppercase font-bold text-indigo-500 mb-2 text-left tracking-wider">Example 2</div>
            <div className="whitespace-normal text-center">
                We must keep in mind to <span className="text-indigo-600 font-bold underline">"</span>Use quotation marks<span className="text-indigo-600 font-bold underline">"</span> (<span className="text-indigo-100, line 3">Text 1, line 3</span>).
            </div>
        </div>
    </div>
);

const GuidancePanel: React.FC<GuidancePanelProps> = ({
  step,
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
  fontSize = 'base',
  onMixedEvidenceChoice,
  onMixedEvidenceFinished,
  onAddMoreEvidence,
  onForceCounterDecision,
  onFlowBlankIndexChange,
  onJumpToChecking,
  onBackToRevisionMenu,
  onRevisionsChecked
}) => {
  const [playingText, setPlayingText] = useState<string | null>(null);
  const [suggestionMode, setSuggestionMode] = useState<'ask' | 'show' | 'hide'>('ask');
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);
  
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
  const [repetitionHelp, setRepetitionHelp] = useState<'ask' | 'show' | 'none'>('ask');
  const [showHelpPopup, setShowHelpPopup] = useState(false);
  const [showArgHelpPopup, setShowArgHelpPopup] = useState(false);
  const [handwriteFlowCategory, setHandwriteFlowCategory] = useState<number | null>(null);
  const [showSkipWarning, setShowSkipWarning] = useState(false);
  const [textAtStepStart, setTextAtStepStart] = useState(draftText);
  const [hookTypeIndex, setHookTypeIndex] = useState<number | null>(null);
  const [rebuttalTypeIndex, setRebuttalTypeIndex] = useState<number | null>(null);
  const [thesisChoice, setThesisChoice] = useState<'agree' | 'disagree' | null>(null);

  const [argCheckStage, setArgCheckStage] = useState<'mandatory_broken' | 'mandatory_nested' | 'ask_help' | 'sentences'>('mandatory_broken');
  const [argSentenceIndex, setArgSentenceIndex] = useState(0);
  const [argIsCheckingCurrentSentence, setArgIsCheckingCurrentSentence] = useState(false);
  const [argWarningType, setArgWarningType] = useState<'topic' | 'ending' | null>(null);
  const [argLastSentenceHadQuote, setArgLastSentenceHadQuote] = useState(false);
  const [showArgAnalysisPrompt, setShowArgAnalysisPrompt] = useState(false);
  const [showArgAnalysisIdeas, setShowArgAnalysisIdeas] = useState(false);
  const [argBrokenQuoteResults, setArgBrokenQuoteResults] = useState<BrokenQuoteResult[]>([]);
  const [argNestedQuoteIndices, setArgNestedQuoteIndices] = useState<number[]>([]);
  const [argSubStepIndex, setArgSubStepIndex] = useState(0);
  const [showArgSkipConfirm, setShowArgSkipConfirm] = useState(false);

  const [flowCheckMode, setFlowCheckMode] = useState<'ask' | 'help'>('ask');
  const [flowSentenceIndex, setFlowSentenceIndex] = useState(0);
  const [flowCategoryPairIndex, setFlowCategoryPairIndex] = useState(0);
  const [flowTransitionPageIndex, setFlowTransitionPageIndex] = useState(0);

  const [showPunctuationMessage, setShowPunctuationMessage] = useState(false);
  
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Checklist states
  const [checkedRevisionIndices, setCheckedRevisionIndices] = useState<Set<number>>(new Set());
  const [revisionBatchStart, setRevisionBatchStart] = useState(0);

  // Randomize questions once per step ID change
  const randomizedQuestions = useMemo(() => {
    return shuffle(step?.revisionQuestions || []);
  }, [step?.id, step?.revisionQuestions]);

  useEffect(() => {
    const unsubscribe = subscribe((playing, text) => { setPlayingText(playing ? text : null); });
    return unsubscribe;
  }, []);

  const flatSuggestions = useMemo(() => {
    if (!step?.suggestions) return [];
    let stems: any[] = [];
    if (step.id === 'hook' && hookTypeIndex !== null) {
        stems = step.suggestions[hookTypeIndex]?.stems || [];
    } else if (step.id === 'thesis' && thesisChoice !== null) {
        const group = step.suggestions.find(s => 
            (thesisChoice === 'agree' && s.purpose.toLowerCase().includes('agreement')) ||
            (thesisChoice === 'disagree' && s.purpose.toLowerCase().includes('disagreement'))
        );
        stems = group?.stems || [];
    } else if (step.stepType === 'rebuttal' && rebuttalTypeIndex !== null) {
        stems = step.suggestions[rebuttalTypeIndex]?.stems || [];
    } else if (step.stepType === 'conclusion') {
      const transitionGroup = step.suggestions.find(s => s.purpose.toLowerCase().includes('transition'));
      const restateGroup = step.suggestions.find(s => !s.purpose.toLowerCase().includes('transition'));
      if (conclusionStage === 'transition' && transitionGroup) stems = transitionGroup.stems;
      else if (conclusionStage === 'restate' && restateGroup) stems = restateGroup.stems;
    } else {
        stems = step.suggestions.flatMap(s => s.stems);
    }
    return shuffle(stems);
  }, [step, hookTypeIndex, rebuttalTypeIndex, conclusionStage, thesisChoice]);

  const shuffledAnalysisStems = useMemo(() => {
    if (step?.stepType !== 'analysis' && !showArgAnalysisIdeas) return [];
    
    // Check if we are in dynamic evidence type mode
    if (selectedEvidenceType) {
        const type = selectedEvidenceType;
        const dynamicStems = [
            `This ${type} is especially valuable evidence because ___..`,
            `Trustworthy evidence like ${type} backs up the claim that placeholder_claim, owing to ___..`,
            `The strengths of ${type} are that ___. In this case, the evidence strongly supports the idea that ___..`
        ];
        return shuffle(dynamicStems);
    }

    // Attempt to find strategies from current step OR use fallback for arg check
    let strategies = step?.analysisStrategies;
    if (!strategies && showArgAnalysisIdeas && revisionSteps) {
        // Find the first analysis step in the paragraph to borrow its strategies
        const anaStep = revisionSteps.find(s => s.stepType === 'analysis' || s.id.includes('analyze'));
        strategies = anaStep?.analysisStrategies;
    }

    const strategy = strategies?.find(s => s.purpose.includes(selectedAnalysisStrategy || ""));
    const sub = strategy?.subStrategies[currentSubStrategyIndex];
    if (!sub) return [];
    return shuffle(sub.stems);
  }, [step, selectedAnalysisStrategy, currentSubStrategyIndex, selectedEvidenceType, showArgAnalysisIdeas, revisionSteps]);

  const shuffledFlowTransitions = useMemo(() => {
    if (handwriteFlowCategory === null) return [];
    const cat = flowCheckQuestions[handwriteFlowCategory];
    return shuffle(cat.transitions);
  }, [handwriteFlowCategory]);

  useEffect(() => {
      if (!onHighlightRanges) return;
      if (step?.id === 'spaces_check' && writingMode === 'type') {
          const spaceIndices = findMissingSpaceIndices(draftText);
          if (spaceIndices.length > 0) {
              onHighlightRanges(spaceIndices.map(i => ({...i, type: 'yellow-highlight'})), 'yellow-highlight');
          } else {
              onHighlightRanges(null);
          }
      } else if (step?.id === 'repetition_check' && writingMode === 'type' && repetitionMode === 'scanned' && repetitionWords.length > 0) {
          const matches = findRepeatedWords(draftText);
          const currentWord = repetitionWords[currentRepetitionWordIndex];
          const match = matches.find(m => m.word === currentWord);
          if (match) {
              onHighlightRanges(match.indices.map(i => ({...i, type: 'yellow-highlight'})), 'yellow-highlight');
          } else {
              onHighlightRanges(null);
          }
      } else if (step?.id === 'capitalization_check' && writingMode === 'type') {
          const capIndices = findCapitalizationIndices(draftText);
          if (capIndices.length > 0) {
              onHighlightRanges(capIndices.map(i => ({...i, type: 'yellow-highlight'})), 'yellow-highlight');
          } else {
              onHighlightRanges(null);
          }
      } else {
          onHighlightRanges(null);
      }
  }, [step?.id, repetitionMode, currentRepetitionWordIndex, repetitionWords, draftText, writingMode, onHighlightRanges, refreshTrigger]);

  useEffect(() => {
    setTextAtStepStart(draftText);
    setSuggestionMode('ask');
    setCurrentSuggestionIndex(0);
    setAnalysisMode('select');
    setSelectedEvidenceType(null);
    setConclusionStage('transition');
    setHandwriteFlowCategory(null);
    setShowSkipWarning(false);
    setHookTypeIndex(null);
    setRebuttalTypeIndex(null);
    setThesisChoice(null);
    
    // Automatic logic for argumentative check start
    if (step?.id === 'argumentative_check' && writingMode === 'type') {
        const sentences = getSentences(draftText);
        const broken = findBrokenQuoteIndices(sentences);
        if (broken.length > 0) {
            setArgBrokenQuoteResults(broken);
            setArgCheckStage('mandatory_broken');
            setArgSubStepIndex(0);
        } else {
            const nested = findNestedDoubleQuoteIndices(sentences);
            if (nested.length > 0) {
                setArgNestedQuoteIndices(nested);
                setArgCheckStage('mandatory_nested');
                setArgSubStepIndex(0);
            } else {
                setArgCheckStage('ask_help');
            }
        }
    } else {
        setArgCheckStage('mandatory_broken');
    }

    setArgSentenceIndex(0);
    setArgSubStepIndex(0);
    setArgIsCheckingCurrentSentence(false);
    setArgWarningType(null);
    setArgLastSentenceHadQuote(false);
    setShowArgAnalysisPrompt(false);
    setShowArgAnalysisIdeas(false);
    setShowArgSkipConfirm(false);
    setFlowCheckMode('ask');
    setFlowSentenceIndex(0);
    setFlowCategoryPairIndex(0);
    setFlowTransitionPageIndex(0);
    setRepetitionHelp('ask');
    setRepetitionMode('ask_help');
    setShowPunctuationMessage(false);
    setExpandedGroup(null);
    onHighlightSentence(null);
    setCheckedRevisionIndices(new Set());
    setRevisionBatchStart(0);
    if (onFlowBlankIndexChange) onFlowBlankIndexChange(null);
  }, [step?.id, writingMode, onHighlightSentence, onFlowBlankIndexChange, draftText]);

  useEffect(() => {
    setShowPunctuationMessage(false);
  }, [draftText]);

  useEffect(() => {
    if (step?.instruction) prefetch(step.instruction);
  }, [step?.id, step?.instruction]);

  const currentInstruction = useMemo(() => {
      if (!step && isRevisionMode) return "Do you need help revising one of these parts?";
      
      if (isRevisionMode && step?.revisionQuestions && step.revisionQuestions.length > 0) {
          return "Check your work against this checklist:";
      }

      if (step?.id === 'restate_claim') {
          if (conclusionStage === 'transition') return "Let's start your conclusion. First, pick a transition.";
          return "Now, restate your claim in a new way. Try not to use the exact same wording as your thesis statement.";
      }
      if (writingMode === 'handwrite') {
          if (step?.id === 'spaces_check') return "Add a space AFTER each of the highlighted marks.";
          if (step?.id === 'capitalization_check') return "Check that you capitalized the first letter of every sentence, after these punctuation marks:\n.\n!\n?\n.)\n!)\n?)";
          if (step?.id === 'flow_check') return "Look at one sentence at a time. Do you need to add a transition after the arrow to help the yellow sentence connect to the sentence before it?";
          if (step?.id === 'repetition_check') return "Look for words you've used too many times in your notebook. If you find any, try using a different word or changing how the sentence is written.";
          if (step?.id === 'argumentative_check') return "Check your paper for quotation marks. You need them before AND after every quote. Also, make sure you wrote down where each quote came from.";
      }
      if (step?.id === 'spaces_check' && writingMode === 'type') {
          const issues = findMissingSpaceIndices(draftText);
          if (issues.length === 0) return "Good work! You have spaces after punctuation.";
          return "Add a space AFTER each of the highlighted marks.";
      }
      if (step?.id === 'capitalization_check' && writingMode === 'type') {
          return "Check the highlighted letters. Does every sentence start with a capital letter?";
      }
      if (step?.id === 'argumentative_check' && writingMode === 'type') {
          if (argCheckStage === 'mandatory_broken') return "Something is weird here. Are you missing a quotation mark, or did you add an extra one by mistake? Check the yellow and blue sentences.";
          if (argCheckStage === 'mandatory_nested') return "Did you know that quotes within a quote use single quotation marks? Do you need to update the yellow sentence?";
          if (argCheckStage === 'ask_help') return "Do you want help with checking quotation marks and citations?";
          if (argWarningType === 'topic') return "Usually, writers don't put quotes in the first sentence of a paragraph. It should be a general statement of the paragraph's topic. Do you want to split up the yellow sentence to remove the detail from the topic sentence?";
          if (argWarningType === 'ending') return "Usually, writers do not end a paragraph with a quote. Do you need tips to analyze this quote in the yellow sentence and add a conclusion sentence?";
          if (showArgAnalysisPrompt) return "It's usually best to analyze each quote in a new sentence before you add a second quote. Do you want to see analysis ideas?";
          if (showArgAnalysisIdeas) return "Choose an analysis strategy to explain your evidence:";
          if (argIsCheckingCurrentSentence) return "Check the yellow sentence for quotation marks and a citation!";
          const sentences = getSentences(draftText);
          if (argSentenceIndex >= sentences.length) return "Great job checking your work!";
          return "Does the yellow sentence include words copied from a text?";
      }
      if (step?.id === 'flow_check' && writingMode === 'type') {
          if (flowCheckMode === 'ask') return "Look for the arrow. Do you need to add a transition after the arrow to help the yellow sentence connect to the sentence before it?";
          const sentences = getSentences(draftText);
          if (flowSentenceIndex >= sentences.length) return "Nice work! You have double-checked the flow of every sentence.";
          return `Do you need to add a transition after the arrow to help the yellow sentence connect to the sentence before it?`;
      }
      if (step?.id === 'repetition_check' && writingMode === 'type') {
          if (repetitionMode === 'ask_help') return "Do you want help checking for repeated words and phrases?";
          if (repetitionMode !== 'done' && repetitionWords.length > 0) {
            const currentItem = repetitionWords[currentRepetitionWordIndex];
            const isPhrase = currentItem.includes(' ');
            const type = isPhrase ? 'phrase' : 'word';
            if (repetitionHelp === 'show') return "Try to use different words or change the sentence structure to avoid repetition.";
            return `I found the ${type} "${currentItem}" repeated in the yellow areas. Repetition can be a great tool for rhythm or showing importance, but when it wasn't done on purpose, repetition might make the writing less interesting. Do you want help rewording?`;
          }
      }
      return step?.instruction || "";
  }, [step, isRevisionMode, repetitionMode, repetitionWords, currentRepetitionWordIndex, writingMode, argCheckStage, argSentenceIndex, argIsCheckingCurrentSentence, argWarningType, draftText, flowCheckMode, flowSentenceIndex, repetitionHelp, conclusionStage, showArgAnalysisPrompt, showArgAnalysisIdeas, paragraphTitle]);

  useEffect(() => {
     if (autoAudio && currentInstruction && !isCheckingFlow) {
         speak(currentInstruction);
     }
  }, [currentInstruction, step?.id, autoAudio, isCheckingFlow]);

  useEffect(() => {
      if (step?.id === 'argumentative_check' && writingMode === 'type') {
          if (argCheckStage === 'sentences') {
              onHighlightSentence(argSentenceIndex);
          } else if (argCheckStage === 'mandatory_broken') {
              const res = argBrokenQuoteResults[argSubStepIndex];
              if (res) onHighlightSentence({ yellow: [res.index], blue: res.context });
          } else if (argCheckStage === 'mandatory_nested') {
              onHighlightSentence(argNestedQuoteIndices[argSubStepIndex]);
          }
      } else if (step?.id === 'flow_check' && writingMode === 'type' && flowCheckMode === 'help') {
          onHighlightSentence(flowSentenceIndex);
          if (onFlowBlankIndexChange) onFlowBlankIndexChange(flowSentenceIndex);
      }
  }, [step?.id, argCheckStage, argSentenceIndex, argSubStepIndex, argBrokenQuoteResults, argNestedQuoteIndices, flowCheckMode, flowSentenceIndex, onFlowBlankIndexChange, onHighlightSentence]);

  const isWritingStep = useMemo(() => {
    if (!step) return false;
    const nonWritingIds = ['spaces_check', 'capitalization_check', 'flow_check', 'repetition_check', 'argumentative_check', 'check_more_evidence_standard', 'check_more_evidence_counter', 'check_mixed_evidence_final', 'check_mixed_force_counter'];
    return !nonWritingIds.includes(step.id) && !step.id.includes('mixed_evidence_choice');
  }, [step]);

  const didTextChangeInThisStep = useMemo(() => {
      const current = draftText.trim();
      const start = textAtStepStart.trim();
      const currentClean = current.replace(/➜\s?/g, '');
      const startClean = start.replace(/➜\s?/g, '');
      return currentClean !== startClean && currentClean.length > 0;
  }, [draftText, textAtStepStart]);

  const isPunctuationMissing = useMemo(() => writingMode === 'type' && isWritingStep && didTextChangeInThisStep && !checkPunctuation(draftText), [writingMode, isWritingStep, didTextChangeInThisStep, draftText]);

  const hasFinishedSentence = useMemo(() => {
      if (!didTextChangeInThisStep) return false;
      const sentences = getSentences(draftText);
      return sentences.length >= 1 && checkPunctuation(sentences[0]);
  }, [didTextChangeInThisStep, draftText]);

  const isStepSatisfied = useMemo(() => writingMode === 'type' && isWritingStep && didTextChangeInThisStep && checkPunctuation(draftText), [writingMode, isWritingStep, didTextChangeInThisStep, draftText]);
  
  const isRunOnDetected = useMemo(() => {
      if (writingMode !== 'type' || !isWritingStep || isStepSatisfied) return false;
      const finishedSentences = getSentences(draftText);
      const finishedLength = finishedSentences.join('').length;
      const currentTail = draftText.slice(finishedLength).replace(/➜\s?/g, '').trim();
      const wordCount = currentTail.split(/\s+/).filter(w => w.length > 0).length;
      return wordCount >= 26; 
  }, [writingMode, isWritingStep, isStepSatisfied, draftText]);

  const handleNextClick = () => {
    if (isPunctuationMissing) {
        setShowPunctuationMessage(!showPunctuationMessage); 
        return;
    }
    if (writingMode === 'type' && isWritingStep && !isRevisionMode && !didTextChangeInThisStep) {
      setShowSkipWarning(true);
      return;
    }
    
    // Commit count to global state before moving
    if (isRevisionMode && step?.id && onRevisionsChecked) {
        onRevisionsChecked(1); 
    }

    if (isLastStep) onFinish(); else onNextStep();
  };

  const handleBackAction = () => {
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
        if (step?.id === 'hook' && hookTypeIndex !== null) {
            setHookTypeIndex(null);
            setCurrentSuggestionIndex(0);
            return;
        }
        if (step?.stepType === 'rebuttal' && rebuttalTypeIndex !== null) {
            setRebuttalTypeIndex(null);
            setCurrentSuggestionIndex(0);
            return;
        }
        if (step?.id === 'thesis' && thesisChoice !== null) {
            setThesisChoice(null);
            setCurrentSuggestionIndex(0);
            return;
        }
        setSuggestionMode('ask');
        return;
    }

    if (step?.stepType === 'analysis') {
        if (selectedEvidenceType) { setSelectedEvidenceType(null); setAnalysisMode('evidence_type_pick'); return; }
        if (analysisMode !== 'select') { setAnalysisMode('select'); return; }
    }
    if (step?.id === 'restate_claim' && conclusionStage === 'restate') {
        setConclusionStage('transition');
        setSuggestionMode('ask');
        return;
    }
    if (step?.id === 'argumentative_check' && argCheckStage !== 'mandatory_broken' && writingMode === 'type') {
        setArgCheckStage('mandatory_broken');
        return;
    }
    if (step?.id === 'flow_check' && flowCheckMode === 'help') {
        if (flowSentenceIndex > 0) { setFlowSentenceIndex(prev => prev - 1); setFlowTransitionPageIndex(0); }
        else setFlowCheckMode('ask');
        return;
    }
    onPreviousStep();
  };

  const renderButtonContent = (label: string, onClick: () => void, extraClasses: string = "", alwaysShowAudio: boolean = false) => {
      const isLong = label.split(/\s+/).length >= 2 || alwaysShowAudio;
      return (
          <button onClick={onClick} className={`group relative flex items-center justify-between gap-3 text-left transition-all ${extraClasses}`}>
              <span className="flex-grow">{label}</span>
              {isLong && (
                  <button onClick={(e) => { e.stopPropagation(); handleAudioToggle(label); }} className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${playingText === label ? 'bg-indigo-200 text-indigo-800' : 'text-indigo-400 group-hover:text-indigo-600 group-hover:bg-indigo-50'}`}>
                      <SpeakerWaveIcon className="w-4 h-4" />
                  </button>
              )}
          </button>
      );
  };

  const handleAudioToggle = (textToPlay: string) => {
    if (playingText === textToPlay) stopSpeech();
    else speak(textToPlay);
  };

  const handleArgSentenceYes = () => {
      const sentences = getSentences(draftText);
      const isFirst = argSentenceIndex === 0;
      const isLast = argSentenceIndex === sentences.length - 1;
      const isNotIntro = !paragraphTitle.toLowerCase().includes('introduction');
      
      if (isFirst && isNotIntro) {
          setArgWarningType('topic');
      } else if (isLast) {
          setArgWarningType('ending');
      } else {
          if (argLastSentenceHadQuote) {
              setShowArgAnalysisPrompt(true);
          } else {
              setArgLastSentenceHadQuote(true);
              setArgIsCheckingCurrentSentence(true);
          }
      }
  };

  const handleArgSentenceNo = () => {
      setArgLastSentenceHadQuote(false);
      setArgSentenceIndex(prev => prev + 1);
  };

  const jumpToStep = (typeToFind: string) => {
      if (revisionSteps && onRevisionStepSelect) {
          const idx = revisionSteps.findIndex(s => s.id.includes(typeToFind) || s.stepType === typeToFind);
          if (idx !== -1) {
              setArgWarningType(null);
              onRevisionStepSelect(idx);
          }
      }
  };

  const handleEvidenceTypeSelect = (typeName: string) => {
      setSelectedEvidenceType(typeName);
      setAnalysisMode('sub_strategy_show');
  };

  const toggleRevisionCheck = (idx: number) => {
    const newChecked = new Set(checkedRevisionIndices);
    if (newChecked.has(idx)) {
        newChecked.delete(idx);
    } else {
        newChecked.add(idx);
    }
    setCheckedRevisionIndices(newChecked);
  };

  const handleArgSkip = () => {
      if (showArgSkipConfirm) {
          setShowArgSkipConfirm(false);
          if (isRevisionMode && onBackToRevisionMenu) {
              onBackToRevisionMenu();
          } else {
              onNextStep();
          }
      } else {
          setShowArgSkipConfirm(true);
      }
  };

  const advanceArgCheck = () => {
      setShowArgSkipConfirm(false);
      const sentences = getSentences(draftText);
      if (argCheckStage === 'mandatory_broken') {
          if (argSubStepIndex < argBrokenQuoteResults.length - 1) {
              setArgSubStepIndex(prev => prev + 1);
          } else {
              const nested = findNestedDoubleQuoteIndices(sentences);
              if (nested.length > 0) {
                  setArgNestedQuoteIndices(nested);
                  setArgCheckStage('mandatory_nested');
                  setArgSubStepIndex(0);
              } else {
                  setArgCheckStage('ask_help');
              }
          }
      } else if (argCheckStage === 'mandatory_nested') {
          if (argSubStepIndex < argNestedQuoteIndices.length - 1) {
              setArgSubStepIndex(prev => prev + 1);
          } else {
              setArgCheckStage('ask_help');
          }
      }
  };

  const renderStepContent = () => {
    if (!step && isRevisionMode && revisionSteps) {
        return renderRevisionMenu();
    }
    if (step?.id === 'spaces_check') {
        const issues = findMissingSpaceIndices(draftText);
        const hasNoIssues = issues.length === 0;
        return (
            <div className="space-y-6 animate-fadeIn">
                {hasNoIssues ? (
                    <div className="bg-green-50 p-8 rounded-3xl border-4 border-green-100 text-center shadow-inner">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8 text-green-600"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                        </div>
                        <p className="text-green-800 font-black text-2xl leading-tight">Good work! You have spaces after punctuation.</p>
                    </div>
                ) : (
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                        <div className="flex flex-col gap-2">
                            <span className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em] mb-1">Example Correct</span>
                            <p className="text-green-700 font-bold bg-green-50 p-4 rounded-xl border border-green-100 leading-relaxed text-lg">
                                Look at this sentence. It has a space after the period.
                            </p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <span className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] mb-1">Example Incorrect</span>
                            <p className="text-red-700 font-bold bg-red-50 p-4 rounded-xl border border-red-100 leading-relaxed text-lg">
                                Look at this sentence.It does not have a space after the period. Oops!
                            </p>
                        </div>
                    </div>
                )}
                <div className="flex flex-col gap-3">
                    <button onClick={onNextStep} className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">Finished checking spaces</button>
                </div>
            </div>
        );
    }
    if (step?.id === 'capitalization_check') {
        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4 text-center">
                     <p className="text-slate-600 font-bold text-lg">Look at the yellow boxes in your draft. Is each one a capital letter?</p>
                </div>
                <div className="flex flex-col gap-3">
                    <button onClick={onNextStep} className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">Finished checking capitalization</button>
                </div>
            </div>
        );
    }
    if (step?.id === 'argumentative_check') {
        return renderArgumentativeCheck();
    }
    if (step?.id === 'flow_check') {
        return renderFlowCheck();
    }
    if (step?.id === 'repetition_check') {
        return renderRepetitionCheck();
    }
    if (isRevisionMode && step?.revisionQuestions && step.revisionQuestions.length > 0) {
        return renderRevisionQuestions();
    }
    if (step?.id.includes('mixed_evidence_choice') || step?.id === 'check_mixed_evidence_final' || step?.id === 'check_mixed_force_counter' || step?.isCheckMoreEvidenceStep) {
        return renderSelectionStep();
    }
    return renderStemsOrStrategies();
  };

  const renderRevisionMenu = () => {
        const isIntro = paragraphTitle.toLowerCase().includes('introduction');
        const isConclusion = paragraphTitle.toLowerCase().includes('conclusion');
        
        const sentences = getSentences(draftText);
        const arrowIdx = sentences.findIndex(s => s.includes('➜'));
        let endOfPara = arrowIdx;
        if (arrowIdx !== -1) {
            while (endOfPara < sentences.length - 1) {
                const nextS = sentences[endOfPara + 1];
                if (nextS.startsWith('\n\n') || nextS.startsWith('\r\n\r\n')) break;
                endOfPara++;
            }
        }
        
        const sentencesInRange = arrowIdx !== -1 ? sentences.slice(arrowIdx + 1, endOfPara) : [];
        const evidenceCount = sentencesInRange.filter(s => isEvidenceSentence(s)).length;

        interface RevisionGroup {
            label: string;
            id: string;
            subParts: { label: string; index: number }[];
        }

        let groups: RevisionGroup[] = [];
        if (isIntro) {
            groups = [
                { label: "Hook", id: "hook", subParts: [{ label: "Hook sentence", index: 0 }] },
                { label: "Bridge", id: "bridge", subParts: [
                    { label: "Background info", index: 1 },
                    { label: "Sum up the debate", index: 2 },
                    { label: "Introduce counterargument", index: 3 }
                ]},
                { label: "Thesis Statement", id: "thesis", subParts: [{ label: "Main thesis", index: 4 }] }
            ];
        } else if (isConclusion) {
            groups = [
                { label: "Restated Thesis", id: "thesis", subParts: [{ label: "Restate claim", index: 0 }] },
                { label: "Restate Reasons", id: "reasons", subParts: [{ label: "Summarize points", index: 1 }] },
                { label: "End with a Bang", id: "zinger", subParts: [{ label: "Final thought", index: 2 }] }
            ];
        } else {
            const evIndices = (revisionSteps || []).map((s, i) => s.id.includes('evidence') ? i : -1).filter(i => i !== -1);
            const anaIndices = (revisionSteps || []).map((s, i) => (s.stepType === 'analysis' || s.stepType === 'rebuttal') ? i : -1).filter(i => i !== -1);
            const conclIdx = (revisionSteps || []).findIndex(s => s.stepType === 'conclusion');

            const evidenceParts = evIndices.map((idx, i) => ({ label: `Evidence ${i+1}`, index: idx }));
            if (evidenceCount >= 4) {
                 evidenceParts.push({ label: `Evidence 4`, index: evIndices[evIndices.length - 1] });
            }

            groups = [
                { label: "Topic Sentence", id: "topic", subParts: [{ label: "Topic intro", index: 0 }] },
                { label: "Introduce Evidence", id: "evidence", subParts: evidenceParts },
                { label: "Analyze / Rebut", id: "analysis", subParts: anaIndices.map((idx, i) => {
                    const label = (revisionSteps || [])[idx].stepType === 'rebuttal' ? `Rebuttal ${i+1}` : `Analysis ${i+1}`;
                    return { label, index: idx };
                }) },
                { label: "Concluding Sentence", id: "conclusion", subParts: [{ label: "Closing thought", index: conclIdx !== -1 ? conclIdx : 6 }] }
            ];
        }

        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-3">
                    {groups.map((group) => {
                        const isExpanded = expandedGroup === group.id;
                        const hasMultiple = group.subParts.length > 1;

                        if (!hasMultiple) {
                            const sub = group.subParts[0];
                            return (
                                <button 
                                    key={group.id}
                                    onClick={() => onRevisionStepSelect?.(sub.index)}
                                    className="w-full text-left p-5 font-black text-indigo-700 bg-white border-2 border-indigo-100 rounded-xl shadow-sm hover:bg-indigo-50 transition-all flex justify-between items-center group"
                                >
                                    <span className="text-xl">{group.label}</span>
                                    <ChevronDownIcon className="w-6 h-6 -rotate-90 text-indigo-300 group-hover:text-indigo-600 transition-colors" />
                                </button>
                            );
                        }

                        return (
                            <div key={group.id} className="border-2 border-indigo-100 rounded-xl overflow-hidden bg-white shadow-sm transition-all">
                                <button 
                                    onClick={() => setExpandedGroup(isExpanded ? null : group.id)}
                                    className={`w-full text-left p-5 font-black text-indigo-700 transition-all flex justify-between items-center group ${isExpanded ? 'bg-indigo-50 border-b border-indigo-100' : 'hover:bg-indigo-50/50'}`}
                                >
                                    <span className="text-xl">{group.label}</span>
                                    <ChevronDownIcon className={`w-6 h-6 transition-transform text-indigo-300 group-hover:text-indigo-600 ${isExpanded ? '' : '-rotate-90'}`} />
                                </button>
                                {isExpanded && (
                                    <div className="bg-white p-2 flex flex-col gap-2 animate-fadeIn">
                                        {group.subParts.map((sub, sIdx) => (
                                            <button
                                                key={sIdx}
                                                onClick={() => onRevisionStepSelect?.(sub.index)}
                                                className="w-full text-left px-4 py-3 rounded-lg text-slate-600 font-bold hover:bg-indigo-50 hover:text-indigo-800 transition-colors flex items-center justify-between"
                                            >
                                                <span>{sub.label}</span>
                                                <ChevronDownIcon className="w-4 h-4 -rotate-90 opacity-40" />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
  };

  const renderArgumentativeCheck = () => {
    if (writingMode === 'handwrite') {
        return <div className="space-y-6"><ArgumentativeExample onShowHelp={() => setShowArgHelpPopup(true)} /></div>;
    }
    
    if (argCheckStage === 'mandatory_broken' || argCheckStage === 'mandatory_nested') {
        const isActuallyBroken = argCheckStage === 'mandatory_broken' && argBrokenQuoteResults.length > 0;
        return (
            <div className="space-y-6 animate-fadeIn">
                {argCheckStage === 'mandatory_nested' && (
                    <div className="bg-indigo-50 p-6 rounded-xl border-2 border-indigo-100 shadow-sm text-indigo-900 mb-2">
                        <span className="font-bold text-xs uppercase tracking-widest block mb-2 opacity-60">Helpful Rule:</span>
                        <p className="text-base leading-relaxed">
                            "Quotes within a quote could get confusing. To make sure your reader does not say, 'Huh?,' use <span className="font-black underline">single</span> quotation marks for quotes inside a quote, like I just did."
                        </p>
                    </div>
                )}
                <div className="flex flex-col gap-3">
                    <button onClick={() => { advanceArgCheck(); }} className="bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md">I fixed it, next</button>
                    {!isActuallyBroken && (
                        <button onClick={handleArgSkip} className="bg-white border-2 border-slate-200 text-slate-700 py-3 rounded-lg font-bold">
                            {isRevisionMode ? "Skip to revising your writing" : "Skip"}
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (argCheckStage === 'ask_help') {
        return (
            <div className="flex flex-col gap-3">
                {renderButtonContent("Yes, help me check citations and remaining quotes", () => { 
                    setArgSentenceIndex(0);
                    setArgCheckStage('sentences');
                }, "bg-indigo-600 text-white py-4 rounded-lg font-bold justify-center shadow-md")}
                {renderButtonContent("No, I'm finished", () => { 
                    if (isRevisionMode && onBackToRevisionMenu) {
                        onBackToRevisionMenu();
                    } else {
                        onNextStep();
                    }
                }, "bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-lg font-bold justify-center shadow-sm")}
            </div>
        );
    }

    if (showArgAnalysisPrompt) {
        return (
            <div className="flex flex-col gap-3 animate-fadeIn">
                <button onClick={() => { setShowArgAnalysisIdeas(true); setShowArgAnalysisPrompt(false); setAnalysisMode('select'); }} className="bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md">Yes, show analysis ideas</button>
                <button onClick={() => { setArgLastSentenceHadQuote(true); setArgIsCheckingCurrentSentence(true); setShowArgAnalysisPrompt(false); }} className="bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-lg font-bold">No, just check citation</button>
            </div>
        );
    }
    if (showArgAnalysisIdeas) {
        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="pt-4">{renderAnalysisInteraction()}</div>
                {analysisMode === 'select' && (
                  <button onClick={() => { setArgLastSentenceHadQuote(true); setArgIsCheckingCurrentSentence(true); setShowArgAnalysisIdeas(false); }} className="w-full bg-slate-800 text-white py-4 rounded-xl font-black text-lg shadow-md mt-4">Skip Analysis: Check Citation</button>
                )}
            </div>
        );
    }
    if (argWarningType === 'topic') {
        return (
            <div className="flex flex-col gap-3">
                <button onClick={() => { setArgWarningType(null); setArgIsCheckingCurrentSentence(true); }} className="bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md">Yes, I'll split it up</button>
                <button onClick={() => { setArgWarningType(null); setArgIsCheckingCurrentSentence(true); }} className="bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-lg font-bold">No, I'll keep it as is</button>
            </div>
        );
    }
    if (argWarningType === 'ending') {
        return (
            <div className="flex flex-col gap-3">
                <button onClick={() => jumpToStep('analysis')} className="bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md">Analyze the quote</button>
                <button onClick={() => jumpToStep('conclusion')} className="bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md">Conclusion sentence</button>
                <button onClick={() => { setArgWarningType(null); setArgSentenceIndex(prev => prev + 1); }} className="bg-white border-2 border-slate-200 text-slate-700 py-3 rounded-lg font-bold">No, I did this on purpose</button>
            </div>
        );
    }
    const sentences = getSentences(draftText);
    if (argSentenceIndex >= sentences.length) {
        return (
            <button 
                onClick={() => {
                    if (isRevisionMode && onBackToRevisionMenu) onBackToRevisionMenu();
                    else onNextStep();
                }} 
                className="w-full bg-indigo-600 text-white py-4 rounded-lg font-bold"
            >
                {isRevisionMode ? "Finish Pre-Revision Checks" : "Next: Check Flow"}
            </button>
        );
    }
    if (!argIsCheckingCurrentSentence) {
        return (
            <div className="space-y-4">
                <div className="flex gap-4">
                    <button onClick={handleArgSentenceYes} className="flex-1 bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md">Yes</button>
                    <button onClick={handleArgSentenceNo} className="flex-1 bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-lg font-bold shadow-sm">No</button>
                </div>
                {argSentenceIndex > 0 && (
                    <button onClick={() => setArgSentenceIndex(prev => prev - 1)} className="w-full text-slate-400 font-bold hover:text-slate-600 text-sm mt-2">← Previous sentence</button>
                )}
            </div>
        );
    }
    return (
        <div className="space-y-6">
            <ArgumentativeExample onShowHelp={() => setShowArgHelpPopup(true)} />
            <button onClick={() => { setArgIsCheckingCurrentSentence(false); setArgSentenceIndex(prev => prev + 1); }} className="w-full bg-indigo-600 text-white py-3 rounded-lg font-bold">Next Sentence</button>
        </div>
    );
  };

  const renderFlowCheck = () => {
    if (flowCheckMode === 'ask') {
        return (
            <div className="flex flex-col gap-3">
                <button onClick={() => { setFlowCheckMode('help'); setFlowSentenceIndex(0); }} className="bg-indigo-600 text-white py-3 rounded-lg font-bold">Yes, help me check transitions</button>
                <button onClick={onNextStep} className="bg-white border-2 border-slate-200 text-slate-700 py-3 rounded-lg font-bold shadow-sm">No, I'm finished checking</button>
            </div>
        );
    }
    const sentences = getSentences(draftText);
    if (flowSentenceIndex >= sentences.length) return <button onClick={onNextStep} className="w-full bg-indigo-600 text-white py-4 rounded-lg font-bold">Next: Check Repetitiveness</button>;
    if (handwriteFlowCategory !== null) {
        const itemsPerPage = 3;
        const startIdx = flowTransitionPageIndex * itemsPerPage;
        const displayedTransitions = shuffledFlowTransitions.slice(startIdx, startIdx + itemsPerPage);
        const hasMore = shuffledFlowTransitions.length > startIdx + itemsPerPage;
        return (
            <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 space-y-4 animate-fadeIn">
                <div className="grid grid-cols-1 gap-2">
                    {displayedTransitions.map((t, i) => (
                        <div key={i} className="flex">
                            {renderButtonContent(t, () => {}, `flex-1 bg-white px-4 py-3 rounded-lg border border-indigo-200 text-indigo-700 font-bold ${fontSize === 'lg' ? 'text-xl' : fontSize === 'xl' ? 'text-2xl' : 'text-lg'}`, true)}
                        </div>
                    ))}
                </div>
                <div className="flex justify-between items-center pt-2">
                    <button onClick={() => { setHandwriteFlowCategory(null); setFlowTransitionPageIndex(0); }} className="text-indigo-600 font-bold text-sm">← Back to Options</button>
                    {hasMore ? <button onClick={() => setFlowTransitionPageIndex(prev => prev + 1)} className="bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-lg font-bold text-sm hover:bg-indigo-200">See more</button> : (flowTransitionPageIndex > 0 && <button onClick={() => setFlowTransitionPageIndex(0)} className="text-indigo-400 text-xs font-bold hover:underline">Start over list</button>)}
                </div>
                <button onClick={() => { setHandwriteFlowCategory(null); setFlowTransitionPageIndex(0); setFlowSentenceIndex(prev => prev + 1); }} className="w-full bg-indigo-600 text-white py-4 rounded-lg font-bold mt-4 shadow-md">Next Sentence</button>
            </div>
        );
    }
    const pairStart = flowCategoryPairIndex * 2;
    const currentPair = flowCheckQuestions.slice(pairStart, pairStart + 2);
    return (
        <div className="space-y-4 animate-fadeIn">
            <div className="grid grid-cols-1 gap-3">
                {currentPair.map((q, i) => {
                    const questionText = writingMode === 'handwrite' ? q.question.replace('yellow sentence', 'sentence') : q.question;
                    return (
                        <div key={i} className="flex">{renderButtonContent(questionText, () => { setHandwriteFlowCategory(pairStart + i); setFlowTransitionPageIndex(0); }, "flex-1 p-4 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 transition-all shadow-sm")}</div>
                    );
                })}
                <button onClick={() => setFlowCategoryPairIndex(prev => (prev + 1) * 2 >= flowCheckQuestions.length ? 0 : prev + 1)} className="p-3 bg-slate-100 text-slate-700 rounded-lg font-bold border border-slate-200 hover:bg-slate-200">No, neither</button>
            </div>
            <div className="flex flex-col gap-2 mt-4">
                <button onClick={() => { setFlowSentenceIndex(prev => prev + 1); setFlowTransitionPageIndex(0); }} className="w-full text-slate-500 font-bold py-2 hover:text-indigo-600 underline text-sm">Skip this sentence</button>
                {flowSentenceIndex > 0 && (
                    <button onClick={() => setFlowSentenceIndex(prev => prev - 1)} className="w-full text-slate-400 font-bold hover:text-slate-600 text-xs">← Previous sentence</button>
                )}
            </div>
        </div>
    );
  };

  const renderRepetitionCheck = () => {
    if (writingMode === 'handwrite') {
        const fsClass = fontSize === 'lg' ? 'text-xl' : fontSize === 'xl' ? 'text-2xl' : 'text-lg';
        return (
            <div className="space-y-4 animate-fadeIn">
                <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm flex flex-col items-center">
                    <p className={`text-indigo-900 font-bold mb-6 text-center ${fsClass}`}>Need help finding better words?</p>
                    <a href="https://www.thesaurus.com" target="_blank" rel="noopener noreferrer" className={`bg-indigo-50 text-indigo-700 px-8 py-4 rounded-lg font-black border-2 border-indigo-200 hover:bg-indigo-100 hover:border-indigo-400 transition-all shadow-sm ${fsClass}`}>Online Thesaurus ↗</a>
                </div>
            </div>
        );
    }
    if (repetitionMode === 'ask_help') {
         return (
            <div className="flex flex-col gap-3">
                {renderButtonContent("Yes, help me find repeats", () => {
                    const matches = findRepeatedWords(draftText);
                    const words = matches.map(m => m.word);
                    setRepetitionWords(words);
                    setCurrentRepetitionWordIndex(0);
                    setRepetitionMode(words.length > 0 ? 'scanned' : 'done');
                }, "bg-indigo-600 text-white py-4 rounded-lg font-bold justify-center shadow-md")}
                {renderButtonContent("No, I'm finished", onFinish, "bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-lg font-bold justify-center shadow-sm")}
            </div>
        );
    }
    if (repetitionMode === 'done' || repetitionWords.length === 0) {
        return <div className="text-center py-6"><p className="text-green-600 font-extrabold text-xl mb-6">No major repetition found! Good job.</p><button onClick={onFinish} className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold">Finish & Save Paragraph</button></div>;
    }
    if (repetitionHelp === 'ask') {
        return (
            <div className="flex flex-col gap-3">
                <div className="bg-indigo-50 p-4 rounded-xl text-center mb-2"><span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block mb-1">Found:</span><span className="text-2xl font-black text-indigo-900 leading-tight block">"{repetitionWords[currentRepetitionWordIndex]}"</span></div>
                <button onClick={() => setRepetitionHelp('show')} className="bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md text-lg">Yes, help me reword</button>
                <div className="flex flex-col gap-2">
                    <button onClick={() => { if (currentRepetitionWordIndex < repetitionWords.length - 1) { setCurrentRepetitionWordIndex(prev => prev + 1); setRepetitionHelp('ask'); } else setRepetitionMode('done'); }} className="bg-white border-2 border-slate-200 text-slate-700 py-3 rounded-lg font-bold shadow-sm">No, next word</button>
                    {currentRepetitionWordIndex > 0 && (
                        <button onClick={() => setCurrentRepetitionWordIndex(prev => prev - 1)} className="text-slate-400 font-bold hover:text-slate-600 text-xs">← Previous word</button>
                    )}
                </div>
            </div>
        );
    }
    const rawItem = repetitionWords[currentRepetitionWordIndex].toLowerCase();
    const isVague = VAGUE_WORDS.includes(rawItem);
    const searchWords = rawItem.split(/\s+/).filter((w, i) => {
        const firstIndex = draftText.toLowerCase().indexOf(rawItem);
        const wordIdx = firstIndex + rawItem.indexOf(w);
        return !STOP_WORDS.has(w) && !isProperNoun(w, draftText, wordIdx);
    });
    return (
        <div className="space-y-4 animate-fadeIn">
            <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm">
                {isVague ? (
                    <p className="text-indigo-900 font-medium">The word "<strong>{rawItem}</strong>" is very general. Try to be more specific. Ask yourself: <strong>WHAT</strong> or <strong>WHO</strong> do I specifically mean?</p>
                ) : (
                    <div className="space-y-4">
                         <p className="text-indigo-900 font-bold text-lg">Try to use a different word or change the sentence structure to avoid saying "<strong>{rawItem}</strong>" too often. </p>
                         <div className="pt-4 border-t border-slate-100">
                            <p className="text-slate-500 font-bold text-lg mb-3">Need ideas? Check the thesaurus for:</p>
                            <div className="flex flex-wrap gap-3">
                                {searchWords.map(sw => (
                                    <a key={sw} href={`https://www.thesaurus.com/browse/${sw}`} target="_blank" rel="noopener noreferrer" className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-black text-xl border-2 border-indigo-200 hover:bg-indigo-100 hover:border-indigo-400 transition-all shadow-sm">{sw} ↗</a>
                                ))}
                            </div>
                         </div>
                    </div>
                )}
            </div>
            <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                    <button onClick={() => { if (currentRepetitionWordIndex < repetitionWords.length - 1) { setCurrentRepetitionWordIndex(prev => prev + 1); setRepetitionHelp('ask'); } else setRepetitionMode('done'); }} className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-bold">Next Word</button>
                    <button onClick={() => { 
                        const matches = findRepeatedWords(draftText);
                        const words = matches.map(m => m.word);
                        setRepetitionWords(words);
                        if (words.length === 0) setRepetitionMode('done');
                        else { setCurrentRepetitionWordIndex(0); setRepetitionHelp('ask'); }
                    }} className="flex-1 bg-white border border-slate-300 text-slate-700 py-3 rounded-lg font-bold shadow-sm hover:bg-slate-50">Re-scan</button>
                </div>
                {currentRepetitionWordIndex > 0 && (
                    <button onClick={() => { setCurrentRepetitionWordIndex(prev => prev - 1); setRepetitionHelp('ask'); }} className="w-full text-slate-400 font-bold hover:text-slate-600 text-xs text-center">← Previous word</button>
                )}
            </div>
        </div>
    );
  };

  const renderRevisionQuestions = () => {
    const questions = randomizedQuestions;
    const calculateBatchSize = (start: number) => {
        if (start >= questions.length) return 0;
        let count = 0;
        let totalLen = 0;
        const maxLen = 220; 
        const maxItems = 3;

        for (let i = start; i < questions.length && count < maxItems; i++) {
            const qLen = questions[i].length;
            if (count > 0 && totalLen + qLen > maxLen) break;
            totalLen += qLen;
            count++;
        }
        return count || 1;
    };

    const batchSize = calculateBatchSize(revisionBatchStart);
    const visibleQuestions = questions.slice(revisionBatchStart, revisionBatchStart + batchSize);
    const hasMore = revisionBatchStart + batchSize < questions.length;

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-100 shadow-sm relative overflow-hidden">
                <h4 className="text-amber-900 font-black text-xs uppercase tracking-[0.2em] mb-4 flex items-center gap-2"><span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />Revision Checklist</h4>
                <ul className="space-y-4">
                    {visibleQuestions.map((q, localIdx) => {
                        const globalIdx = revisionBatchStart + localIdx;
                        return (
                            <li key={globalIdx} className="flex gap-3 items-start group">
                                <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center mt-1">
                                    <input 
                                        type="checkbox" 
                                        checked={checkedRevisionIndices.has(globalIdx)} 
                                        onChange={() => toggleRevisionCheck(globalIdx)} 
                                        className="w-5 h-5 rounded border-amber-300 text-amber-600 focus:ring-amber-500 cursor-pointer transition-all"
                                    />
                                </div>
                                <button onClick={() => handleAudioToggle(q)} className="mt-1 p-1 rounded-full text-amber-400 hover:text-amber-600 hover:bg-amber-100 transition-colors flex-shrink-0"><SpeakerWaveIcon className="w-4 h-4" /></button>
                                <span 
                                    onClick={() => toggleRevisionCheck(globalIdx)}
                                    className={`text-amber-900 font-bold text-lg leading-tight transition-all cursor-pointer select-none ${checkedRevisionIndices.has(globalIdx) ? 'opacity-40 line-through' : 'group-hover:translate-x-1'}`}
                                >
                                    {q}
                                </span>
                            </li>
                        );
                    })}
                </ul>
                {hasMore && (
                    <button 
                        onClick={() => { setRevisionBatchStart(revisionBatchStart + batchSize); stopSpeech(); }}
                        className="mt-6 w-full py-2.5 bg-amber-600 text-white rounded-lg font-black text-xs uppercase tracking-widest hover:bg-amber-700 transition-all shadow-md border border-amber-700 animate-pulse active:scale-95 flex items-center justify-center gap-2"
                    >
                        See More Questions
                        <ChevronDownIcon className="w-3 h-3 -rotate-90" />
                    </button>
                )}
            </div>
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-3 relative">
                <button onClick={() => setSuggestionMode(suggestionMode === 'show' ? 'hide' : 'show')} className={`w-full py-4 rounded-xl font-black text-lg transition-all shadow-sm flex items-center justify-center gap-2 ${suggestionMode === 'show' ? 'bg-indigo-100 text-indigo-800 border-2 border-indigo-200' : 'bg-white text-indigo-600 border-2 border-indigo-100 hover:bg-indigo-50'}`}>
                    {suggestionMode === 'show' ? "Close Ideas" : "Show Sentence Starters"}
                    <ChevronDownIcon className={`w-5 h-5 transition-transform ${suggestionMode === 'show' ? 'rotate-180' : ''}`} />
                </button>
                {onBackToRevisionMenu && (
                    <button 
                        onClick={() => { stopSpeech(); onBackToRevisionMenu(); }} 
                        className="w-full py-3 bg-white border border-slate-200 text-slate-500 rounded-xl font-bold hover:bg-slate-50 transition-colors text-sm"
                    >
                        Revise a different part
                    </button>
                )}
            </div>
            {suggestionMode === 'show' && <div className="animate-fadeIn space-y-4 mt-4">{renderStemsOrStrategies()}</div>}
        </div>
    );
  };

  const renderSelectionStep = () => {
    if (step?.id.includes('mixed_evidence_choice')) {
        return (
            <div className="space-y-4">
                <p className="font-bold text-slate-800">What do you want to add next?</p>
                <div className="grid grid-cols-1 gap-4">
                    <button onClick={() => onMixedEvidenceChoice?.('standard')} className="p-6 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 transition-all text-left shadow-sm"><span className="block font-bold text-indigo-700 text-lg">My Side</span><span className="text-sm text-slate-600">Add a reason or evidence for your argument.</span></button>
                    <button onClick={() => onMixedEvidenceChoice?.('counter')} className="p-6 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 transition-all text-left shadow-sm"><span className="block font-bold text-indigo-700 text-lg">The Other Side</span><span className="text-sm text-slate-600">Add a counterargument and then your rebuttal.</span></button>
                </div>
            </div>
        );
    }
    if (step?.id === 'check_mixed_evidence_final') {
        return (
            <div className="space-y-4">
                <p className="font-bold text-slate-800">Do you want to add another piece of evidence?</p>
                <div className="flex gap-4">
                    <button onClick={() => onMixedEvidenceChoice?.('standard')} className="flex-1 bg-indigo-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-indigo-700 shadow-md">Yes</button>
                    <button onClick={() => onMixedEvidenceFinished?.()} className="flex-1 bg-white border-2 border-slate-300 text-slate-700 py-4 rounded-lg font-bold text-lg hover:bg-slate-50 shadow-sm">No, Finish Paragraph</button>
                </div>
            </div>
        );
    }
    if (step?.id === 'check_mixed_force_counter') {
        return (
            <div className="space-y-4">
                <p className="font-bold text-slate-800">Wait! You haven't included a counterargument yet. Do you want to add one now to strengthen your essay?</p>
                <div className="flex gap-4">
                    <button onClick={() => onForceCounterDecision?.(true)} className="flex-1 bg-indigo-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-indigo-700 shadow-md">Yes, Add Counterargument</button>
                    <button onClick={() => onForceCounterDecision?.(false)} className="flex-1 bg-white border-2 border-slate-200 text-slate-700 py-4 rounded-lg font-bold text-lg hover:bg-slate-50 shadow-sm">No, Skip It</button>
                </div>
            </div>
        );
    }
    if (step?.isCheckMoreEvidenceStep) {
        return (
            <div className="space-y-4">
                <p className="font-bold text-slate-800">Do you want to add more evidence?</p>
                <div className="flex gap-4">
                    <button onClick={() => onAddMoreEvidence?.(step.moreEvidenceType!)} className="flex-1 bg-indigo-600 text-white py-4 rounded-lg font-bold text-lg shadow-md hover:bg-indigo-700">Yes, add more</button>
                    <button onClick={onNextStep} className="flex-1 bg-white border-2 border-slate-300 text-slate-700 py-4 rounded-lg font-bold text-lg hover:bg-slate-50 shadow-sm">No, continue</button>
                </div>
            </div>
        );
    }
    return null;
  };

  const renderStemsOrStrategies = () => {
    if (step?.stepType === 'analysis') {
        return renderAnalysisInteraction();
    }
    if (suggestionMode === 'ask' && step?.suggestions && step.suggestions.length > 0) {
        return (
            <div className="flex flex-col gap-3">
                <button onClick={() => setSuggestionMode('show')} className="w-full bg-indigo-600 text-white py-4 rounded-lg font-bold shadow-md text-lg">Give me ideas</button>
                <button onClick={() => setSuggestionMode('hide')} className="w-full bg-white border border-slate-300 text-slate-700 py-3 rounded-lg font-bold shadow-sm hover:bg-slate-50 transition-colors">I'll write it myself</button>
            </div>
        );
    }
    if (suggestionMode === 'show') {
        if (step?.id === 'thesis' && thesisChoice === null) {
            return (
                <div className="space-y-4 animate-fadeIn">
                    <p className="font-bold text-slate-800 text-lg">Does your claim agree or disagree with the last sentence you wrote?</p>
                    <div className="flex gap-4">
                        <button onClick={() => setThesisChoice('agree')} className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 shadow-md transition-all active:scale-95">Agree</button>
                        <button onClick={() => setThesisChoice('disagree')} className="flex-1 bg-white border-2 border-indigo-600 text-indigo-600 py-4 rounded-xl font-bold text-lg hover:bg-indigo-50 shadow-sm transition-all active:scale-95">Disagree</button>
                    </div>
                </div>
            );
        }
        if (step?.id === 'hook' && hookTypeIndex === null) {
            return (
                <div className="grid grid-cols-1 gap-2">
                    {(step.suggestions || []).map((group, i) => (
                        <div key={i} className="flex">{renderButtonContent(group.purpose, () => { setHookTypeIndex(i); setCurrentSuggestionIndex(0); }, `flex-1 p-4 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 shadow-sm ${fontSize === 'lg' ? 'text-xl' : fontSize === 'xl' ? 'text-2xl' : 'text-lg'}`)}</div>
                    ))}
                </div>
            );
        }
        if (step?.stepType === 'rebuttal' && rebuttalTypeIndex === null) {
             return (
                <div className="grid grid-cols-1 gap-2">
                    {(step.suggestions || []).map((group, i) => (
                        <div key={i} className="flex">{renderButtonContent(group.purpose, () => { setRebuttalTypeIndex(i); setCurrentSuggestionIndex(0); }, `flex-1 p-4 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 shadow-sm ${fontSize === 'lg' ? 'text-xl' : fontSize === 'xl' ? 'text-2xl' : 'text-lg'}`)}</div>
                    ))}
                </div>
            );
        }
        if (flatSuggestions[currentSuggestionIndex]) {
            const hasMultiple = flatSuggestions.length > 1;
            const currentItem = flatSuggestions[currentSuggestionIndex];
            return (
                <div className="space-y-4 animate-fadeIn">
                    <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm relative">
                        <button onClick={() => setShowHelpPopup(true)} className="absolute -top-4 -left-4 text-indigo-600 hover:text-indigo-800 bg-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-indigo-100 shadow-md transition-all font-black text-xl z-10" title="Help">?</button>
                        <TextAsImage text={typeof currentItem === 'string' ? currentItem : (currentItem as any).stem} fontSize={fontSize} />
                    </div>
                    <div className="flex gap-2">
                        {hasMultiple && <button onClick={() => setCurrentSuggestionIndex(prev => (prev + 1) % flatSuggestions.length)} className="flex-1 bg-indigo-50 text-indigo-700 py-3 rounded-lg font-bold hover:bg-indigo-100 transition-colors border border-indigo-200">New Idea</button>}
                        {conclusionStage === 'transition' && step?.stepType === 'conclusion' && <button onClick={() => { setConclusionStage('restate'); setSuggestionMode('ask'); setCurrentSuggestionIndex(0); }} className="flex-1 bg-slate-800 text-white py-3 rounded-lg font-bold hover:bg-slate-900 transition-colors">{step.id === 'restate_claim' ? "Ready to restate my claim" : "I picked one, Next"}</button>}
                        {conclusionStage === 'restate' && step?.stepType === 'conclusion' && <button onClick={() => { setSuggestionMode('ask'); }} className="flex-1 bg-white border border-slate-300 py-3 rounded-lg font-bold text-slate-600 hover:bg-slate-50">Back to Idea selection</button>}
                        {(step?.id === 'thesis' || step?.id === 'hook' || step?.stepType === 'rebuttal') && <button onClick={() => { if (step.id === 'thesis') setThesisChoice(null); else if (step.id === 'hook') setHookTypeIndex(null); else setRebuttalTypeIndex(null); }} className="flex-1 bg-white border border-slate-300 py-3 rounded-lg font-bold text-slate-600 hover:bg-slate-50 shadow-sm">Back</button>}
                    </div>
                </div>
            );
        }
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
        return (
            <div className="grid grid-cols-1 gap-3">
                {(strategies || []).map(strat => {
                    const shortPurpose = strat.purpose.split(':')[0];
                    return (
                        <div key={strat.purpose} className="flex">
                            {renderButtonContent(shortPurpose, () => { 
                                setSelectedAnalysisStrategy(strat.purpose); 
                                setAnalysisMode('sub_strategy_ask');
                            }, `flex-1 p-4 bg-white border-2 border-indigo-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 font-bold text-indigo-700 shadow-sm ${fontSize === 'lg' ? 'text-xl' : fontSize === 'xl' ? 'text-2xl' : 'text-lg'}`)}
                        </div>
                    );
                })}
            </div>
        );
    }
    if (analysisMode === 'evidence_type_pick') {
        return (
            <div className="space-y-4 animate-fadeIn">
                <p className="font-black text-indigo-900 text-lg uppercase tracking-tight">Pick a type of evidence:</p>
                <div className="grid grid-cols-1 gap-3">
                    {evidenceTypes.map((type, i) => (
                        <div key={i} className="relative group/type">
                            <button
                                onClick={() => handleEvidenceTypeSelect(type.name)}
                                onMouseEnter={() => type.definition && activeButtonTooltipSet(type.name)}
                                onMouseLeave={() => activeButtonTooltipSet(null)}
                                className="w-full text-left p-4 bg-white border-2 border-slate-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-all flex flex-col gap-1 shadow-sm"
                            >
                                <div className="flex justify-between items-center">
                                    <span className="font-black text-indigo-700 capitalize text-lg">{type.name}</span>
                                    {type.definition && (
                                        <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-full cursor-help">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" /></svg>
                                        </div>
                                    )}
                                </div>
                                <span className="text-base font-bold text-slate-400">look for: <span className="text-slate-600">{type.hint}</span></span>
                            </button>
                            {activeButtonTooltip === type.name && type.definition && (
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 bg-slate-800 text-white text-sm p-4 rounded-xl shadow-2xl z-[150] animate-fadeIn pointer-events-none text-center font-bold border-2 border-slate-700">
                                    {type.definition}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-[10px] border-transparent border-t-slate-800" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <button onClick={() => setAnalysisMode('sub_strategy_ask')} className="text-indigo-600 text-sm font-bold pt-2 flex items-center gap-1"><ChevronDownIcon className="w-4 h-4 rotate-90" /> Back to options</button>
            </div>
        );
    }
    const strategy = strategies?.find(s => s.purpose === selectedAnalysisStrategy);
    if (!strategy) return <button onClick={() => setAnalysisMode('select')} className="w-full p-4 bg-slate-100 rounded-xl font-bold">Pick an Analysis Type</button>;
    if (analysisMode === 'sub_strategy_ask') {
        return (
            <div className="space-y-4">
                <p className="font-bold text-slate-800">Choose how to {strategy.purpose.split(':')[0].toLowerCase()}:</p>
                <div className="grid grid-cols-1 gap-2">
                    {strategy.subStrategies.map((sub, i) => (
                        <div key={i} className="flex">{renderButtonContent(sub.name, () => { setCurrentSubStrategyIndex(i); setCurrentSuggestionIndex(0); if (sub.isEvidenceTypePicker) setAnalysisMode('evidence_type_pick'); else setAnalysisMode('sub_strategy_show'); }, `flex-1 p-3 bg-white border border-slate-300 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 font-medium text-slate-700 shadow-sm ${fontSize === 'lg' ? 'text-xl' : fontSize === 'xl' ? 'text-2xl' : 'text-lg'}`)}</div>
                    ))}
                </div>
                <button onClick={() => setAnalysisMode('select')} className="text-indigo-600 text-sm font-bold pt-2">← Back to Options</button>
            </div>
        );
    }
    if (analysisMode === 'sub_strategy_show') {
        const currentStem = shuffledAnalysisStems[currentSuggestionIndex];
        const hasMultiple = (shuffledAnalysisStems || []).length > 1;
        return (
            <div className="space-y-4 animate-fadeIn">
                <div className="bg-white p-6 rounded-xl border-2 border-indigo-100 shadow-sm relative">
                    <button onClick={() => setShowHelpPopup(true)} className="absolute -top-4 -left-4 text-indigo-600 hover:text-indigo-800 bg-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-indigo-100 shadow-md transition-all font-black text-xl z-10" title="Help">?</button>
                    {currentStem && <TextAsImage text={currentStem} fontSize={fontSize} />}
                </div>
                <div className="flex gap-2">
                    {hasMultiple && <button onClick={() => setCurrentSuggestionIndex(prev => (prev + 1) % shuffledAnalysisStems.length)} className="flex-1 bg-indigo-50 text-indigo-700 py-3 rounded-lg font-bold border border-indigo-200 hover:bg-indigo-100">New Idea</button>}
                    <button onClick={() => { if (selectedEvidenceType) { setSelectedEvidenceType(null); setAnalysisMode('evidence_type_pick'); } else { setAnalysisMode('sub_strategy_ask'); } }} className="flex-1 bg-white border border-slate-300 py-3 rounded-lg font-bold text-slate-600 hover:bg-slate-50 shadow-sm">{selectedEvidenceType ? "Different Evidence Type" : "Different Strategy"}</button>
                </div>
            </div>
        );
    }
    return null;
  };

  const getSkipLabel = () => {
    if (step?.id === 'spaces_check') return "Skip to Capitalization Check";
    if (step?.id === 'capitalization_check') return "Skip to Quotation/Citation Check";
    if (step?.id === 'argumentative_check') {
        const isActuallyBroken = argCheckStage === 'mandatory_broken' && argBrokenQuoteResults.length > 0;
        return isActuallyBroken ? null : (isRevisionMode ? "Skip to revising your writing" : "Skip to Flow Check");
    }
    if (step?.id === 'flow_check') return "Skip to Repetition Check";
    if (step?.id === 'repetition_check') return "Skip to End";
    return null;
  };

  const handleSkipAction = () => {
      if (step?.id === 'argumentative_check' && isRevisionMode) {
          if (onBackToRevisionMenu) onBackToRevisionMenu();
      } else if (step?.id === 'repetition_check') {
          onFinish();
      } else {
          onNextStep();
      }
  };

  const isConclusionTopicStep = step?.id === 'restate_claim';
  const isConclusionRestateStage = isConclusionTopicStep && conclusionStage === 'restate';
  const isConclusionTransition = isConclusionTopicStep && conclusionStage === 'transition';

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border border-slate-200 relative overflow-hidden">
      <div className="flex-shrink-0 p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
         <h2 className="font-bold text-slate-800 text-lg pr-2">{step?.title || paragraphTitle}</h2>
         {step?.acronymLetter && <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold border border-indigo-200 shadow-sm" title={step.acronymTooltip}>{step.acronymLetter}</div>}
      </div>
      <div className="flex-grow overflow-y-auto p-6 space-y-6">
          <div className="flex gap-3">
              <button onClick={() => handleAudioToggle(currentInstruction)} className={`p-2 rounded-full transition-colors flex-shrink-0 self-start mt-1 ${playingText === currentInstruction ? "text-indigo-800 bg-indigo-100 ring-2 ring-indigo-200" : "text-indigo-600 hover:bg-indigo-50"}`}><SpeakerWaveIcon className="w-6 h-6" /></button>
              <div className={`bg-indigo-50 p-4 rounded-2xl rounded-tl-none text-indigo-900 shadow-sm flex-grow relative group whitespace-pre-wrap ${fontSize === 'lg' ? 'text-xl' : fontSize === 'xl' ? 'text-2xl' : 'text-lg'}`}>
                <TextAsImage text={currentInstruction} hideAudioIcon />
              </div>
          </div>
          <div className="mt-4">{renderStepContent()}</div>
      </div>
      <div className="flex-shrink-0 p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center gap-2">
          <button onClick={handleBackAction} className="text-slate-500 font-bold px-4 py-2 rounded hover:bg-slate-200">Back</button>
          <div className="flex items-center gap-4">
              {getSkipLabel() && (
                  <button onClick={handleSkipAction} className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-wider px-2 border-b border-transparent hover:border-indigo-600">{getSkipLabel()}</button>
              )}
              {isWritingStep && <button onClick={onJumpToChecking} className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-wider px-2">Skip to Checking Mode</button>}
          </div>
          {!isCheckingFlow && step?.id !== 'repetition_check' && step?.id !== 'argumentative_check' && step?.id !== 'flow_check' && step?.id !== 'capitalization_check' && step?.id !== 'spaces_check' && !step?.isCheckMoreEvidenceStep && (
              <div className="relative group flex-shrink-0">
                  <button 
                    onClick={handleNextClick} 
                    className={`${isPunctuationMissing ? 'bg-red-600' : 'bg-indigo-600'} ${(isStepSatisfied || (isPunctuationMissing && hasFinishedSentence)) ? 'animate-pulse shadow-[0_0_15px_rgba(79,70,229,0.4)]' : ''} text-white px-6 py-3 rounded-lg font-bold shadow-md flex items-center gap-2 transition-all hover:brightness-110`} 
                    title={isPunctuationMissing ? "Add punctuation to end the sentence: . ! ?" : ""}
                  >
                    {isLastStep ? 'Finish & Save' : 'Next'}
                  </button>
                  {isPunctuationMissing && showPunctuationMessage && (
                      <div className="absolute bottom-full right-0 mb-4 w-80 bg-red-600 text-white text-lg p-6 rounded-2xl shadow-2xl animate-bounce pointer-events-none text-center font-black z-[100] ring-4 ring-white/20">
                          {(isConclusionRestateStage || isConclusionTransition) ? "Finish writing and add punctuation to end the sentence: . ! ?" : "Add punctuation to end the sentence: . ! ?"}
                          <div className="absolute top-full right-8 border-[12px] border-transparent border-t-red-600" />
                      </div>
                  )}
                  {isRunOnDetected && <div className="absolute bottom-full right-0 mb-4 w-80 bg-amber-500 text-white text-lg p-6 rounded-2xl shadow-2xl animate-fadeIn pointer-events-none text-center font-black z-[100] ring-4 ring-white/20">Wait! This is a long sentence. Did you forget a period?<div className="absolute top-full right-8 border-[12px] border-transparent border-t-amber-500" /></div>}
              </div>
          )}
      </div>
      {showSkipWarning && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[200] p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden p-6 text-center">
                <h3 className="text-xl font-bold mb-4 text-slate-800">Did you mean to skip this step?</h3>
                <p className="text-slate-600 mb-6">You haven't changed your paragraph for this part.</p>
                <div className="flex flex-col gap-3">
                    <button onClick={() => { setShowSkipWarning(false); if (isLastStep) onFinish(); else onNextStep(); }} className="bg-slate-200 text-slate-700 py-3 rounded-lg font-bold shadow-sm">Yes, skip it</button>
                    <button onClick={() => setShowSkipWarning(false)} className="bg-indigo-600 text-white py-3 rounded-lg font-bold shadow-md">No, go back</button>
                </div>
            </div>
        </div>
      )}
      <HelpPopup isOpen={showHelpPopup} onClose={() => setShowHelpPopup(false)} />
      <ArgCheckHelpPopup isOpen={showArgHelpPopup} onClose={() => setShowArgHelpPopup(false)} />
    </div>
  );
};
export default GuidancePanel;
