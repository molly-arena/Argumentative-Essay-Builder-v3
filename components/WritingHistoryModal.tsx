import React, { useState } from 'react';
import { WritingSnapshot } from '../types';

interface WritingHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    draftName: string;
    snapshots: WritingSnapshot[];
}

// ─── Mock data (used when snapshots prop is empty, for preview/demo) ──────────

const MOCK_SNAPSHOTS: WritingSnapshot[] = [
    {
        id: 's1', timestamp: new Date('2026-06-05T14:15:00').getTime(),
        stepId: 'hook', stepTitle: 'Hook Your Reader', paragraphType: 'introduction',
        draftText: '',
        wordCount: 0, trigger: 'next',
    },
    {
        id: 's2', timestamp: new Date('2026-06-05T14:23:00').getTime(),
        stepId: 'hook', stepTitle: 'Hook Your Reader', paragraphType: 'introduction',
        draftText: 'Have you ever stayed up until midnight trying to finish a worksheet that seemed pointless?',
        wordCount: 16, trigger: 'next',
    },
    {
        id: 's3', timestamp: new Date('2026-06-05T14:28:00').getTime(),
        stepId: 'bridge_background', stepTitle: 'Bridge — Background Info', paragraphType: 'introduction',
        draftText: 'Have you ever stayed up until midnight trying to finish a worksheet that seemed pointless? Students across the country are spending hours every night on homework assigned by their schools.',
        wordCount: 32, trigger: 'next',
    },
    {
        id: 's4', timestamp: new Date('2026-06-05T14:31:00').getTime(),
        stepId: 'bridge_debate', stepTitle: 'Bridge — Sum Up the Debate', paragraphType: 'introduction',
        draftText: 'Have you ever stayed up until midnight trying to finish a worksheet that seemed pointless? Students across the country are spending hours every night on homework assigned by their schools. Some people believe homework builds responsibility and reinforces learning, but others argue it creates unnecessary stress and eats into family time.',
        wordCount: 54, trigger: 'next',
    },
    {
        id: 's5', timestamp: new Date('2026-06-05T14:35:00').getTime(),
        stepId: 'thesis', stepTitle: 'Thesis Statement', paragraphType: 'introduction',
        draftText: 'Have you ever stayed up until midnight trying to finish a worksheet that seemed pointless? Students across the country are spending hours every night on homework assigned by their schools. Some people believe homework builds responsibility and reinforces learning, but others argue it creates unnecessary stress and eats into family time. Schools should eliminate homework because it causes student burnout, reduces time for creative activities, and has little proven benefit on academic achievement.',
        wordCount: 78, trigger: 'next',
    },
    {
        id: 's6', timestamp: new Date('2026-06-05T14:38:00').getTime(),
        stepId: 'thesis', stepTitle: 'Thesis Statement (revised)', paragraphType: 'introduction',
        draftText: 'Have you ever stayed up until midnight finishing an assignment that felt pointless? Students across the country spend hours every night on homework. Some people believe homework builds responsibility and reinforces learning, but others argue it creates unnecessary stress and cuts into family time. Schools should eliminate nightly homework because it leads to student burnout, reduces time for creative exploration, and has little proven benefit on academic outcomes.',
        wordCount: 74, trigger: 'save',
    },
    {
        id: 's7', timestamp: new Date('2026-06-05T14:42:00').getTime(),
        stepId: 'flow_check', stepTitle: 'Check the Flow', paragraphType: 'introduction',
        draftText: 'Have you ever stayed up until midnight finishing an assignment that felt pointless? Students across the country spend hours every night on homework. Some people believe homework builds responsibility and reinforces learning, but others argue it creates unnecessary stress and cuts into family time. Schools should eliminate nightly homework because it leads to student burnout, reduces time for creative exploration, and has little proven benefit on academic outcomes.',
        wordCount: 74, trigger: 'next',
    },
    {
        id: 's8', timestamp: new Date('2026-06-05T14:47:00').getTime(),
        stepId: 'complete', stepTitle: 'Paragraph Complete', paragraphType: 'introduction',
        draftText: 'Have you ever stayed up until midnight finishing an assignment that felt pointless? Students across the country spend hours every night on homework. Some people believe homework builds responsibility and reinforces learning, but others argue it creates unnecessary stress and cuts into family time. Schools should eliminate nightly homework because it leads to student burnout, reduces time for creative exploration, and has little proven benefit on academic outcomes.',
        wordCount: 74, trigger: 'complete',
    },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PARA_LABELS: Record<string, string> = {
    introduction: 'Introduction',
    body1: 'Body 1',
    body2: 'Body 2',
    body3: 'Body 3',
    conclusion: 'Conclusion',
};

const PARA_COLORS: Record<string, string> = {
    introduction: 'bg-violet-100 text-violet-700',
    body1:        'bg-blue-100 text-blue-700',
    body2:        'bg-sky-100 text-sky-700',
    body3:        'bg-cyan-100 text-cyan-700',
    conclusion:   'bg-emerald-100 text-emerald-700',
};

const PARA_TIMELINE_COLOR: Record<string, string> = {
    introduction: 'bg-violet-400',
    body1:        'bg-blue-400',
    body2:        'bg-sky-400',
    body3:        'bg-cyan-400',
    conclusion:   'bg-emerald-400',
};

function formatTime(ts: number): string {
    return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDate(ts: number): string {
    return new Date(ts).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function minutesBetween(a: number, b: number): number {
    return Math.round((b - a) / 60000);
}

function totalMinutes(snapshots: WritingSnapshot[]): number {
    if (snapshots.length < 2) return 0;
    return minutesBetween(snapshots[0].timestamp, snapshots[snapshots.length - 1].timestamp);
}

type DiffToken = { word: string; type: 'added' | 'removed' | 'unchanged' };

/**
 * LCS-based word diff. Returns tokens tagged as added, removed, or unchanged.
 * Added = green, Removed = red strikethrough.
 */
function wordDiff(prev: string, next: string): DiffToken[] {
    const prevWords = prev.split(/\s+/).filter(Boolean);
    const nextWords = next.split(/\s+/).filter(Boolean);

    if (prevWords.length === 0) return nextWords.map(w => ({ word: w, type: 'added' }));
    if (nextWords.length === 0) return prevWords.map(w => ({ word: w, type: 'removed' }));

    // Build LCS table
    const m = prevWords.length, n = nextWords.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            dp[i][j] = prevWords[i - 1] === nextWords[j - 1]
                ? dp[i - 1][j - 1] + 1
                : Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }

    // Backtrack
    const result: DiffToken[] = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && prevWords[i - 1] === nextWords[j - 1]) {
            result.unshift({ word: nextWords[j - 1], type: 'unchanged' });
            i--; j--;
        } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
            result.unshift({ word: nextWords[j - 1], type: 'added' });
            j--;
        } else {
            result.unshift({ word: prevWords[i - 1], type: 'removed' });
            i--;
        }
    }
    return result;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

const PrintIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.056 48.056 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z" />
    </svg>
);

const ChevronDown = ({ open }: { open: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
        className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
    </svg>
);

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
);

const TriggerBadge = ({ trigger }: { trigger: WritingSnapshot['trigger'] }) => {
    const map = {
        next:     { label: 'Step completed', color: 'bg-slate-100 text-slate-500' },
        save:     { label: 'Saved',          color: 'bg-green-100 text-green-700' },
        complete: { label: 'Finished',        color: 'bg-indigo-100 text-indigo-700' },
        autosave: { label: 'Auto-saved',      color: 'bg-amber-100 text-amber-700' },
    };
    const { label, color } = map[trigger];
    return <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${color}`}>{label}</span>;
};

// ─── Main Component ───────────────────────────────────────────────────────────

const WritingHistoryModal: React.FC<WritingHistoryModalProps> = ({
    isOpen, onClose, draftName, snapshots: rawSnapshots,
}) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [showDiff, setShowDiff] = useState(true);

    const snapshots = rawSnapshots.length > 0 ? rawSnapshots : MOCK_SNAPSHOTS;
    const firstSnap = snapshots[0];
    const lastSnap  = snapshots[snapshots.length - 1];
    const totalTime = totalMinutes(snapshots);
    const displayName = draftName || 'Homework Policy Essay';

    const handlePrint = () => window.print();

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-start justify-center z-[600] p-4 overflow-y-auto print:p-0 print:bg-white print:block"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 flex flex-col print:shadow-none print:rounded-none print:my-0 print:max-w-none"
                onClick={e => e.stopPropagation()}
            >
                {/* ── Header ── */}
                <div className="px-6 pt-6 pb-4 border-b border-slate-100">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-1">Writing History</p>
                            <h2 className="text-xl font-black text-slate-800 truncate">{displayName}</h2>
                            <p className="text-sm text-slate-400 mt-0.5">
                                {formatDate(firstSnap.timestamp)}
                                {' · '}
                                {formatTime(firstSnap.timestamp)}
                                {' – '}
                                {formatTime(lastSnap.timestamp)}
                            </p>
                        </div>

                        {/* Stats row */}
                        <div className="flex items-center gap-3 text-sm flex-shrink-0">
                            <div className="text-center">
                                <p className="text-lg font-black text-slate-800">{totalTime}</p>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">min</p>
                            </div>
                            <div className="w-px h-8 bg-slate-200" />
                            <div className="text-center">
                                <p className="text-lg font-black text-slate-800">{lastSnap.wordCount}</p>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">words</p>
                            </div>
                            <div className="w-px h-8 bg-slate-200" />
                            <div className="text-center">
                                <p className="text-lg font-black text-slate-800">{snapshots.length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">steps</p>
                            </div>
                        </div>
                    </div>

                    {/* Controls row */}
                    <div className="flex items-center justify-between mt-4">
                        <label className="flex items-center gap-2 text-sm text-slate-500 cursor-pointer select-none">
                            <div
                                onClick={() => setShowDiff(!showDiff)}
                                className={`relative w-9 h-5 rounded-full transition-colors ${showDiff ? 'bg-indigo-500' : 'bg-slate-300'}`}
                            >
                                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${showDiff ? 'translate-x-4' : 'translate-x-0.5'}`} />
                            </div>
                            Highlight new writing
                        </label>
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors print:hidden"
                        >
                            <PrintIcon />
                            Print Report
                        </button>
                    </div>
                </div>

                {/* ── Timeline ── */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
                    {snapshots.map((snap, i) => {
                        const prev         = snapshots[i - 1];
                        const elapsed      = prev ? minutesBetween(prev.timestamp, snap.timestamp) : 0;
                        const wordDelta    = snap.wordCount - (prev?.wordCount ?? 0);
                        const isExpanded   = expandedId === snap.id;
                        const dotColor     = PARA_TIMELINE_COLOR[snap.paragraphType ?? 'introduction'] ?? 'bg-slate-300';
                        const paraLabel    = snap.paragraphType ? PARA_LABELS[snap.paragraphType] : null;
                        const paraChipCls  = snap.paragraphType ? PARA_COLORS[snap.paragraphType] : 'bg-slate-100 text-slate-500';
                        const diffTokens   = showDiff ? wordDiff(prev?.draftText ?? '', snap.draftText) : null;

                        return (
                            <div key={snap.id}>
                                {/* Connector line between steps */}
                                {i > 0 && (
                                    <div className="flex items-center gap-3 h-4 pl-[11px]">
                                        <div className="w-0.5 h-full bg-slate-200 ml-[1px]" />
                                        {elapsed > 0 && (
                                            <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                                <ClockIcon />
                                                {elapsed} min
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Snapshot row */}
                                <button
                                    onClick={() => setExpandedId(isExpanded ? null : snap.id)}
                                    className="w-full text-left flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
                                >
                                    {/* Timeline dot */}
                                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ring-2 ring-white ring-offset-1 ${dotColor}`} />

                                    {/* Step info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-bold text-slate-700 text-sm">{snap.stepTitle}</span>
                                            {paraLabel && (
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${paraChipCls}`}>
                                                    {paraLabel}
                                                </span>
                                            )}
                                            <TriggerBadge trigger={snap.trigger} />
                                        </div>
                                        <p className="text-xs text-slate-400 mt-0.5">{formatTime(snap.timestamp)}</p>
                                    </div>

                                    {/* Word delta */}
                                    <div className="flex-shrink-0 text-right">
                                        {wordDelta !== 0 ? (
                                            <span className={`text-xs font-bold ${wordDelta > 0 ? 'text-green-600' : 'text-rose-500'}`}>
                                                {wordDelta > 0 ? '+' : ''}{wordDelta} words
                                            </span>
                                        ) : (
                                            <span className="text-xs text-slate-300">no change</span>
                                        )}
                                        <p className="text-[10px] text-slate-400">{snap.wordCount} total</p>
                                    </div>

                                    <ChevronDown open={isExpanded} />
                                </button>

                                {/* Expanded: draft text with diff */}
                                {isExpanded && (
                                    <div className="ml-6 mr-2 mb-2 p-4 bg-slate-50 rounded-xl border border-slate-200">
                                        {snap.draftText ? (
                                            <p className="text-sm leading-relaxed text-slate-700 font-serif">
                                                {diffTokens
                                                    ? diffTokens.map((t, ti) => (
                                                        <span key={ti}>
                                                            {t.type === 'added'
                                                                ? <mark className="bg-green-100 text-green-900 rounded px-0.5 not-italic">{t.word}</mark>
                                                                : t.type === 'removed'
                                                                ? <del className="bg-rose-50 text-rose-500 rounded px-0.5 line-through decoration-rose-400">{t.word}</del>
                                                                : <span>{t.word}</span>
                                                            }
                                                            {' '}
                                                        </span>
                                                    ))
                                                    : snap.draftText
                                                }
                                            </p>
                                        ) : (
                                            <p className="text-sm text-slate-400 italic">Nothing written yet at this step.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* ── Footer ── */}
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between print:hidden">
                    <p className="text-xs text-slate-400 max-w-sm">
                        This history shows every step the student completed in the Argumentative Essay Builder, including timestamps and edits.
                    </p>
                    <button
                        onClick={onClose}
                        className="px-5 py-2 rounded-xl font-bold text-slate-500 border-2 border-slate-200 hover:bg-slate-50 text-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WritingHistoryModal;
