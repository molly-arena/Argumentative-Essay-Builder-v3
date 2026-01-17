import { RevisionStats } from '../types';

export const checkPunctuation = (text: string): boolean => {
  const paragraphs = text.split('\n').filter(p => p.trim().length > 0);
  if (paragraphs.length === 0) return true;
  
  const suffixes = ['.', '!', '?', '."', '!"', '?"', '.)', '!)', '?)', '...)', ').', ')!', ')?', '...', '..', '?!', '!?'];
  return paragraphs.every(para => {
    const trimmed = para.trim();
    return suffixes.some(end => trimmed.endsWith(end));
  });
};

export const cleanArrows = (text: string): string => text.replace(/➜\s?/g, '');

/**
 * Splits text into sentences.
 * Rules:
 * 1. Does not split if terminal punctuation is inside a double quote context.
 * 2. Does not split if a closing quote is followed by a lowercase letter (attribution continuation).
 * 3. Does not split on common abbreviations.
 */
export const getSentences = (text: string): string[] => {
  if (!text) return [];
  const abbreviations = ['etc.', 'i.e.', 'e.g.', 'et al.', 'Mr.', 'Ms.', 'Mrs.', 'Mx.', 'Dr.', 'Rep.', 'Ph.D.', 'Jr.', 'Sr.', 'B.A.', 'a.m.', 'p.m.', 'U.S.', 'Jan.', 'Feb.', 'Mar.', 'Apr.', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'];
  
  const regex = /(\.\.\.\)?|[.?!]\)?)(["'’“”\)]*\s*)/g;
  let matches;
  const splitPoints: number[] = [];
  
  while ((matches = regex.exec(text)) !== null) {
    const punctuationIndex = matches.index;
    const endOfMatch = matches.index + matches[0].length;
    
    // Check if punctuation is inside an unclosed double quote
    const textBefore = text.slice(0, punctuationIndex);
    const doubleQuoteCountBefore = (textBefore.match(/["“”]/g) || []).length;
    const isInsideQuote = doubleQuoteCountBefore % 2 !== 0;

    // Check if the sentence continues with lowercase after a quote
    const suffix = matches[2] || '';
    const hasClosingQuote = /["””]/.test(suffix);
    const charAfterMatch = text[endOfMatch];
    const isFollowedByLowercase = charAfterMatch && /[a-z]/.test(charAfterMatch);

    if (isInsideQuote || (hasClosingQuote && isFollowedByLowercase)) {
      continue;
    }

    const chunkBeforePunct = text.slice(Math.max(0, punctuationIndex - 10), punctuationIndex + 1);
    const isAbbrev = abbreviations.some(a => chunkBeforePunct.toLowerCase().endsWith(a.toLowerCase()));
    
    if (!isAbbrev) {
      splitPoints.push(endOfMatch);
    }
  }

  const sentences: string[] = [];
  let lastStart = 0;
  for (const point of splitPoints) {
    sentences.push(text.slice(lastStart, point));
    lastStart = point;
  }
  if (lastStart < text.length) sentences.push(text.slice(lastStart));
  
  return sentences.filter(s => s.trim().length > 0);
};

/**
 * Detects if a sentence contains evidence.
 * Redefined Rules:
 * 1. Contains a citation (e.g., "Text 1").
 * 2. Contains TWO double quotation marks (a pair) with 3+ words inside.
 * Lonely closing quotes or lonely opening quotes do NOT count as evidence.
 */
export const isEvidenceSentence = (sentence: string): boolean => {
    // 1. Check for citation pattern
    const citationRegex = /\b(?:Text|Source|Source\s+Text)\s+\d+\b/i;
    if (citationRegex.test(sentence)) return true;

    // 2. Check for double quote PAIRS containing 3+ words
    // This regex looks for start/end double quotes (curly or straight)
    const quotePairRegex = /["“]([^"“”]+)["”]/g;
    const matches = Array.from(sentence.matchAll(quotePairRegex));
    
    if (matches.length > 0) {
        return matches.some(match => {
            const content = match[1].trim();
            const words = content.split(/\s+/).filter(w => w.length > 0);
            return words.length >= 3;
        });
    }

    return false;
};

export const findCapitalizationIndices = (text: string): { start: number; end: number }[] => {
    const results: { start: number; end: number }[] = [];
    let startIndex = 0;
    const arrowIndex = text.indexOf('➜');
    if (arrowIndex !== -1) startIndex = arrowIndex + 1;
    
    const remainingText = text.slice(startIndex);
    const firstCharRelIndex = remainingText.search(/\S/);
    if (firstCharRelIndex !== -1) {
        const absoluteIndex = startIndex + firstCharRelIndex;
        results.push({ start: absoluteIndex, end: absoluteIndex + 1 });
    }

    const regex = /([.?!](?:\)?|["'“”] )*)\s*./g;
    let match;
    while ((match = regex.exec(text)) !== null) {
        results.push({ start: match.index, end: match.index + match[0].length });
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

export const PRONOUNS = new Set(['i', 'me', 'my', 'mine', 'myself', 'you', 'your', 'yours', 'yourself', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'we', 'us', 'our', 'ours', 'ourselves', 'they', 'them', 'their', 'theirs', 'themselves', 'who', 'whom', 'whose', 'which', 'what', 'this', 'that', 'these', 'those']);
export const LINKING_VERBS = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'being', 'been', 'seem', 'seems', 'seemed', 'become', 'becomes', 'became', 'look', 'looks', 'looked', 'feel', 'feels', 'felt', 'sound', 'sounds', 'sounded', 'taste', 'tastes', 'tasted']);
export const CONTRACTIONS = new Set(['dont', "don't", 'its', "it's", 'cant', "can't", 'wont', "won't", 'isnt', "isn't", 'arent', "aren't", 'wasnt', "wasn't", 'werent', "weren't", 'havent', "haven't", 'hasnt', "hasn't", 'hadnt', "hadn't", 'doesnt', "doesnt", 'id', "i'd", 'youre', "you're", 'theyre', "they're", 'weve', "we've", 'couldnt', "couldn't", 'shouldnt', "shouldn't", 'wouldnt', "wouldn't", 'ive', "i've", 'youll', "you'll", 'theyll', "they'll", 'shell', "she'll", 'hell', "he'll", 'well', "we'll"]);
export const STOP_WORDS = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'nor', 'so', 'yet', 'if', 'because', 'since', 'while', 'although', 'though', 'to', 'for', 'of', 'with', 'by', 'from', 'about', 'as', 'into', 'like', 'through', 'after', 'over', 'between', 'out', 'against', 'during', 'without', 'before', 'under', 'around', 'among', ...Array.from(PRONOUNS), ...Array.from(LINKING_VERBS), ...Array.from(CONTRACTIONS)]);

export const isProperNoun = (word: string, text: string, index: number): boolean => {
    if (index <= 0) return false; 
    const charBefore = text[index - 1];
    const isStartOfSentence = charBefore === undefined || /[.!?]\s*$/.test(text.slice(Math.max(0, index - 3), index));
    if (isStartOfSentence) return false;
    return word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase();
};

export interface RepetitionMatch {
    word: string;
    indices: { start: number; end: number }[];
}

export const getIndicesForWord = (text: string, word: string): { start: number; end: number }[] => {
    if (!text || !word) return [];
    const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedWord}\\b`, 'gi');
    const indices: { start: number; end: number }[] = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
        indices.push({ start: match.index, end: match.index + match[0].length });
    }
    return indices;
};

export const detectCommaSplices = (text: string): { start: number; end: number; suggestion: string; type: 'blue-highlight' }[] => {
    const subjects = ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'the author', 'the text', 'this'];
    const escapedSubjects = subjects.map(s => s.replace(/ /g, '\\s+')).join('|');
    const regex = new RegExp(`(\\b\\w+\\b)\\s*,\\s*(${escapedSubjects})\\s+(\\b\\w+\\b)`, 'gi');
    const results: { start: number; end: number; suggestion: string; type: 'blue-highlight' }[] = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
        const commaIndex = match.index + match[1].length;
        results.push({
            start: commaIndex,
            end: commaIndex + 1,
            suggestion: "Possible comma splice. Try using a period, a semicolon, or adding a word like 'and' or 'but' after the comma.",
            type: 'blue-highlight'
        });
    }
    return results;
};

export const detectCommonErrors = (text: string): { start: number; end: number; suggestion: string; type: 'red-highlight' | 'yellow-highlight' | 'blue-highlight' }[] => {
    const errors: { start: number; end: number; suggestion: string; type: 'red-highlight' | 'yellow-highlight' | 'blue-highlight' }[] = [];
    
    const homophones: Record<string, string> = {
        'their': "Did you mean 'there' (place) or 'they're' (they are)?",
        'there': "Did you mean 'their' (belongs to them) or 'they're' (they are)?",
        "they're": "Did you mean 'their' or 'there'?",
        'your': "Did you mean 'you're' (you are)?",
        "you're": "Did you mean 'your' (belongs to you)?",
        'its': "Did you mean 'it's' (it is)?",
        "it's": "Did you mean 'its' (belongs to it)?",
        'to': "Did you mean 'too' (also/excessive) or 'two' (number)?",
        'too': "Did you mean 'to' or 'two'?",
        'two': "Did you mean 'to' or 'too'?"
    };

    Object.entries(homophones).forEach(([word, suggestion]) => {
        getIndicesForWord(text, word).forEach(idx => {
            errors.push({ ...idx, suggestion, type: 'yellow-highlight' });
        });
    });

    const doubleRegex = /\b(\w+)\s+\1\b/gi;
    let dMatch;
    while ((dMatch = doubleRegex.exec(text)) !== null) {
        errors.push({
            start: dMatch.index,
            end: dMatch.index + dMatch[0].length,
            suggestion: `Double word found: '${dMatch[1]}'. Delete one!`,
            type: 'red-highlight'
        });
    }

    return errors;
};

export const findRepeatedWords = (text: string): RepetitionMatch[] => {
    if (!text) return [];
    const lowerText = text.toLowerCase();
    const tokens = lowerText.match(/\b[\w']+\b/g) || [];
    const counts = new Map<string, number>();
    for (let len = 1; len <= 3; len++) {
        for (let i = 0; i <= tokens.length - len; i++) {
            const phrase = tokens.slice(i, i + len).join(' ');
            if (len === 1) {
                if (phrase.length <= 2 || STOP_WORDS.has(phrase)) continue;
                const originalIndex = text.toLowerCase().indexOf(phrase);
                if (originalIndex !== -1 && isProperNoun(phrase, text, originalIndex)) continue;
            }
            if (len > 1 && tokens.slice(i, i + len).every(t => STOP_WORDS.has(t))) continue;
            counts.set(phrase, (counts.get(phrase) || 0) + 1);
        }
    }
    const repeats = Array.from(counts.entries()).filter(([_, count]) => count > 1).map(([phrase]) => phrase).sort((a, b) => b.split(' ').length - a.split(' ').length || b.length - a.length);
    const finalPhrases: string[] = [];
    for (const phrase of repeats) {
        if (!finalPhrases.some(existing => existing.includes(phrase))) finalPhrases.push(phrase);
    }
    const result: RepetitionMatch[] = [];
    finalPhrases.forEach(phrase => {
        const indices = getIndicesForWord(text, phrase);
        if (indices.length > 1) result.push({ word: phrase, indices });
    });
    return result.sort((a, b) => b.word.split(' ').length - a.word.split(' ').length);
};