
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
  suggestions?: Suggestion[];
  analysisStrategies?: AnalysisStrategy[];
  isDynamic?: boolean; // For steps that change based on user choice
  stepType?: 'standard' | 'analysis' | 'conclusion' | 'rebuttal';
  
  // New properties for TIDE acronym
  acronymLetter?: string;
  acronymTooltip?: string;
  
  // New property to identify the "Add more evidence" step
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
  name: string; // e.g. "Essay Draft - Oct 24, 2:30 PM"
  lastModified: string;
  fullText?: string; // Support for editing full essay
  parts: {
    [key in ParagraphType]?: string;
  };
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

// Deprecated old draft type for migration safety if needed
export interface Draft {
  id: number;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BodyParaOptions {
  body1: 'focus' | 'counter' | null;
  body2: 'focus' | 'counter' | null;
  body3: 'reason' | 'counter' | null;
}

export type WritingMode = 'type' | 'handwrite';

export type AppView = 'welcome' | 'outline' | 'essay';
