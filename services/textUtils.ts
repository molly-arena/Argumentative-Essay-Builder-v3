import { RevisionStats } from '../types';

export const checkPunctuation = (text: string): boolean => {
  const paragraphs = text.split('\n').filter(p => p.trim().length > 0);
  if (paragraphs.length === 0) return true;
  
  const terminalRegex = /(\.\.\.|\?\!|\!\?|[\.\!\?])[”’"'指標\)]*$/;
  
  return paragraphs.every(para => terminalRegex.test(para.trim()));
};

export const cleanArrows = (text: string): string => text.replace(/➜\s?/g, '');

/**
 * Converts all straight quotes to curly quotes for predictable regex matching.
 */
export const normalizeQuotes = (text: string): string => {
  return text
    // Double quotes
    .replace(/(^|[\s(\[])"/g, '$1“')
    .replace(/"/g, '”')
    // Single quotes (including apostrophes)
    .replace(/(^|[\s(\[])'/g, '$1‘')
    .replace(/'/g, '’');
};

/**
 * Splits text into sentences.
 */
export const getSentences = (text: string): string[] => {
  if (!text) return [];
  const normalized = normalizeQuotes(text);
  const abbreviations = ['etc.', 'i.e.', 'e.g.', 'et al.', 'Mr.', 'Ms.', 'Mrs.', 'Mx.', 'Dr.', 'Rep.', 'Ph.D.', 'Jr.', 'Sr.', 'B.A.', 'a.m.', 'p.m.', 'U.S.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
  
  // High precision sentence splitting regex
  const regex = /([.?!][”’"'\)]*)(\s+)(?=[A-Z“‘"'])/g;
  
  let matches;
  const splitPoints: number[] = [];
  
  while ((matches = regex.exec(normalized)) !== null) {
    const punctuationIndex = matches.index;
    const endOfMatch = matches.index + matches[1].length + matches[2].length;
    
    const chunkBeforePunct = normalized.slice(Math.max(0, punctuationIndex - 10), punctuationIndex + 1);
    const isAbbrev = abbreviations.some(a => chunkBeforePunct.toLowerCase().endsWith(a.toLowerCase()));
    
    if (!isAbbrev) {
        splitPoints.push(endOfMatch);
    }
  }

  const sentences: string[] = [];
  let lastStart = 0;
  for (const point of splitPoints) {
    sentences.push(normalized.slice(lastStart, point));
    lastStart = point;
  }
  if (lastStart < normalized.length) {
      sentences.push(normalized.slice(lastStart));
  }
  
  return sentences.filter(s => s.trim().length > 0);
};

export const CITATION_REGEX = /\b(?:Text|Source|Source\s+Text|Article)\s+\d+(?:,?\s+lines?\s+\d+)?/i;
export const PAREN_CITATION_REGEX = /\((?:Text|Source|Source\s+Text|Article)\s+\d+(?:,?\s+lines?\s+\d+)?\)/i;

/**
 * Batch processes sentences to identify which are evidence.
 * Tracks state across sentences to handle multi-sentence quotes.
 */
export const identifyEvidenceSentences = (sentences: string[]): boolean[] => {
    let insideQuote = false;
    
    return sentences.map(s => {
        const normalized = normalizeQuotes(s);
        const hasCitation = CITATION_REGEX.test(normalized) || PAREN_CITATION_REGEX.test(normalized);
        const markers = Array.from(normalized.matchAll(/[“”]/g));
        
        // This sentence is evidence if it has a citation, is currently inside a quote, 
        // or contains a double-quote marker.
        const isEvidence = hasCitation || markers.length > 0 || insideQuote;
        
        // Update state for the next sentence based on double quotes only (ignore singles)
        for (const marker of markers) {
            if (marker[0] === '“') insideQuote = true;
            else if (marker[0] === '”') insideQuote = false;
        }
        
        return isEvidence;
    });
};

/**
 * Legacy single-sentence check. Less accurate for multi-sentence blocks.
 */
export const isEvidenceSentence = (sentence: string): boolean => {
    const results = identifyEvidenceSentences([sentence]);
    return results[0];
};

export interface BrokenQuoteResult {
    index: number;
    context: number[];
}

/**
 * Uses a directional state machine to find unclosed or unopened double quotes.
 */
export const findBrokenQuoteIndices = (sentences: string[]): BrokenQuoteResult[] => {
    const results: BrokenQuoteResult[] = [];
    let isInsideDoubleQuote = false;
    let lastOpenerIndex = -1;

    sentences.forEach((sentence, index) => {
        const normalized = normalizeQuotes(sentence);
        const markers = Array.from(normalized.matchAll(/[“”]/g));
        
        let foundUnopenedCloser = false;

        for (const marker of markers) {
            const char = marker[0];
            if (char === '“') {
                if (!isInsideDoubleQuote) {
                    lastOpenerIndex = index;
                }
                isInsideDoubleQuote = true;
            } else if (char === '”') {
                if (!isInsideDoubleQuote) {
                    foundUnopenedCloser = true;
                }
                isInsideDoubleQuote = false;
            }
        }

        if (foundUnopenedCloser) {
            results.push({ index, context: index > 0 ? [index - 1] : [] });
        }
    });

    if (isInsideDoubleQuote && lastOpenerIndex !== -1) {
        if (!results.some(r => r.index === lastOpenerIndex)) {
            results.push({ index: lastOpenerIndex, context: lastOpenerIndex < sentences.length - 1 ? [lastOpenerIndex + 1] : [] });
        }
    }

    return results;
};

export const findNestedDoubleQuoteIndices = (sentences: string[]): number[] => {
    const results: number[] = [];
    sentences.forEach((s, idx) => {
        const normalized = normalizeQuotes(s);
        const doubleQuoteMatches = Array.from(normalized.matchAll(/[“”]/g));
        if (doubleQuoteMatches.length >= 4) {
            for (let i = 1; i < doubleQuoteMatches.length - 1; i += 2) {
                const openQuoteIdx = doubleQuoteMatches[i].index!;
                const closeQuoteIdx = doubleQuoteMatches[i+1].index!;
                if (openQuoteIdx !== undefined && closeQuoteIdx !== undefined) {
                    const charAfterOpen = normalized[openQuoteIdx + 1];
                    const charBeforeClose = normalized[closeQuoteIdx - 1];
                    if (/\w/.test(charAfterOpen) && /\w/.test(charBeforeClose)) {
                        results.push(idx);
                        break;
                    }
                }
            }
        }
    });
    return results;
};

/**
 * Highlights the first letter of every sentence for manual student verification.
 */
export const findCapitalizationIndices = (text: string): { start: number; end: number }[] => {
    const results: { start: number; end: number }[] = [];
    const arrowIndex = text.indexOf('➜');
    const startOffset = arrowIndex !== -1 ? arrowIndex + 1 : 0;
    
    const remainingText = text.slice(startOffset);
    const firstCharMatch = remainingText.match(/\S/);
    if (firstCharMatch && firstCharMatch.index !== undefined) {
        const absIdx = startOffset + firstCharMatch.index;
        results.push({ start: absIdx, end: absIdx + 1 });
    }

    const startRegex = /([.?!][”’"'指標\)]*)\s+(\S)/g;
    let match;
    while ((match = startRegex.exec(text)) !== null) {
        const charIndex = match.index + match[0].length - 1;
        results.push({ start: charIndex, end: charIndex + 1 });
    }
    return results;
};

/**
 * Identifies where punctuation is immediately followed by a word character.
 */
export const findMissingSpaceIndices = (text: string): { start: number; end: number }[] => {
    const results: { start: number; end: number }[] = [];
    const spaceRegex = /([.?!,;:][”’"指標\)]*)(?=[a-zA-Z0-9])/g;
    
    let match;
    while ((match = spaceRegex.exec(text)) !== null) {
        if (match[0].length > 0) {
            results.push({ 
                start: match.index, 
                end: match.index + match[0].length 
            });
        }
    }
    return results;
};

export const calculateRevisionStats = (original: string, final: string): RevisionStats => {
  const cleanOriginal = cleanArrows(original).trim();
  const cleanFinal = cleanArrows(final).trim();
  const originalWords = cleanOriginal.split(/\s+/).filter(w => w.length > 0);
  const finalWords = cleanFinal.split(/\s+/).filter(w => w.length > 0);
  const originalSet = new Set(originalWords);
  const finalSet = new Set(finalWords);

  let added = 0;
  let deleted = 0;
  let changed = 0;

  finalWords.forEach(word => {
    if (!originalSet.has(word)) {
      if (originalWords.some(ow => ow.toLowerCase() === word.toLowerCase())) changed++;
      else added++;
    }
  });

  originalWords.forEach(word => {
    if (!finalSet.has(word) && !finalWords.some(fw => fw.toLowerCase() === word.toLowerCase())) deleted++;
  });

  return { added, deleted, changed: Math.ceil(changed / 2) }; 
};

export const PRONOUNS = new Set(['i', 'me', 'my', 'mine', 'myself', 'you', 'your', 'yours', 'yourself', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'we', 'us', 'our', 'ours', 'ourselves', 'they', 'them', 'their', 'theirs', 'themselves', 'who', 'whom', 'whose', 'which', 'what', 'this', 'that', 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'shall', 'will', 'should', 'would', 'may', 'might', 'must', 'can', 'could']);
export const STOP_WORDS = new Set([...PRONOUNS, 'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at', 'from', 'by', 'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to', 'of', 'in', 'on', 'as', 'until', 'while', 'up', 'down', 'out', 'off', 'over', 'under', 'again', 'further', 'once', 'just', 'only', 'very', 'so', 'than']);

export const isProperNoun = (word: string, fullText: string, index: number): boolean => {
    if (!word || word.length === 0) return false;
    if (word[0] !== word[0].toUpperCase()) return false;
    const textBefore = fullText.slice(0, index).trim();
    if (textBefore.length === 0) return true;
    const lastChar = textBefore[textBefore.length - 1];
    if (['.', '!', '?'].includes(lastChar)) return false; 
    return true;
};

export const findRepeatedWords = (text: string): { word: string; indices: { start: number; end: number }[] }[] => {
    const cleaned = cleanArrows(text).toLowerCase();
    const words = cleaned.split(/\s+/).filter(w => w.length > 2 && !STOP_WORDS.has(w.replace(/[^a-z]/g, '')));
    const counts = new Map<string, number>();
    words.forEach(w => {
        const root = w.replace(/[^a-z]/g, '');
        if (root.length > 2) counts.set(root, (counts.get(root) || 0) + 1);
    });
    const repeated = Array.from(counts.entries()).filter(([_, count]) => count >= 3).map(([word]) => word);
    return repeated.map(word => {
        const indices: { start: number; end: number }[] = [];
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        let match;
        while ((match = regex.exec(text)) !== null) {
            indices.push({ start: match.index, end: match.index + match[0].length });
        }
        return { word, indices };
    });
};
