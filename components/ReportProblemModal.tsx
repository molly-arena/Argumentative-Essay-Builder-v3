import React, { useState } from 'react';
import { ParagraphType } from '../types';

// ── Paste your Google Apps Script deployment URL here after setup ───────────
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbytvmSS7N9WmG0vi44c3TIq52mgkl3VlObmI7HvnCcJe8B8TSVgFV5YKeiUb-V_7ssk/exec';
// ───────────────────────────────────────────────────────────────────────────

export interface AppStateSnapshot {
    view: string;
    paragraphType: ParagraphType | null;
    stepIndex: number;
    stepTitle: string;
    isRevisionMode: boolean;
    revisionPhase: string | null;
    subScreen: string;
    draftTextPreview: string;
    wordCount: number;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    appState: AppStateSnapshot;
}

type SendState = 'idle' | 'sending' | 'success' | 'error';

const PARA_LABELS: Record<ParagraphType, string> = {
    introduction: 'Introduction',
    body1: 'Body Paragraph 1',
    body2: 'Body Paragraph 2',
    body3: 'Body Paragraph 3',
    conclusion: 'Conclusion',
};

const ReportProblemModal: React.FC<Props> = ({ isOpen, onClose, appState }) => {
    const [description, setDescription] = useState('');
    const [sendState, setSendState] = useState<SendState>('idle');

    if (!isOpen) return null;

    const paraLabel = appState.paragraphType ? PARA_LABELS[appState.paragraphType] : null;
    const modeLabel = appState.isRevisionMode ? 'Revision' : 'Writing';
    const now = new Date().toLocaleString();
    const browser = navigator.userAgent;

    const buildBody = () => [
        `What went wrong:`,
        description.trim() || '(not described)',
        ``,
        `--- App State ---`,
        `Screen: ${appState.view}`,
        appState.subScreen ? `Sub-screen: ${appState.subScreen}` : null,
        paraLabel ? `Paragraph: ${paraLabel}` : null,
        appState.stepTitle ? `Step: ${appState.stepTitle} (index ${appState.stepIndex})` : null,
        `Mode: ${modeLabel}`,
        appState.revisionPhase ? `Revision phase: ${appState.revisionPhase}` : null,
        appState.draftTextPreview ? `Draft text (first 200 chars):\n${appState.draftTextPreview}` : null,
        `Word count: ${appState.wordCount}`,
        ``,
        `--- Environment ---`,
        `Timestamp: ${now}`,
        `Browser: ${browser}`,
    ].filter(l => l !== null).join('\n');

    const handleSend = async () => {
        setSendState('sending');
        try {
            await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                // Google Apps Script requires text/plain to avoid a CORS preflight
                headers: { 'Content-Type': 'text/plain' },
                body: JSON.stringify({
                    subject: '[Essay Builder] Problem Report',
                    body: buildBody(),
                }),
            });
            setSendState('success');
        } catch {
            setSendState('error');
        }
    };

    const handleClose = () => {
        setSendState('idle');
        setDescription('');
        onClose();
    };

    // ── Success screen ────────────────────────────────────────────────────────
    if (sendState === 'success') {
        return (
            <div className="fixed inset-0 bg-black/40 z-[600] flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center">
                    <div className="text-4xl mb-3">✅</div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Report sent!</h2>
                    <p className="text-sm text-slate-500 mb-6">
                        Thanks for letting us know. We'll look into it and fix it.
                    </p>
                    <button
                        onClick={handleClose}
                        className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
                    >
                        Done
                    </button>
                </div>
            </div>
        );
    }

    // ── Error screen ──────────────────────────────────────────────────────────
    if (sendState === 'error') {
        return (
            <div className="fixed inset-0 bg-black/40 z-[600] flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center">
                    <div className="text-4xl mb-3">⚠️</div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Couldn't send report</h2>
                    <p className="text-sm text-slate-500 mb-6">
                        Something went wrong. You can try again or just let your teacher know directly.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={() => setSendState('idle')}
                            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
                        >
                            Try again
                        </button>
                        <button
                            onClick={handleClose}
                            className="px-5 py-2.5 rounded-xl border-2 border-slate-200 text-slate-500 hover:bg-slate-50 font-semibold transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // ── Main form ─────────────────────────────────────────────────────────────
    return (
        <div className="fixed inset-0 bg-black/40 z-[600] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Report a Problem</h2>
                        <p className="text-sm text-slate-500 mt-0.5">
                            Describe what happened. App info is added automatically.
                        </p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="text-slate-300 hover:text-slate-500 transition-colors ml-3 mt-0.5"
                        aria-label="Close"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <textarea
                    className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:border-indigo-400 transition-colors"
                    rows={4}
                    placeholder="e.g. I clicked Next and nothing happened…"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    autoFocus
                    disabled={sendState === 'sending'}
                />

                {/* State preview */}
                <div className="mt-3 bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-500 space-y-0.5">
                    <p className="font-semibold text-slate-600 mb-1">Info sent automatically:</p>
                    <p>
                        <span className="text-slate-400">Screen:</span>{' '}
                        {appState.view}{appState.subScreen ? ` › ${appState.subScreen}` : ''}
                    </p>
                    {paraLabel && (
                        <p><span className="text-slate-400">Paragraph:</span> {paraLabel}</p>
                    )}
                    {appState.stepTitle && (
                        <p><span className="text-slate-400">Step:</span> {appState.stepTitle}</p>
                    )}
                    <p>
                        <span className="text-slate-400">Mode:</span>{' '}
                        {modeLabel}{appState.revisionPhase ? ` (${appState.revisionPhase})` : ''}
                    </p>
                    {appState.wordCount > 0 && (
                        <p><span className="text-slate-400">Words typed:</span> {appState.wordCount}</p>
                    )}
                    <p><span className="text-slate-400">Time:</span> {now}</p>
                </div>

                <div className="flex gap-3 mt-4">
                    <button
                        onClick={handleSend}
                        disabled={sendState === 'sending' || !APPS_SCRIPT_URL}
                        className="flex-1 bg-indigo-600 text-white font-bold py-2.5 rounded-xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors text-sm flex items-center justify-center gap-2"
                    >
                        {sendState === 'sending' ? (
                            <>
                                <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                                </svg>
                                Sending…
                            </>
                        ) : 'Send Report'}
                    </button>
                    <button
                        onClick={handleClose}
                        disabled={sendState === 'sending'}
                        className="px-4 py-2.5 rounded-xl border-2 border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-60 font-semibold transition-colors text-sm"
                    >
                        Cancel
                    </button>
                </div>

                {!APPS_SCRIPT_URL && (
                    <p className="text-xs text-amber-500 mt-3 text-center">
                        ⚠️ Apps Script URL not configured yet.
                    </p>
                )}
            </div>
        </div>
    );
};

export default ReportProblemModal;
