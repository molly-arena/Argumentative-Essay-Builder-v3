// Formatting for the draft box: bold, italic, underline, and block quotes.
//
// The draft is still stored everywhere as one plain string. Formatting is carried
// inside that string by four invisible characters, so every part of the app that
// copies, saves, splits, or joins the draft keeps the formatting without knowing
// about it. Anything that has not been taught about them simply shows clean text.
//
//   bold / italic / underline  -> a marker that switches the style on, and the
//                                 same marker again to switch it off
//   block quote                -> one marker at the very start of the line
//
// Styles never carry over a line break.

export const MARK_BOLD = '⁡';
export const MARK_ITALIC = '⁢';
export const MARK_UNDERLINE = '⁣';
export const MARK_BLOCK_QUOTE = '⁤';

const MARK_TEST = /[⁡-⁤]/;
const MARK_ALL = /[⁡-⁤]/g;

export const F_BOLD = 1;
export const F_ITALIC = 2;
export const F_UNDERLINE = 4;
export const F_QUOTE = 8;
export const F_INLINE = F_BOLD | F_ITALIC | F_UNDERLINE;
export const F_HIDDEN = 128;

/** How far a block quote is indented in the draft box. */
export const BLOCK_QUOTE_INDENT = '2.5rem';

export const hasMarks = (text: string): boolean => MARK_TEST.test(text);
export const stripMarks = (text: string): string => (text && MARK_TEST.test(text) ? text.replace(MARK_ALL, '') : text);

/** For copying or saving as a plain text file: no markers, block quotes indented with a tab. */
export const toPlainText = (text: string): string =>
    hasMarks(text) ? text.replace(/\u2064/g, '\t').replace(/[\u2061-\u2063]/g, '') : text;

const isMark = (c: string) => c >= MARK_BOLD && c <= MARK_BLOCK_QUOTE;
const inlineBit = (c: string) => (c === MARK_BOLD ? F_BOLD : c === MARK_ITALIC ? F_ITALIC : c === MARK_UNDERLINE ? F_UNDERLINE : 0);

/** The text without markers, plus the formatting of every character. */
export interface RichDoc {
    plain: string;
    flags: number[];
}

export const parseMarked = (marked: string): RichDoc => {
    if (!hasMarks(marked)) return { plain: marked, flags: new Array(marked.length).fill(0) };
    let plain = '';
    const flags: number[] = [];
    let cur = 0;
    let lineQuote = false;
    let atLineStart = true;
    for (let i = 0; i < marked.length; i++) {
        const c = marked[i];
        if (c === MARK_BLOCK_QUOTE) {
            if (atLineStart) lineQuote = true;
            continue;
        }
        const bit = inlineBit(c);
        if (bit) { cur ^= bit; continue; }
        if (c === '\n') {
            plain += c;
            flags.push(lineQuote ? F_QUOTE : 0);
            cur = 0; lineQuote = false; atLineStart = true;
        } else {
            plain += c;
            flags.push(cur | (lineQuote ? F_QUOTE : 0));
            atLineStart = false;
        }
    }
    return { plain, flags };
};

export const composeMarked = (doc: RichDoc): string => {
    const { plain, flags } = doc;
    if (!flags.some(f => f !== 0)) return plain;
    let out = '';
    let lineStart = 0;
    while (lineStart <= plain.length) {
        let lineEnd = plain.indexOf('\n', lineStart);
        const hasNewline = lineEnd !== -1;
        if (!hasNewline) lineEnd = plain.length;
        if (lineStart === plain.length && !hasNewline) break;

        // A line is a block quote when its first character says so.
        if ((flags[lineStart] ?? 0) & F_QUOTE) out += MARK_BLOCK_QUOTE;

        // Spaces take a style only when the words on both sides share it, so a
        // marker always touches a word and never floats alone between spaces.
        const eff: number[] = [];
        let prev = 0;
        for (let i = lineStart; i < lineEnd; i++) {
            if (/\s/.test(plain[i])) eff.push(-1);
            else { prev = flags[i] & F_INLINE; eff.push(prev); }
        }
        let next = 0;
        const nextNonSpace: number[] = new Array(eff.length).fill(0);
        for (let k = eff.length - 1; k >= 0; k--) {
            if (eff[k] === -1) nextNonSpace[k] = next; else next = eff[k];
        }
        prev = 0;
        for (let k = 0; k < eff.length; k++) {
            if (eff[k] === -1) eff[k] = prev & nextNonSpace[k]; else prev = eff[k];
        }

        let cur = 0;
        const toggleTo = (want: number) => {
            const diff = cur ^ want;
            if (diff & F_BOLD) out += MARK_BOLD;
            if (diff & F_ITALIC) out += MARK_ITALIC;
            if (diff & F_UNDERLINE) out += MARK_UNDERLINE;
            cur = want;
        };
        for (let i = lineStart; i < lineEnd; i++) {
            toggleTo(eff[i - lineStart]);
            out += plain[i];
        }
        toggleTo(0);
        if (hasNewline) out += '\n';
        lineStart = lineEnd + 1;
    }
    return out;
};

/**
 * The text without markers and, for each of its characters, where that character
 * sits in the marked text. p2m has one extra entry for the end of the text.
 */
export const plainWithMap = (marked: string): { plain: string; p2m: number[] } => {
    let plain = '';
    const p2m: number[] = [];
    for (let i = 0; i < marked.length; i++) {
        if (isMark(marked[i])) continue;
        p2m.push(i);
        plain += marked[i];
    }
    p2m.push(marked.length);
    return { plain, p2m };
};

/** Turns positions found in the marker-free text back into positions in the marked text. */
export const mapRangeToMarked = <T extends { start: number; end: number }>(range: T, p2m: number[]): T => ({
    ...range,
    start: p2m[Math.min(range.start, p2m.length - 1)],
    end: range.end > range.start ? p2m[Math.min(range.end, p2m.length - 1) - 1] + 1 : p2m[Math.min(range.start, p2m.length - 1)],
});

/** A position in the marked text -> the matching position in the marker-free text. */
export const markedToPlainOffset = (marked: string, offset: number): number => {
    let n = 0;
    for (let i = 0; i < Math.min(offset, marked.length); i++) if (!isMark(marked[i])) n++;
    return n;
};

/**
 * Formatting for every character of the marked text (markers included, flagged
 * F_HIDDEN), used to draw the highlight layer so it lines up with the draft box.
 */
export const analyzeMarked = (marked: string): Uint8Array => {
    const out = new Uint8Array(marked.length);
    if (!hasMarks(marked)) return out;
    let cur = 0;
    let lineQuote = false;
    let atLineStart = true;
    for (let i = 0; i < marked.length; i++) {
        const c = marked[i];
        if (c === MARK_BLOCK_QUOTE) {
            if (atLineStart) lineQuote = true;
            out[i] = F_HIDDEN | (lineQuote ? F_QUOTE : 0);
            continue;
        }
        const bit = inlineBit(c);
        if (bit) { cur ^= bit; out[i] = F_HIDDEN | (lineQuote ? F_QUOTE : 0); continue; }
        if (c === '\n') {
            out[i] = lineQuote ? F_QUOTE : 0;
            cur = 0; lineQuote = false; atLineStart = true;
        } else {
            out[i] = cur | (lineQuote ? F_QUOTE : 0);
            atLineStart = false;
        }
    }
    return out;
};

/** Block-quote line groups in the marker-free text: [start, end) with the closing line break included. */
export const blockQuoteRanges = (doc: RichDoc): { start: number; end: number }[] => {
    const ranges: { start: number; end: number }[] = [];
    const { plain, flags } = doc;
    let lineStart = 0;
    while (lineStart < plain.length) {
        let lineEnd = plain.indexOf('\n', lineStart);
        lineEnd = lineEnd === -1 ? plain.length : lineEnd + 1;
        if (flags[lineStart] & F_QUOTE) {
            const last = ranges[ranges.length - 1];
            if (last && last.end === lineStart) last.end = lineEnd;
            else ranges.push({ start: lineStart, end: lineEnd });
        }
        lineStart = lineEnd;
    }
    return ranges;
};

// ---------------------------------------------------------------------------
// Edits
// ---------------------------------------------------------------------------

const lineBounds = (plain: string, pos: number): { start: number; end: number } => {
    const start = plain.lastIndexOf('\n', pos - 1) + 1;
    let end = plain.indexOf('\n', pos);
    if (end === -1) end = plain.length;
    return { start, end };
};

/** A line is either all block quote or not at all; its first character decides. */
export const normalizeLines = (doc: RichDoc): RichDoc => {
    const { plain } = doc;
    const flags = doc.flags.slice();
    let lineStart = 0;
    while (lineStart < plain.length) {
        let lineEnd = plain.indexOf('\n', lineStart);
        lineEnd = lineEnd === -1 ? plain.length : lineEnd + 1;
        const quote = flags[lineStart] & F_QUOTE;
        for (let i = lineStart; i < lineEnd; i++) flags[i] = (flags[i] & ~F_QUOTE) | quote;
        lineStart = lineEnd;
    }
    return { plain, flags };
};

/** Replace [start, end) with text. New characters take the given inline style and the line's quote state. */
export const replaceRange = (doc: RichDoc, start: number, end: number, text: string, inline = 0): RichDoc => {
    const { start: ls } = lineBounds(doc.plain, start);
    const quote = (doc.flags[ls] ?? 0) & F_QUOTE;
    const newFlags = Array.from(text, c => (c === '\n' ? 0 : inline) | quote);
    return {
        plain: doc.plain.slice(0, start) + text + doc.plain.slice(end),
        flags: [...doc.flags.slice(0, start), ...newFlags, ...doc.flags.slice(end)],
    };
};

/** Pressing Enter. Enter at the end of a block quote leaves the quote. */
export const insertLineBreak = (doc: RichDoc, start: number, end: number): RichDoc => {
    const { start: ls } = lineBounds(doc.plain, start);
    const inQuote = !!((doc.flags[ls] ?? 0) & F_QUOTE);
    const plain = doc.plain.slice(0, start) + '\n' + doc.plain.slice(end);
    const flags = [...doc.flags.slice(0, start), inQuote && start > ls ? F_QUOTE : 0, ...doc.flags.slice(end)];
    if (inQuote) {
        // What is left on the new line after the cursor
        let tailEnd = plain.indexOf('\n', start + 1);
        if (tailEnd === -1) tailEnd = plain.length;
        const tailIsEmpty = plain.slice(start + 1, tailEnd).trim().length === 0;
        if (tailIsEmpty || start === ls) {
            const from = start === ls ? start : start + 1;
            const to = start === ls ? start + 1 : Math.min(tailEnd + 1, plain.length);
            for (let i = from; i < to; i++) flags[i] &= ~F_QUOTE;
        }
    }
    return { plain, flags };
};

/** Bold / italic / underline for [start, end). Turns it off only if all of it already has it. */
export const toggleInline = (doc: RichDoc, start: number, end: number, bit: number): RichDoc => {
    let allOn = true;
    let any = false;
    for (let i = start; i < end; i++) {
        if (doc.plain[i] === '\n') continue;
        any = true;
        if (!(doc.flags[i] & bit)) { allOn = false; break; }
    }
    if (!any) return doc;
    const flags = doc.flags.slice();
    for (let i = start; i < end; i++) {
        if (doc.plain[i] === '\n') continue;
        flags[i] = allOn ? flags[i] & ~bit : flags[i] | bit;
    }
    return { plain: doc.plain, flags };
};

/** The inline style shared by all of [start, end), or the style just before a cursor. */
export const inlineFlagsAt = (doc: RichDoc, start: number, end: number): number => {
    if (start === end) {
        // At the start of a line the cursor takes the style of the first word.
        if (start === 0 || doc.plain[start - 1] === '\n') {
            return start < doc.plain.length && doc.plain[start] !== '\n' ? doc.flags[start] & F_INLINE : 0;
        }
        return doc.flags[start - 1] & F_INLINE;
    }
    let common = F_INLINE;
    let any = false;
    for (let i = start; i < end; i++) {
        if (doc.plain[i] === '\n') continue;
        any = true;
        common &= doc.flags[i];
    }
    return any ? common : 0;
};

export const isQuoteAt = (doc: RichDoc, pos: number): boolean => {
    const { start } = lineBounds(doc.plain, Math.min(pos, doc.plain.length));
    return !!((doc.flags[start] ?? 0) & F_QUOTE);
};

const setLineQuote = (flags: number[], plain: string, lineStart: number, on: boolean) => {
    let end = plain.indexOf('\n', lineStart);
    end = end === -1 ? plain.length : end + 1;
    for (let i = lineStart; i < end; i++) flags[i] = on ? flags[i] | F_QUOTE : flags[i] & ~F_QUOTE;
};

const OPEN_QUOTES = '"“';
const CLOSE_QUOTES = '"”';

/**
 * Moves [start, end) onto its own line and formats it as a block quote, following
 * MLA: no quotation marks, and the citation after the final period.
 * Returns the new document and where the cursor should go (end of the quote).
 */
export const extractBlockQuote = (doc: RichDoc, start: number, end: number): { doc: RichDoc; cursor: number } => {
    const { plain, flags } = doc;
    const line = lineBounds(plain, start);
    end = Math.min(end, line.end);
    while (start < end && /\s/.test(plain[start])) start++;
    while (end > start && /\s/.test(plain[end - 1])) end--;
    if (start >= end) return { doc, cursor: start };

    type Ch = { c: string; f: number };
    const take = (a: number, b: number): Ch[] => Array.from({ length: Math.max(0, b - a) }, (_, k) => ({ c: plain[a + k], f: flags[a + k] & F_INLINE }));
    const lit = (s: string): Ch[] => Array.from(s, c => ({ c, f: 0 }));

    // Quotation marks come off a block quote.
    let qs = start;
    let qe = end;
    if (OPEN_QUOTES.includes(plain[qs]) && CLOSE_QUOTES.includes(plain[qe - 1]) && qe - qs >= 2) { qs++; qe--; }
    let quote = take(qs, qe);

    // A citation right after the quote moves with it, and goes after the final period.
    let tailStart = end;
    const after = plain.slice(end, line.end);
    const cite = after.match(/^\s*(\([^()\n]*\))([.?!])?/);
    if (cite) {
        const citeStart = end + after.indexOf('(');
        const citeChars = take(citeStart, citeStart + cite[1].length);
        const lastChar = quote.length ? quote[quote.length - 1].c : '';
        if (!/[.?!…]/.test(lastChar)) {
            if (/[,;:]/.test(lastChar)) quote = quote.slice(0, -1);
            quote = [...quote, ...lit(cite[2] || '.')];
        }
        quote = [...quote, ...lit(' '), ...citeChars];
        tailStart = end + cite[0].length;
    }

    let headEnd = start;
    while (headEnd > line.start && /[ \t]/.test(plain[headEnd - 1])) headEnd--;
    while (tailStart < line.end && /[ \t]/.test(plain[tailStart])) tailStart++;

    const head = take(line.start, headEnd);
    const tail = take(tailStart, line.end);
    const hasLineBreakAfter = line.end < plain.length;

    const outPlain: string[] = [];
    const outFlags: number[] = [];
    const push = (chars: Ch[], extra: number) => chars.forEach(ch => { outPlain.push(ch.c); outFlags.push(ch.f | extra); });

    push(head, 0);
    if (head.length > 0) { outPlain.push('\n'); outFlags.push(0); }
    push(quote, F_QUOTE);
    const cursorInLine = outPlain.length;
    if (tail.length > 0 || hasLineBreakAfter) { outPlain.push('\n'); outFlags.push(F_QUOTE); }
    push(tail, 0);
    // When there is text after the quote, the line's own line break follows that text.
    const restStart = tail.length > 0 ? line.end : (hasLineBreakAfter ? line.end + 1 : line.end);

    const newPlain = plain.slice(0, line.start) + outPlain.join('') + plain.slice(restStart);
    const newFlags = [...flags.slice(0, line.start), ...outFlags, ...flags.slice(restStart)];
    return { doc: { plain: newPlain, flags: newFlags }, cursor: line.start + cursorInLine };
};

/**
 * The block-quote button. With part of a line selected, that part becomes a block
 * quote on its own line. Otherwise the selected lines switch between quote and normal.
 */
export const toggleBlockQuote = (doc: RichDoc, start: number, end: number): { doc: RichDoc; cursor: number | null } => {
    const { plain } = doc;
    const first = lineBounds(plain, start);
    const last = lineBounds(plain, end);
    const oneLine = first.start === last.start;
    const lineIsQuote = isQuoteAt(doc, start);
    const coversWholeLine = plain.slice(first.start, start).trim() === '' && plain.slice(end, first.end).trim() === '';

    if (oneLine && start !== end && !lineIsQuote && !coversWholeLine) {
        return extractBlockQuote(doc, start, end);
    }

    const lineStarts: number[] = [];
    for (let ls = first.start; ls <= last.start; ) {
        lineStarts.push(ls);
        const nl = plain.indexOf('\n', ls);
        if (nl === -1) break;
        ls = nl + 1;
    }
    const nonEmpty = lineStarts.filter(ls => lineBounds(plain, ls).end > ls);
    const targets = nonEmpty.length > 0 ? nonEmpty : lineStarts;
    const allQuote = targets.every(ls => (doc.flags[ls] ?? 0) & F_QUOTE);
    const flags = doc.flags.slice();
    targets.forEach(ls => setLineQuote(flags, plain, ls, !allQuote));
    return { doc: { plain, flags }, cursor: null };
};

/**
 * For the "Make it a block quote" button in the guidance panel: formats the quote
 * at [start, end) of the marked draft text and returns the new draft text.
 */
export const formatRangeAsBlockQuote = (marked: string, start: number, end: number): string => {
    const doc = parseMarked(marked);
    const s = markedToPlainOffset(marked, start);
    const e = markedToPlainOffset(marked, end);
    return composeMarked(extractBlockQuote(doc, s, e).doc);
};

// ---------------------------------------------------------------------------
// HTML for the draft box
// ---------------------------------------------------------------------------

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const inlineStyleFor = (f: number): string =>
    `${f & F_BOLD ? 'font-weight:700;' : ''}${f & F_ITALIC ? 'font-style:italic;' : ''}${f & F_UNDERLINE ? 'text-decoration:underline;' : ''}`;

/** One block per line; styled text in spans. The draft box and this function must agree exactly. */
export const docToHtml = (doc: RichDoc): string => {
    const { plain, flags } = doc;
    let html = '';
    let lineStart = 0;
    for (;;) {
        let lineEnd = plain.indexOf('\n', lineStart);
        const last = lineEnd === -1;
        if (last) lineEnd = plain.length;
        const quote = ((flags[lineStart] ?? 0) & F_QUOTE) && (lineEnd > lineStart || !last);
        html += quote ? `<div data-l="1" data-bq="1" style="margin-left:${BLOCK_QUOTE_INDENT}">` : '<div data-l="1">';
        if (lineEnd === lineStart) {
            html += '<br>';
        } else {
            let i = lineStart;
            while (i < lineEnd) {
                const f = flags[i] & F_INLINE;
                let j = i + 1;
                while (j < lineEnd && (flags[j] & F_INLINE) === f) j++;
                const text = escapeHtml(plain.slice(i, j));
                html += f ? `<span data-f="${f}" style="${inlineStyleFor(f)}">${text}</span>` : text;
                i = j;
            }
        }
        html += '</div>';
        if (last) break;
        lineStart = lineEnd + 1;
    }
    return html;
};
