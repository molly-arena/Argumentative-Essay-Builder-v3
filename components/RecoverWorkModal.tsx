import React, { useEffect, useState } from 'react';
import { ParagraphType } from '../types';
import { WorkVersion, getWorkHistory, workVersionPlainText } from '../services/workHistory';
import { toPlainText } from '../services/richText';

interface RecoverWorkModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** The paragraph being written right now, if any. Only matching copies can be put back. */
    currentParagraphType: ParagraphType | null;
    /** Puts a copy back into the draft box. Left out when no paragraph is open. */
    onRestore?: (version: WorkVersion) => void;
}

const PARA_LABELS: Record<ParagraphType, string> = {
    introduction: 'Introduction',
    body1: 'Body 1',
    body2: 'Body 2',
    body3: 'Body 3',
    conclusion: 'Conclusion',
};

const REASON_LABELS: Record<WorkVersion['reason'], string> = {
    'typing': 'Saved while typing',
    'next': 'Saved when you clicked Next',
    'before-delete': 'Saved just before text was removed',
    'before-restore': 'Saved just before you put back an older copy',
};

const formatWhen = (time: number) => {
    const d = new Date(time);
    const today = new Date().toDateString() === d.toDateString();
    const clock = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return today ? `Today, ${clock}` : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${clock}`;
};

const RecoverWorkModal: React.FC<RecoverWorkModalProps> = ({ isOpen, onClose, currentParagraphType, onRestore }) => {
    const [versions, setVersions] = useState<WorkVersion[]>([]);
    const [openId, setOpenId] = useState<string | null>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setVersions(getWorkHistory().slice().reverse());
            setOpenId(null);
            setCopiedId(null);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const textOf = (v: WorkVersion) => toPlainText(workVersionPlainText(v));

    const copy = async (v: WorkVersion) => {
        try {
            await navigator.clipboard.writeText(textOf(v));
            setCopiedId(v.id);
        } catch {
            setCopiedId(null);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-[700] p-4 overflow-y-auto" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-black text-slate-800">Get back lost work</h2>
                        <p className="text-slate-600 mt-1">
                            The app keeps copies of your writing as you work. Find the copy you want, then put it back or copy it.
                        </p>
                    </div>
                    <button onClick={onClose} className="text-slate-500 font-bold hover:text-slate-800 px-3 py-1.5 rounded-lg border border-slate-200">Close</button>
                </div>

                <div className="px-6 py-4 space-y-3">
                    {versions.length === 0 && (
                        <p className="text-slate-500 font-medium py-8 text-center">No copies yet. They appear here once you start typing a paragraph.</p>
                    )}
                    {versions.map(v => {
                        const isOpenRow = openId === v.id;
                        const text = textOf(v);
                        const canRestore = !!onRestore && !!currentParagraphType && v.paragraphType === currentParagraphType;
                        return (
                            <div key={v.id} className="border-2 border-slate-100 rounded-xl overflow-hidden">
                                <button onClick={() => setOpenId(isOpenRow ? null : v.id)} className="w-full text-left p-4 hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center justify-between gap-3 flex-wrap">
                                        <span className="font-black text-slate-800">{formatWhen(v.time)}</span>
                                        <span className="text-sm font-bold text-slate-500">
                                            {v.paragraphType ? PARA_LABELS[v.paragraphType] : 'Draft'}{v.stepTitle ? ` · ${v.stepTitle}` : ''} · {v.words} words
                                        </span>
                                    </div>
                                    <p className="text-xs font-bold text-indigo-500 mt-1">{REASON_LABELS[v.reason]}</p>
                                    {!isOpenRow && <p className="text-slate-600 mt-2 line-clamp-2">{text}</p>}
                                </button>
                                {isOpenRow && (
                                    <div className="px-4 pb-4 space-y-3">
                                        <p className="text-slate-800 whitespace-pre-wrap bg-slate-50 rounded-lg p-4 max-h-72 overflow-y-auto">{text}</p>
                                        <div className="flex flex-wrap gap-2">
                                            {canRestore && (
                                                <button onClick={() => { onRestore!(v); onClose(); }} className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-black hover:bg-indigo-700">
                                                    Put this back in my draft
                                                </button>
                                            )}
                                            <button onClick={() => copy(v)} className="bg-white border-2 border-indigo-100 text-indigo-700 px-5 py-2.5 rounded-lg font-black hover:bg-indigo-50">
                                                {copiedId === v.id ? 'Copied!' : 'Copy the text'}
                                            </button>
                                        </div>
                                        {canRestore ? (
                                            <p className="text-xs text-slate-500">Putting this back replaces what is in your draft box now. What is there now is kept as a copy too, so you can switch back.</p>
                                        ) : (
                                            <p className="text-xs text-slate-500">To put this back, open {v.paragraphType ? `your ${PARA_LABELS[v.paragraphType]} paragraph` : 'the paragraph'} first, or copy the text and paste it where you need it.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default RecoverWorkModal;
