export interface ExamplePair {
  reference: string;
  referenceLabel: string;
  usage: string;
}

export interface Suggestion {
  purpose: string;
  title?: string;
  isEvidenceTypePicker?: boolean;
  stems?: {
    stem: string;
    example?: string | ExamplePair;
    note?: string;
  }[];
}

export interface AnalysisSubStrategy {
  name: string;
  description?: string;
  stems: {
    stem: string;
    example: string | ExamplePair;
  }[];
  isEvidenceTypePicker?: boolean;
}

export interface AnalysisStrategy {
  purpose: string;
  description: string;
  subStrategies: AnalysisSubStrategy[];
}

export interface Step {
  id: string;
  title: string;
  instruction: string;
  revisionQuestions?: string[]; // New: Specific questions for revision mode
  suggestions?: Suggestion[];
  analysisStrategies?: AnalysisStrategy[];
  isDynamic?: boolean; 
  stepType?: 'standard' | 'analysis' | 'conclusion' | 'rebuttal';
  acronymLetter?: string;
  acronymTooltip?: string;
  isCheckMoreEvidenceStep?: boolean;
  moreEvidenceType?: 'standard' | 'counter' | 'mixed_evidence_2';
}

// The prompt bar under the draft box while a student is typing a new paragraph.
// locked = the student has not yet picked "Give me ideas" or "I'll write it myself",
// idle = nothing new yet, ready = at least one new finished sentence, extra = 3 or more.
export interface NextNudge {
  level: 'locked' | 'idle' | 'ready' | 'extra';
  prompt: string;
  buttonLabel: string;
  isLastStep: boolean;
  showNext: boolean;
  warning: 'runon' | 'punctuation' | null;
}

export interface ParagraphContent {
  title: string;
  initialQuestion?: {
    prompt: string;
    options: { key: string; label: string }[];
  };
  steps: Step[];
  revisionSteps?: Step[];
}

export type ParagraphType = 'introduction' | 'body1' | 'body2' | 'body3' | 'conclusion';

export interface WritingSnapshot {
    id: string;
    timestamp: number;
    stepId: string;
    stepTitle: string;
    paragraphType: ParagraphType | null;
    draftText: string;
    wordCount: number;
    trigger: 'next' | 'save' | 'complete' | 'autosave';
}

export interface EssayDraft {
  id: number;
  name: string;
  lastModified: string;
  archived?: boolean;
  fullText?: string;
  parts: {
    [key in ParagraphType]?: string;
  };
  // Store base64 images of stats for each paragraph type
  statsImages?: {
    [key in ParagraphType]?: string;
  };
  versionHistory?: WritingSnapshot[];
}

export interface RevisionStats {
  added: number;
  deleted: number;
  changed: number;
}

export interface OutlineEvidence {
    cite: string;
    quote: string;
    isOtherSide?: boolean;
    rebuttal?: string;
}

export interface OutlineRow {
    section: string;
    type: 'standard' | 'mixed' | 'counter' | 'reason';
    topic: string;
    evidenceLines: OutlineEvidence[];
    analysis: string;
}

export interface OutlineDraft {
  id: number;
  topic: string;
  thesis: string;
  lastModified: string;
  archived?: boolean;
  rows: OutlineRow[];
  googleDocId?: string; // the Google Doc this outline is saved to, if any
}

export type WritingMode = 'type' | 'handwrite';
export type AppView = 'welcome' | 'outline' | 'essay';