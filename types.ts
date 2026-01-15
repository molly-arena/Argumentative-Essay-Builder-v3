
export interface Suggestion {
  purpose: string;
  stems: {
    stem: string;
    example?: string;
    note?: string;
  }[];
}

export interface AnalysisSubStrategy {
  name: string;
  description?: string;
  stems: string[];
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

export interface ParagraphContent {
  title: string;
  initialQuestion?: {
    prompt: string;
    options: { key: string; label: string }[];
  };
  steps: Step[];
}

export type ParagraphType = 'introduction' | 'body1' | 'body2' | 'body3' | 'conclusion';

export interface EssayDraft {
  id: number;
  name: string;
  lastModified: string;
  fullText?: string;
  parts: {
    [key in ParagraphType]?: string;
  };
}

export interface RevisionStats {
  added: number;
  deleted: number;
  changed: number;
}

export interface OutlineRow {
    section: string;
    claim: string;
    evidence1: string;
    citation1: string;
    evidence2: string;
    citation2: string;
    evidence3: string;
    citation3: string;
    analysis: string;
}

export interface OutlineDraft {
  id: number;
  topic: string;
  thesis: string;
  lastModified: string;
  body3Type?: 'counter' | 'reason';
  rows: OutlineRow[];
}

export type WritingMode = 'type' | 'handwrite';
export type AppView = 'welcome' | 'outline' | 'essay';
