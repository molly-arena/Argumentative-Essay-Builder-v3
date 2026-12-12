import { RevisionStats } from '../types';
import { hasMarks, stripMarks, plainWithMap, mapRangeToMarked, parseMarked, blockQuoteRanges, MARK_BLOCK_QUOTE } from './richText';

// The draft can carry invisible formatting markers (see richText.ts). Every check
// in this file looks at the text without them, and any positions it reports are
// converted back so they still point at the right place in the draft.
const onPlainText = <T extends { start: number; end: number }>(text: string, find: (plain: string) => T[]): T[] => {
    if (!hasMarks(text)) return find(text);
    const { plain, p2m } = plainWithMap(text);
    return find(plain).map(r => mapRangeToMarked(r, p2m));
};

// When the draft box holds several paragraphs and one is marked with the ➜ arrow (the
// paragraph being written or revised), the basic checks should only report problems in
// that paragraph. Ranges in other paragraphs are dropped.
const onlyInFocusParagraph = <T extends { start: number; end: number }>(text: string, ranges: T[]): T[] => {
    const arrowAt = text.indexOf('➜');
    if (arrowAt === -1 || ranges.length === 0) return ranges;
    let paraStart = 0;
    let paraEnd = text.length;
    const breakRegex = /\n\s*\n/g;
    let m: RegExpExecArray | null;
    while ((m = breakRegex.exec(text)) !== null) {
        if (m.index + m[0].length <= arrowAt) paraStart = m.index + m[0].length;
        else if (m.index > arrowAt) { paraEnd = m.index; break; }
    }
    return ranges.filter(r => r.start >= paraStart && r.start < paraEnd);
};

export const checkPunctuation = (text: string): boolean => {
  text = stripMarks(text);
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  if (paragraphs.length === 0) return true;
  
  const terminalRegex = /(\.\.\.|\u2026|\?\!|\!\?|[\.\!\?])[”’"'\)]*$/;
  
  return paragraphs.every(para => terminalRegex.test(para.trim()));
};

export const getWordCount = (text: string): number => {
  return stripMarks(text).trim().split(/\s+/).filter(word => word.length > 0).length;
};

export const getParagraphCount = (text: string): number => {
  return stripMarks(text).split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
};

export const findPunctuationIndices = (text: string): { start: number; end: number }[] => {
  if (!hasMarks(text)) return findPunctuationIndicesPlain(text, []);
  // A block quote ends with its citation, and the line that introduces it ends
  // with a colon, so neither of those lines needs end punctuation.
  const doc = parseMarked(text);
  const quotes = blockQuoteRanges(doc);
  const { p2m } = plainWithMap(text);
  return findPunctuationIndicesPlain(doc.plain, quotes).map(r => mapRangeToMarked(r, p2m));
};

const findPunctuationIndicesPlain = (text: string, blockQuotes: { start: number; end: number }[]): { start: number; end: number }[] => {
  const results: { start: number; end: number }[] = [];
  const lines = text.split('\n');
  let offset = 0;

  const terminalRegex = /(\.\.\.|\u2026|\?\!|\!\?|[\.\!\?])[”’"'\)]*$/;

  for (const line of lines) {
    const trimmedLine = line.trimEnd();
    const lineEndWithBreak = offset + line.length + 1;
    const isOrIntroducesBlockQuote = blockQuotes.some(q => (offset >= q.start && offset < q.end) || q.start === lineEndWithBreak);
    
    // Clean arrows and trailing spaces for terminal check
    const cleanedForCheck = isOrIntroducesBlockQuote ? '' : trimmedLine.replace(/➜/g, '').trimEnd();

    if (cleanedForCheck.length > 0) {
      if (!terminalRegex.test(cleanedForCheck)) {
        // Find the last actual word before any arrows
        const lastWordMatch = cleanedForCheck.match(/[^\s]+$/);
        if (lastWordMatch) {
            const lastWord = lastWordMatch[0];
            const lastWordCleanIdx = cleanedForCheck.lastIndexOf(lastWord);
            
            let originalStart = -1;
            let originalEnd = -1;
            let cleanIdx = 0;
            
            for (let charIdx = 0; charIdx < line.length; charIdx++) {
                const char = line[charIdx];
                if (char !== '➜') {
                    if (cleanIdx === lastWordCleanIdx) originalStart = charIdx;
                    if (cleanIdx === lastWordCleanIdx + lastWord.length - 1) {
                        originalEnd = charIdx + 1;
                        break;
                    }
                    cleanIdx++;
                }
            }

            if (originalStart !== -1 && originalEnd !== -1) {
                results.push({
                    start: offset + originalStart,
                    end: offset + originalEnd
                });
            }
        }
      }
    }
    offset += line.length + 1; // Include the newline character
  }
  return results;
};

export const cleanArrows = (text: string): string => text.replace(/➜/g, '');

/**
 * Converts all straight quotes to curly quotes for predictable regex matching.
 */
export const normalizeQuotes = (text: string): string => {
  return text
    // Double quotes
    .replace(/(^|[\s(\[])([\u2061-\u2064]*)"/g, '$1$2“')
    .replace(/"/g, '”')
    // Single quotes (including apostrophes)
    .replace(/(^|[\s(\[])([\u2061-\u2064]*)'/g, '$1$2‘')
    .replace(/'/g, '’');
};

// MLA sets a prose quote off as a block quote when it runs longer than four lines.
// A draft box has no fixed line length, so we use a word count that comes out to
// about four typed lines.
export const LONG_QUOTE_WORD_LIMIT = 40;

/**
 * Finds quotations long enough that they should be shortened or formatted as a block quote.
 */
export const findLongQuotes = (text: string): { start: number; end: number; wordCount: number; preview: string }[] => {
    if (!text) return [];
    return onPlainText(text, findLongQuotesPlain);
};

const findLongQuotesPlain = (text: string): { start: number; end: number; wordCount: number; preview: string }[] => {
    const normalized = normalizeQuotes(text); // same length as text, so positions line up
    const results: { start: number; end: number; wordCount: number; preview: string }[] = [];
    const rx = /“([^“”]+)”/g;
    let m;
    while ((m = rx.exec(normalized)) !== null) {
        const words = m[1].trim().split(/\s+/).filter(Boolean);
        if (words.length > LONG_QUOTE_WORD_LIMIT) {
            results.push({ start: m.index, end: m.index + m[0].length, wordCount: words.length, preview: words.slice(0, 6).join(' ') });
        }
    }
    return results;
};

const sentenceCache = new Map<string, string[]>();

/**
 * Splits text into sentences.
 */
export const getSentences = (text: string): string[] => {
  if (!text) return [];
  if (sentenceCache.has(text)) return sentenceCache.get(text)!;

  // Formatted text: find the sentence breaks in the plain text, then cut the
  // marked text at the same places. A block quote always stays in one piece
  // (like a quote in quotation marks), joined to the words that introduce it.
  const marked = hasMarks(text) ? text : null;
  let blockQuotes: { start: number; end: number }[] = [];
  let p2m: number[] = [];
  if (marked) {
      const doc = parseMarked(marked);
      blockQuotes = blockQuoteRanges(doc);
      p2m = plainWithMap(marked).p2m;
      text = doc.plain;
  }

  const normalized = normalizeQuotes(text);
  const abbreviations = ['etc.', 'i.e.', 'e.g.', 'et al.', 'Mr.', 'Ms.', 'Mrs.', 'Mx.', 'Dr.', 'Rep.', 'Ph.D.', 'Jr.', 'Sr.', 'B.A.', 'a.m.', 'p.m.', 'U.S.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
  
  // Split at period, question mark, or exclamation mark followed by space
  // We remove the positive lookahead for capital letters to be more inclusive, 
  // though we still avoid abbreviations.
  const regex = /([.?!][”’"'\)]*)(\s+)/g;
  
  let matches;
  const splitPoints: number[] = [];
  
  let insideDoubleQuote = false;
  let cursor = 0;

  while ((matches = regex.exec(normalized)) !== null) {
    const matchStart = matches.index;
    const punctuationPart = matches[1];
    const spacePart = matches[2];
    
    // Scan text from cursor to matchStart for quotes
    for (let i = cursor; i < matchStart; i++) {
        if (normalized[i] === '“') insideDoubleQuote = true;
        else if (normalized[i] === '”') insideDoubleQuote = false;
    }

    const hasClosingQuote = punctuationPart.includes('”');
    const chunkBeforePunct = normalized.slice(Math.max(0, matchStart - 10), matchStart + 1);
    const isAbbrev = abbreviations.some(a => chunkBeforePunct.toLowerCase().endsWith(a.toLowerCase()));
    
    if (!isAbbrev) {
        // Only split if we are not inside a double quote, OR if this punctuation match includes the closing quote
        if (!insideDoubleQuote || hasClosingQuote) {
            const point = matchStart + punctuationPart.length + spacePart.length;
            const insideBlockQuote = blockQuotes.some(q => point > q.start && point < q.end);
            if (!insideBlockQuote) splitPoints.push(point);
        }
    }

    // Update quote state for the punctuation part itself
    for (const char of punctuationPart) {
        if (char === '“') insideDoubleQuote = true;
        else if (char === '”') insideDoubleQuote = false;
    }
    
    cursor = matchStart + punctuationPart.length;
  }

  // The sentence after a block quote starts on the line below it.
  if (blockQuotes.length > 0) {
      blockQuotes.forEach(q => { if (q.end < text.length && !splitPoints.includes(q.end)) splitPoints.push(q.end); });
      splitPoints.sort((a, b) => a - b);
  }

  const cacheKey = marked ?? text;
  // Markers that sit right on a sentence break go with the sentence that follows.
  const toSource = (point: number) => (marked ? (point > 0 ? p2m[point - 1] + 1 : 0) : point);
  const source = marked ?? text;

  const sentences: string[] = [];
  let lastStart = 0;
  for (const point of splitPoints) {
    sentences.push(source.slice(toSource(lastStart), toSource(point)));
    lastStart = point;
  }
  if (lastStart < text.length) {
      sentences.push(source.slice(toSource(lastStart)));
  }
  
  const result = sentences.filter(s => stripMarks(s).trim().length > 0);
  
  // Limit cache size to prevent memory leaks
  if (sentenceCache.size > 50) {
      const firstKey = sentenceCache.keys().next().value;
      if (firstKey !== undefined) sentenceCache.delete(firstKey);
  }
  sentenceCache.set(cacheKey, result);
  
  return result;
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
        const isBlockQuote = s.includes(MARK_BLOCK_QUOTE);
        const normalized = normalizeQuotes(stripMarks(s));
        const hasCitation = CITATION_REGEX.test(normalized) || PAREN_CITATION_REGEX.test(normalized);
        const markers = Array.from(normalized.matchAll(/[“”]/g));
        
        // This sentence is evidence if it has a citation, is currently inside a quote, 
        // contains a double-quote marker, or is formatted as a block quote.
        const isEvidence = hasCitation || markers.length > 0 || insideQuote || isBlockQuote;
        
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
        const normalized = normalizeQuotes(stripMarks(sentence));
        const markers = Array.from(normalized.matchAll(/[“”]/g));
        
        let foundErrorInSentence = false;

        for (const marker of markers) {
            const char = marker[0];
            const pos = marker.index!;

            if (char === '“') {
                // Spacing check: Opening quote should have space before (or start of sentence) and NO space after
                const charBefore = pos > 0 ? normalized[pos - 1] : null;
                const charAfter = pos < normalized.length - 1 ? normalized[pos + 1] : null;
                
                if (charBefore && /[a-zA-Z0-9.?!,;:]/.test(charBefore)) {
                    foundErrorInSentence = true; // Missing space before
                }
                if (charAfter && /\s/.test(charAfter)) {
                    foundErrorInSentence = true; // Extra space after
                }

                if (isInsideDoubleQuote) {
                    foundErrorInSentence = true;
                }
                isInsideDoubleQuote = true;
                lastOpenerIndex = index;
            } else if (char === '”') {
                // Spacing check: Closing quote should have NO space before and space after (or end of sentence/punctuation)
                const charBefore = pos > 0 ? normalized[pos - 1] : null;
                const charAfter = pos < normalized.length - 1 ? normalized[pos + 1] : null;

                if (charBefore && /\s/.test(charBefore)) {
                    foundErrorInSentence = true; // Extra space before
                }
                if (charAfter && /[a-zA-Z0-9]/.test(charAfter)) {
                    foundErrorInSentence = true; // Missing space after
                }

                if (!isInsideDoubleQuote) {
                    foundErrorInSentence = true;
                }
                isInsideDoubleQuote = false;
            }
        }

        if (foundErrorInSentence) {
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
        const normalized = normalizeQuotes(stripMarks(s));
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
export const findCapitalizationIndices = (text: string): { start: number; end: number }[] =>
    onlyInFocusParagraph(text, onPlainText(text, findCapitalizationIndicesPlain));

const findCapitalizationIndicesPlain = (text: string): { start: number; end: number }[] => {
    const results: { start: number; end: number }[] = [];
    const normalized = normalizeQuotes(text);
    const abbreviations = ['etc.', 'i.e.', 'e.g.', 'et al.', 'Mr.', 'Ms.', 'Mrs.', 'Mx.', 'Dr.', 'Rep.', 'Ph.D.', 'Jr.', 'Sr.', 'B.A.', 'a.m.', 'p.m.', 'U.S.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
    
    // 1. First character
    const arrowIndex = text.indexOf('➜');
    const startOffset = arrowIndex !== -1 ? arrowIndex + 1 : 0;
    const remainingText = text.slice(startOffset);
    const firstCharMatch = remainingText.match(/[a-zA-Z0-9]/);
    if (firstCharMatch && firstCharMatch.index !== undefined) {
        const absIdx = startOffset + firstCharMatch.index;
        const char = remainingText[firstCharMatch.index];
        // Only add if it's lowercase
        if (char === char.toLowerCase() && char !== char.toUpperCase()) {
            results.push({ start: absIdx, end: absIdx + 1 });
        }
    }

    // 2. Subsequent starts
    // Regex finds [.?!] followed by optional quotes/parens, then space, then optional quotes, then a letter/digit
    const startRegex = /([.?!][”’"'指標\)]*)\s+([“‘"']*)([a-zA-Z0-9])/g;
    let match;
    let insideDoubleQuote = false;
    let cursor = 0;

    while ((match = startRegex.exec(normalized)) !== null) {
        const matchStart = match.index;
        const punctuationPart = match[1];
        const quoteOpener = match[2];
        const nextChar = match[3];
        
        const chunkBeforePunct = normalized.slice(Math.max(0, matchStart - 10), matchStart + 1);
        const isAbbrev = abbreviations.some(a => chunkBeforePunct.toLowerCase().endsWith(a.toLowerCase()));
        
        if (!isAbbrev) {
            const hasClosingQuote = /[”’"']/.test(punctuationPart);
            const isLowercase = nextChar === nextChar.toLowerCase() && nextChar !== nextChar.toUpperCase();

            if (isLowercase) {
                // If it's a lowercase letter after a closing quote, it might be a continuation (e.g., "Hello," he said)
                // We should only count it as an error if it's NOT a continuation.
                // If it's after [.?!] and a closing quote, it's a continuation if it's lowercase.
                if (hasClosingQuote) {
                    // Skip it, it's likely a tag like "he said"
                } else {
                    const charIndex = match.index + match[0].length - 1;
                    results.push({ start: charIndex, end: charIndex + 1 });
                }
            }
        }
    }
    return results;
};

/**
 * Detects incorrect punctuation before a citation (e.g., period or comma inside quotes followed by a citation).
 */
export const findCitationPunctuationErrors = (sentences: string[]): number[] => {
    const results: number[] = [];
    // Pattern 1: period or comma, then closing double quote, then space, then opening paren, then anything, then closing paren, then period.
    const pattern1 = /[.,]”\s*\(.*?\)\./;
    
    // Pattern 2: period or comma, then space, then opening paren, then anything, then closing paren, then period.
    // This catches cases where the closing quote is missing but a period is still inside.
    const pattern2 = /[.,]\s*\(.*?\)\./;
    
    sentences.forEach((sentence, index) => {
        const normalized = normalizeQuotes(stripMarks(sentence));
        if (pattern1.test(normalized) || pattern2.test(normalized)) {
            results.push(index);
            return;
        }

        // Mismatched parentheses after a quote (check for missing or extra citation parentheses)
        const hasQuote = normalized.includes('“') || normalized.includes('”');
        if (hasQuote) {
            const openParens = (normalized.match(/\(/g) || []).length;
            const closeParens = (normalized.match(/\)/g) || []).length;
            
            // Check specifically for citation pattern: (citation) after words
            // User wants to catch missing or extra parens after quotation marks
            if (openParens !== closeParens) {
                results.push(index);
            }
        }
    });
    return results;
};

/**
 * Identifies where punctuation is immediately followed by a word character.
 */
export const findMissingSpaceIndices = (text: string): { start: number; end: number }[] =>
    onlyInFocusParagraph(text, onPlainText(text, findMissingSpaceIndicesPlain));

const findMissingSpaceIndicesPlain = (text: string): { start: number; end: number }[] => {
    const results: { start: number; end: number }[] = [];
    const seenStarts = new Set<number>();
    const normalized = normalizeQuotes(text);

    // Track double quote pairs to identify nested quotes
    const doubleQuotePairs: {start: number, end: number}[] = [];
    let lastOpener = -1;
    for (let i = 0; i < normalized.length; i++) {
        if (normalized[i] === '“') lastOpener = i;
        else if (normalized[i] === '”' && lastOpener !== -1) {
            doubleQuotePairs.push({start: lastOpener, end: i});
            lastOpener = -1;
        }
    }
    const isInsideDouble = (pos: number) => doubleQuotePairs.some(p => pos > p.start && pos < p.end);

    const addResult = (start: number, end: number) => {
        // Expand range to include surrounding words for better visibility
        let s = start;
        while (s > 0 && /[a-zA-Z0-9]/.test(text[s - 1])) s--;
        
        let e = end;
        while (e < text.length && /[a-zA-Z0-9“‘"']/.test(text[e])) e++;

        if (!seenStarts.has(s)) {
            results.push({ start: s, end: e });
            seenStarts.add(s);
        }
    };
    
    // 1. Missing space AFTER punctuation
    const afterRegex = /([.?!,;:][”’"\)]*)(?=[a-zA-Z0-9])/g;
    let match;
    while ((match = afterRegex.exec(text)) !== null) {
        if (match[0].length > 0) {
            const pos = match.index;
            const punct = text[pos];
            const prev = pos > 0 ? text[pos - 1] : '';
            const next = text[pos + match[0].length] || '';

            // Not spacing mistakes:
            // numbers like 75,000 / 3.5 / 2:30
            if (/[.,:]/.test(punct) && match[0].length === 1 && /\d/.test(prev) && /\d/.test(next)) continue;
            if (punct === '.' && match[0].length === 1) {
                // the token around this period, e.g. "U.S.", "e.g.", "www.site.org"
                let ts = pos; while (ts > 0 && /[^\s]/.test(text[ts - 1])) ts--;
                let te = pos; while (te < text.length && /[^\s]/.test(text[te])) te++;
                const token = text.slice(ts, te);
                // abbreviations made of single letters (U.S., e.g., a.m., Ph.D.)
                if (/^[("“‘']*(?:[A-Za-z]{1,2}\.){2,}[)"”’',;:.?!]*$/.test(token)) continue;
                // web addresses and file names
                if (/^(?:https?:\/\/|www\.)/i.test(token.replace(/^[("“‘']+/, '')) || /\.(?:com|org|net|edu|gov)\b/i.test(token)) continue;
                // ellipsis
                if (prev === '.' || text[pos + 1] === '.') continue;
            }
            addResult(match.index, match.index + match[0].length);
        }
    }

    // 2. Extra space BEFORE punctuation
    const beforeRegex = /\s+([.?!,;:—])/g;
    while ((match = beforeRegex.exec(text)) !== null) {
        addResult(match.index, match.index + match[0].length);
    }

    // 3. Missing space BEFORE left quote or AFTER right quote
    const beforeQuoteRegex = /([a-zA-Z0-9.?!,;:])(?=[“‘])/g;
    while ((match = beforeQuoteRegex.exec(text)) !== null) {
        const quoteChar = text[match.index + 1];
        if (quoteChar === '‘' && !isInsideDouble(match.index + 1)) continue;
        addResult(match.index, match.index + 1);
    }
    const afterRightQuoteRegex = /([”’])(?=[a-zA-Z0-9])/g;
    while ((match = afterRightQuoteRegex.exec(text)) !== null) {
        const quoteChar = match[1];
        if (quoteChar === '’') {
            const pos = match.index;
            const charBefore = pos > 0 ? text[pos - 1] : '';
            const charAfter = text[pos + 1];
            // If it's between two letters, it's almost certainly an apostrophe (it's, don't, etc.)
            if (/[a-zA-Z]/.test(charBefore) && /[a-zA-Z]/.test(charAfter)) continue;
            if (!isInsideDouble(pos)) continue;
        }
        addResult(match.index, match.index + 1);
    }

    // 4. Extra space AFTER left quote or BEFORE right quote
    const extraSpaceAfterLeft = /([“‘])\s+/g;
    while ((match = extraSpaceAfterLeft.exec(text)) !== null) {
        const quoteChar = match[1];
        if (quoteChar === '‘' && !isInsideDouble(match.index)) continue;
        addResult(match.index, match.index + match[0].length);
    }
    const extraSpaceBeforeRight = /\s+([”’])/g;
    while ((match = extraSpaceBeforeRight.exec(text)) !== null) {
        const quoteChar = match[1];
        if (quoteChar === '’') {
            const pos = match.index + match[0].length - 1;
            const charBefore = pos > 0 ? text[pos - 1] : ''; // This is the space
            const charAfter = text[pos + 1] || '';
            // For extra space before, we don't usually have letter-space-quote-letter for apostrophes
            // but "it 's" should still be flagged as "extra space before punctuation/quote"
            if (!isInsideDouble(pos)) continue;
        }
        addResult(match.index, match.index + match[0].length);
    }
    
    return results;
};

export const calculateRevisionStats = (original: string, final: string): RevisionStats => {
  const cleanOriginal = stripMarks(cleanArrows(original)).trim();
  const cleanFinal = stripMarks(cleanArrows(final)).trim();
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

const repeatedWordsCache = new Map<string, { word: string; indices: { start: number; end: number }[] }[]>();

export const findRepeatedWords = (text: string): { word: string; indices: { start: number; end: number }[] }[] => {
    if (!text) return [];
    if (repeatedWordsCache.has(text)) return repeatedWordsCache.get(text)!;
    if (hasMarks(text)) {
        const { plain, p2m } = plainWithMap(text);
        const mapped = findRepeatedWords(plain).map(r => ({ word: r.word, indices: r.indices.map(i => mapRangeToMarked(i, p2m)) }));
        repeatedWordsCache.set(text, mapped);
        return mapped;
    }

    const cleaned = cleanArrows(text).toLowerCase();
    const words = cleaned.split(/\s+/).filter(w => w.length > 2 && !STOP_WORDS.has(w.replace(/[^a-z]/g, '')));
    const counts = new Map<string, number>();
    words.forEach(w => {
        const root = w.replace(/[^a-z]/g, '');
        if (root.length > 2) counts.set(root, (counts.get(root) || 0) + 1);
    });
    const repeated = Array.from(counts.entries()).filter(([_, count]) => count >= 3).map(([word]) => word);
    const result = repeated.map(word => {
        const indices: { start: number; end: number }[] = [];
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        let match;
        while ((match = regex.exec(text)) !== null) {
            indices.push({ start: match.index, end: match.index + match[0].length });
        }
        return { word, indices };
    });

    if (repeatedWordsCache.size > 50) {
        const firstKey = repeatedWordsCache.keys().next().value;
        if (firstKey !== undefined) repeatedWordsCache.delete(firstKey);
    }
    repeatedWordsCache.set(text, result);

    return result;
};
