import React, { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import {
    RichDoc, parseMarked, composeMarked, docToHtml, replaceRange, insertLineBreak, toggleInline,
    toggleBlockQuote, inlineFlagsAt, isQuoteAt, stripMarks, normalizeLines, F_BOLD, F_ITALIC, F_UNDERLINE, F_QUOTE, F_INLINE,
} from '../services/richText';

// The draft box. It replaces a plain <textarea> so that bold, italic, underline,
// and block quotes can be shown. The rest of the app still gives it one string
// and gets one string back (see services/richText.ts for how formatting is kept
// inside that string).
//
// Typing and deleting inside a line are left to the browser, so spell check, the
// cursor, and selection behave the way they do in any text box. After each
// change the box is read back into text; if the browser left it in an unexpected
// shape, it is redrawn in the standard shape with the cursor kept in place.
//
// Anything that joins lines, splits lines, or replaces a selection is done here
// instead (Enter, deleting a line break, typing over a selection, cut, paste),
// because browsers drop or smear formatting when they do those themselves.

export interface RichDraftEditorHandle {
    /** Bold, italic, or underline (F_BOLD / F_ITALIC / F_UNDERLINE) for the selection. */
    toggleFormat: (bit: number) => void;
    toggleBlockQuote: () => void;
    getSelectedText: () => string;
}

interface RichDraftEditorProps {
    value: string;
    onChange: (text: string) => void;
    onScroll?: () => void;
    /** Which styles apply at the cursor, so the toolbar can show them (F_* flags). */
    onActiveFormatsChange?: (flags: number) => void;
    scrollRef?: React.MutableRefObject<HTMLDivElement | null>;
    className?: string;
    style?: React.CSSProperties;
    ariaLabel?: string;
    /** When true the box shows the draft but cannot be typed in. */
    readOnly?: boolean;
}

const BLOCK_TAGS = new Set(['DIV', 'P', 'LI', 'UL', 'OL', 'BLOCKQUOTE', 'PRE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SECTION', 'ARTICLE']);

interface DomRead {
    doc: RichDoc;
    selStart: number | null;
    selEnd: number | null;
}

/** Reads the box back into text + formatting, and the selection as text positions. */
const readDom = (root: HTMLElement): DomRead => {
    type Line = { text: string; flags: number[]; quote: boolean };
    const lines: Line[] = [];
    let cur: Line | null = null;
    let pos = 0;

    const sel = window.getSelection();
    const hasSel = !!sel && sel.rangeCount > 0 && !!sel.anchorNode && !!sel.focusNode && root.contains(sel.anchorNode) && root.contains(sel.focusNode);
    const aNode = hasSel ? sel!.anchorNode : null;
    const aOff = hasSel ? sel!.anchorOffset : 0;
    const fNode = hasSel ? sel!.focusNode : null;
    const fOff = hasSel ? sel!.focusOffset : 0;
    let aPos: number | null = null;
    let fPos: number | null = null;
    const markPoint = (node: Node, offset: number) => {
        if (node === aNode && offset === aOff) aPos = pos;
        if (node === fNode && offset === fOff) fPos = pos;
    };

    const openLine = (quote: boolean) => {
        if (lines.length > 0) pos++;
        cur = { text: '', flags: [], quote };
        lines.push(cur);
    };
    const ensureLine = (quote: boolean) => { if (!cur) openLine(quote); };
    const quoteOf = (node: Node): boolean => {
        const el = node.nodeType === 1 ? (node as HTMLElement) : node.parentElement;
        const bq = el?.closest('[data-bq]');
        return !!bq && root.contains(bq);
    };

    const walkChildren = (parent: Node, inline: number) => {
        const kids = Array.from(parent.childNodes);
        kids.forEach((child, k) => {
            if (child.nodeType === 3) {
                const quote = quoteOf(child);
                ensureLine(quote);
                const text = child.nodeValue || '';
                markPoint(parent, k);
                if (child === aNode) aPos = pos + Math.min(aOff, text.length);
                if (child === fNode) fPos = pos + Math.min(fOff, text.length);
                const parts = text.split('\n');
                parts.forEach((part, idx) => {
                    if (idx > 0) openLine(quote);
                    cur!.text += part;
                    for (let i = 0; i < part.length; i++) cur!.flags.push(inline);
                    pos += part.length;
                });
                return;
            }
            if (child.nodeType !== 1) return;
            const el = child as HTMLElement;
            const tag = el.tagName;
            if (tag === 'BR') {
                ensureLine(quoteOf(el));
                markPoint(parent, k);
                // A <br> at the end of a line only holds the line open.
                if (el.nextSibling) openLine(quoteOf(el));
                return;
            }
            if (BLOCK_TAGS.has(tag)) {
                cur = null;
                openLine(quoteOf(el));
                markPoint(parent, k);
                walkChildren(el, 0);
                cur = null;
                return;
            }
            let f = inline;
            const dataF = el.getAttribute('data-f');
            if (dataF) f |= parseInt(dataF, 10) || 0;
            if (tag === 'B' || tag === 'STRONG') f |= F_BOLD;
            if (tag === 'I' || tag === 'EM') f |= F_ITALIC;
            if (tag === 'U') f |= F_UNDERLINE;
            ensureLine(quoteOf(el));
            markPoint(parent, k);
            walkChildren(el, f);
        });
        markPoint(parent, kids.length);
    };
    walkChildren(root, 0);

    let plain = '';
    const flags: number[] = [];
    lines.forEach((line, idx) => {
        const q = line.quote ? F_QUOTE : 0;
        plain += line.text;
        line.flags.forEach(f => flags.push(f | q));
        if (idx < lines.length - 1) { plain += '\n'; flags.push(q); }
    });

    if (aPos === null || fPos === null) return { doc: { plain, flags }, selStart: null, selEnd: null };
    const a = Math.min(aPos, plain.length);
    const f = Math.min(fPos, plain.length);
    return { doc: { plain, flags }, selStart: Math.min(a, f), selEnd: Math.max(a, f) };
};

/** Finds the spot in a freshly drawn box that matches a text position. */
const locate = (root: HTMLElement, offset: number): { node: Node; offset: number } => {
    let remaining = Math.max(0, offset);
    const lines = Array.from(root.children) as HTMLElement[];
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        const texts: Text[] = [];
        let len = 0;
        for (let t = walker.nextNode(); t; t = walker.nextNode()) { texts.push(t as Text); len += (t as Text).length; }
        if (remaining <= len || i === lines.length - 1) {
            if (texts.length === 0) return { node: line, offset: 0 };
            let off = Math.min(remaining, len);
            for (const t of texts) {
                if (off <= t.length) return { node: t, offset: off };
                off -= t.length;
            }
            const lastText = texts[texts.length - 1];
            return { node: lastText, offset: lastText.length };
        }
        remaining -= len + 1;
    }
    return { node: root, offset: 0 };
};

const setSelection = (root: HTMLElement, start: number, end: number) => {
    const sel = window.getSelection();
    if (!sel) return;
    const a = locate(root, start);
    const b = start === end ? a : locate(root, end);
    const range = document.createRange();
    range.setStart(a.node, a.offset);
    range.setEnd(b.node, b.offset);
    sel.removeAllRanges();
    sel.addRange(range);
};

const scrollCursorIntoView = (root: HTMLElement) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const node = sel.focusNode;
    const el = node ? (node.nodeType === 1 ? (node as HTMLElement) : node.parentElement) : null;
    const line = el?.closest('[data-l]') as HTMLElement | null;
    if (!line || !root.contains(line)) return;
    const rangeRect = sel.getRangeAt(0).getBoundingClientRect();
    const rect = rangeRect.height > 0 ? rangeRect : line.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const margin = 48;
    if (rect.bottom > box.bottom - margin) root.scrollTop += rect.bottom - (box.bottom - margin);
    else if (rect.top < box.top + 8) root.scrollTop -= box.top + 8 - rect.top;
};

interface Snapshot { marked: string; start: number; end: number; }

const RichDraftEditor = forwardRef<RichDraftEditorHandle, RichDraftEditorProps>(({
    value, onChange, onScroll, onActiveFormatsChange, scrollRef, className, style, ariaLabel, readOnly,
}, ref) => {
    const elRef = useRef<HTMLDivElement | null>(null);
    const lastEmitted = useRef<string | null>(null);
    const composing = useRef(false);
    // A style chosen with nothing selected applies to the next thing typed.
    const pending = useRef<{ pos: number; flags: number } | null>(null);
    const history = useRef<{ stack: Snapshot[]; index: number; typingSince: number }>({ stack: [], index: -1, typingSince: 0 });
    const scratch = useRef<HTMLDivElement | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    const onActiveRef = useRef(onActiveFormatsChange);
    onActiveRef.current = onActiveFormatsChange;
    const lastActive = useRef(-1);

    const reportActive = (flags: number) => {
        if (flags !== lastActive.current) {
            lastActive.current = flags;
            onActiveRef.current?.(flags);
        }
    };

    const draw = (doc: RichDoc, sel?: { start: number; end: number } | null) => {
        const el = elRef.current;
        if (!el) return;
        el.innerHTML = docToHtml(doc);
        if (sel && document.activeElement === el) {
            setSelection(el, sel.start, sel.end);
            scrollCursorIntoView(el);
        }
    };

    const isStandardShape = (el: HTMLElement, doc: RichDoc): string | null => {
        if (!scratch.current) scratch.current = document.createElement('div');
        const html = docToHtml(doc);
        scratch.current.innerHTML = html;
        return el.innerHTML === scratch.current.innerHTML ? null : html;
    };

    const pushHistory = (snap: Snapshot, typing: boolean) => {
        const h = history.current;
        const now = Date.now();
        const top = h.stack[h.index];
        if (top && top.marked === snap.marked) { top.start = snap.start; top.end = snap.end; return; }
        if (typing && h.typingSince > 0 && now - h.typingSince < 1000 && h.index === h.stack.length - 1 && h.index > 0) {
            h.stack[h.index] = snap;
            return;
        }
        h.stack = h.stack.slice(0, h.index + 1);
        h.stack.push(snap);
        if (h.stack.length > 300) h.stack.shift();
        h.index = h.stack.length - 1;
        h.typingSince = typing ? now : 0;
    };

    const commit = (doc: RichDoc, sel: { start: number; end: number }, typing: boolean) => {
        const marked = composeMarked(doc);
        pushHistory({ marked, start: sel.start, end: sel.end }, typing);
        if (marked !== lastEmitted.current) {
            lastEmitted.current = marked;
            onChangeRef.current(marked);
        }
    };

    /** Shows a document this component built itself and reports the change. */
    const applyDoc = (rawDoc: RichDoc, start: number, end: number, typing = false) => {
        const doc = normalizeLines(rawDoc);
        pending.current = null;
        draw(doc, { start, end });
        commit(doc, { start, end }, typing);
    };

    /** An edit made by the app rather than by the browser (Enter, paste, formatting). */
    const applyEdit = (edit: (doc: RichDoc, start: number, end: number) => { doc: RichDoc; start: number; end: number } | null) => {
        const el = elRef.current;
        if (!el) return;
        const read = readDom(el);
        if (read.selStart === null || read.selEnd === null) return;
        const result = edit(read.doc, read.selStart, read.selEnd);
        if (!result) return;
        applyDoc(result.doc, result.start, result.end);
    };

    const handleInput = () => {
        const el = elRef.current;
        if (!el) return;
        const read = readDom(el);
        const sel = { start: read.selStart ?? read.doc.plain.length, end: read.selEnd ?? read.doc.plain.length };
        if (!composing.current) {
            const html = isStandardShape(el, read.doc);
            if (html !== null) {
                el.innerHTML = html;
                if (read.selStart !== null && document.activeElement === el) setSelection(el, sel.start, sel.end);
            }
        }
        pending.current = null;
        commit(read.doc, sel, true);
    };

    const restore = (snap: Snapshot) => {
        const doc = parseMarked(snap.marked);
        pending.current = null;
        draw(doc, { start: Math.min(snap.start, doc.plain.length), end: Math.min(snap.end, doc.plain.length) });
        history.current.typingSince = 0;
        if (snap.marked !== lastEmitted.current) {
            lastEmitted.current = snap.marked;
            onChangeRef.current(snap.marked);
        }
    };
    const undo = () => { const h = history.current; if (h.index > 0) { h.index--; restore(h.stack[h.index]); } };
    const redo = () => { const h = history.current; if (h.index < h.stack.length - 1) { h.index++; restore(h.stack[h.index]); } };

    const lineBreak = () => {
        // A style that was on when Enter was pressed stays on for the new line.
        let carry: { pos: number; flags: number } | null = null;
        applyEdit((doc, s, e) => {
            const style = inlineFlagsAt(doc, s, s);
            const next = insertLineBreak(doc, s, e);
            const newLineIsEmpty = s + 1 >= next.plain.length || next.plain[s + 1] === '\n';
            if (style && newLineIsEmpty) carry = { pos: s + 1, flags: style };
            return { doc: next, start: s + 1, end: s + 1 };
        });
        if (carry) {
            pending.current = carry;
            reportActive((carry as { pos: number; flags: number }).flags);
        }
    };

    const toggleFormat = (bit: number) => {
        const el = elRef.current;
        if (!el) return;
        const read = readDom(el);
        if (read.selStart === null || read.selEnd === null) return;
        if (read.selStart === read.selEnd) {
            const pos = read.selStart;
            const base = pending.current && pending.current.pos === pos ? pending.current.flags : inlineFlagsAt(read.doc, pos, pos);
            pending.current = { pos, flags: base ^ bit };
            reportActive(pending.current.flags | (isQuoteAt(read.doc, pos) ? F_QUOTE : 0));
            return;
        }
        applyEdit((doc, s, e) => ({ doc: toggleInline(doc, s, e, bit), start: s, end: e }));
    };

    const toggleQuote = () => applyEdit((doc, s, e) => {
        const result = toggleBlockQuote(doc, s, e);
        const len = result.doc.plain.length;
        if (result.cursor !== null) return { doc: result.doc, start: result.cursor, end: result.cursor };
        return { doc: result.doc, start: Math.min(s, len), end: Math.min(e, len) };
    });

    useImperativeHandle(ref, () => ({
        toggleFormat,
        toggleBlockQuote: toggleQuote,
        getSelectedText: () => {
            const el = elRef.current;
            const sel = window.getSelection();
            if (!el || !sel || sel.rangeCount === 0 || !sel.anchorNode || !el.contains(sel.anchorNode)) return '';
            return sel.toString();
        },
    }));

    // Text that arrives from the rest of the app (a new step, a saved draft, an
    // inserted placeholder) replaces what is in the box.
    useLayoutEffect(() => {
        const el = elRef.current;
        if (!el || value === lastEmitted.current) return;
        const doc = parseMarked(value);
        let sel: { start: number; end: number } | null = null;
        if (document.activeElement === el && lastEmitted.current !== null) {
            const read = readDom(el);
            if (read.selStart !== null && read.selEnd !== null) {
                // Keep the cursor beside the same words when text is added or removed elsewhere.
                const oldPlain = read.doc.plain;
                const newPlain = doc.plain;
                let prefix = 0;
                const maxPrefix = Math.min(oldPlain.length, newPlain.length);
                while (prefix < maxPrefix && oldPlain[prefix] === newPlain[prefix]) prefix++;
                let suffix = 0;
                while (suffix < maxPrefix - prefix && oldPlain[oldPlain.length - 1 - suffix] === newPlain[newPlain.length - 1 - suffix]) suffix++;
                const move = (p: number) => {
                    if (p <= prefix) return p;
                    if (p >= oldPlain.length - suffix) return p + (newPlain.length - oldPlain.length);
                    return newPlain.length - suffix;
                };
                sel = { start: move(read.selStart), end: move(read.selEnd) };
            }
        }
        lastEmitted.current = value;
        pending.current = null;
        draw(doc, sel);
        const at = sel ?? { start: doc.plain.length, end: doc.plain.length };
        history.current = { stack: [{ marked: value, start: at.start, end: at.end }], index: 0, typingSince: 0 };
    }, [value]);

    // Same fallback as below, for when the box is unlocked after it was first shown locked.
    useEffect(() => {
        const el = elRef.current;
        if (el && !readOnly && el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
    }, [readOnly]);

    useEffect(() => {
        const el = elRef.current;
        if (!el) return;

        // Browsers without plain-text editing fall back to ordinary editing; pasted
        // text and style shortcuts are handled by this component either way.
        if (!readOnly && el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';

        const onBeforeInput = (ev: InputEvent) => {
            if (ev.isComposing || composing.current) return;
            switch (ev.inputType) {
                case 'historyUndo': ev.preventDefault(); undo(); return;
                case 'historyRedo': ev.preventDefault(); redo(); return;
                case 'insertParagraph':
                case 'insertLineBreak': ev.preventDefault(); lineBreak(); return;
                case 'formatBold': ev.preventDefault(); toggleFormat(F_BOLD); return;
                case 'formatItalic': ev.preventDefault(); toggleFormat(F_ITALIC); return;
                case 'formatUnderline': ev.preventDefault(); toggleFormat(F_UNDERLINE); return;
                case 'insertText': {
                    if (!ev.data) return;
                    const read = readDom(el);
                    if (read.selStart === null || read.selEnd === null) return;
                    const { doc, selStart: s, selEnd: e } = read;
                    const text = ev.data;
                    if (s !== e) {
                        // Typing over a selection: the new text takes the style the selection started with.
                        ev.preventDefault();
                        const inline = doc.plain[s] === '\n' ? inlineFlagsAt(doc, s, s) : doc.flags[s] & F_INLINE;
                        applyDoc(replaceRange(doc, s, e, text, inline), s + text.length, s + text.length, true);
                        return;
                    }
                    const p = pending.current;
                    if (!p) return;
                    if (s !== p.pos) { pending.current = null; return; }
                    ev.preventDefault();
                    applyDoc(replaceRange(doc, s, s, text, p.flags), s + text.length, s + text.length, true);
                    return;
                }
                default: {
                    const type = ev.inputType;
                    if (type.startsWith('format')) { ev.preventDefault(); return; }
                    if (!type.startsWith('delete')) return;
                    const read = readDom(el);
                    if (read.selStart === null || read.selEnd === null) return;
                    const { doc, selStart: s, selEnd: e } = read;
                    if (s !== e) {
                        ev.preventDefault();
                        applyDoc(replaceRange(doc, s, e, ''), s, s);
                    } else if (type.endsWith('Backward') && s > 0 && doc.plain[s - 1] === '\n') {
                        // Backspace at the start of a line joins it to the line above.
                        ev.preventDefault();
                        applyDoc(replaceRange(doc, s - 1, s, ''), s - 1, s - 1);
                    } else if (type.endsWith('Forward') && doc.plain[s] === '\n') {
                        ev.preventDefault();
                        applyDoc(replaceRange(doc, s, s + 1, ''), s, s);
                    }
                }
            }
        };

        const onSelectionChange = () => {
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !sel.anchorNode || !el.contains(sel.anchorNode)) return;
            const read = readDom(el);
            if (read.selStart === null || read.selEnd === null) return;
            const p = pending.current;
            if (p && !(read.selStart === p.pos && read.selEnd === p.pos)) pending.current = null;
            const inline = pending.current ? pending.current.flags : inlineFlagsAt(read.doc, read.selStart, read.selEnd);
            reportActive(inline | (isQuoteAt(read.doc, read.selStart) ? F_QUOTE : 0));
        };

        el.addEventListener('beforeinput', onBeforeInput as EventListener);
        document.addEventListener('selectionchange', onSelectionChange);
        return () => {
            el.removeEventListener('beforeinput', onBeforeInput as EventListener);
            document.removeEventListener('selectionchange', onSelectionChange);
        };
        // The handlers only use refs, so they never go stale.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.nativeEvent.isComposing || composing.current) return;
        if (e.key === 'Enter') {
            e.preventDefault();
            lineBreak();
            return;
        }
        const mod = e.metaKey || e.ctrlKey;
        if (!mod || e.altKey) return;
        const key = e.key.toLowerCase();
        if (key === 'b' && !e.shiftKey) { e.preventDefault(); toggleFormat(F_BOLD); }
        else if (key === 'i' && !e.shiftKey) { e.preventDefault(); toggleFormat(F_ITALIC); }
        else if (key === 'u' && !e.shiftKey) { e.preventDefault(); toggleFormat(F_UNDERLINE); }
        else if (key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
        else if (key === 'y' && !e.shiftKey) { e.preventDefault(); redo(); }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        const text = stripMarks((e.clipboardData.getData('text/plain') || '').replace(/\r\n?/g, '\n'));
        if (!text) return;
        applyEdit((doc, s, end) => ({
            doc: replaceRange(doc, s, end, text, inlineFlagsAt(doc, s, s)),
            start: s + text.length,
            end: s + text.length,
        }));
    };

    // Copy and cut hand over exactly the selected text, with its line breaks.
    const handleCopyOrCut = (e: React.ClipboardEvent<HTMLDivElement>, cut: boolean) => {
        const el = elRef.current;
        if (!el) return;
        const read = readDom(el);
        if (read.selStart === null || read.selEnd === null || read.selStart === read.selEnd) return;
        e.preventDefault();
        e.clipboardData.setData('text/plain', read.doc.plain.slice(read.selStart, read.selEnd));
        if (cut) applyDoc(replaceRange(read.doc, read.selStart, read.selEnd, ''), read.selStart, read.selStart);
    };

    return (
        <div
            ref={(node) => { elRef.current = node; if (scrollRef) scrollRef.current = node; }}
            contentEditable={(readOnly ? 'false' : 'plaintext-only') as any}
            aria-readonly={readOnly || undefined}
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label={ariaLabel}
            spellCheck={true}
            className={className}
            style={style}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onCopy={(e) => handleCopyOrCut(e, false)}
            onCut={(e) => handleCopyOrCut(e, true)}
            onDrop={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            onCompositionStart={() => { composing.current = true; }}
            onCompositionEnd={() => { composing.current = false; handleInput(); }}
            onScroll={onScroll}
        />
    );
});

RichDraftEditor.displayName = 'RichDraftEditor';
export default RichDraftEditor;
