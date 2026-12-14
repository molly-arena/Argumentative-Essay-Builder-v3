import { ParagraphType } from '../types';

// A safety net for student writing. Copies of the draft box are kept in the browser as the
// student works, separately from Saved Drafts, so that writing which gets deleted (by the
// student or by a bug) can be brought back. Nothing here is ever removed by the app's
// normal saving, Back button or menu.

export type WorkVersionReason = 'typing' | 'next' | 'before-delete' | 'before-restore';

export interface WorkVersion {
    id: string;
    time: number;
    paragraphType: ParagraphType | null;
    stepTitle: string;
    /** The draft box exactly as it was (may hold several paragraphs and the ➜ marker). */
    text: string;
    words: number;
    reason: WorkVersionReason;
}

const KEY = 'essayBuilderWorkHistory_v1';
const MAX_VERSIONS = 60;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
// While a student keeps typing, the newest "typing" copy is updated in place for this long
// before a new copy is started, so one long stretch of typing does not fill the list.
const TYPING_MERGE_MS = 2 * 60 * 1000;

const plain = (text: string) => text.replace(/➜\s?/g, '').trim();
const countWords = (text: string) => { const t = plain(text); return t ? t.split(/\s+/).length : 0; };

export const getWorkHistory = (): WorkVersion[] => {
    try {
        const raw = localStorage.getItem(KEY);
        const list: WorkVersion[] = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
};

const write = (list: WorkVersion[]) => {
    try {
        localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
        // Browser storage is full: keep the newest half and try once more.
        try { localStorage.setItem(KEY, JSON.stringify(list.slice(Math.floor(list.length / 2)))); } catch { /* give up quietly */ }
    }
};

/** Keeps a copy of the draft box. Empty text and exact repeats are ignored. Oldest first. */
export const addWorkVersion = (
    text: string,
    reason: WorkVersionReason,
    paragraphType: ParagraphType | null,
    stepTitle: string
): void => {
    if (!plain(text)) return;
    const now = Date.now();
    let list = getWorkHistory().filter(v => now - v.time < MAX_AGE_MS);
    const last = list[list.length - 1];
    if (last && last.text === text) return;

    const version: WorkVersion = {
        id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
        time: now, paragraphType, stepTitle, text, words: countWords(text), reason,
    };

    // Still typing the same piece of writing: update the newest copy instead of adding one.
    // Only when nothing was removed, so a copy is never replaced by a shorter one.
    const sameStretch = last && reason === 'typing' && last.reason === 'typing'
        && last.paragraphType === paragraphType
        && now - Number(last.id.split('-')[0]) < TYPING_MERGE_MS
        && plain(text).length >= plain(last.text).length;
    if (sameStretch) list[list.length - 1] = { ...version, id: last.id };
    else list.push(version);

    if (list.length > MAX_VERSIONS) list = list.slice(list.length - MAX_VERSIONS);
    write(list);
};

export const workVersionPlainText = (v: WorkVersion): string =>
    v.text.replace(/➜\s?/g, '').replace(/\n{3,}/g, '\n\n').trim();
