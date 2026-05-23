
import React, { useEffect, useState } from 'react';
import { OutlineDraft } from '../types';
import { speak, stopSpeech, subscribe } from '../services/speechService';
import { SpeakerWaveIcon } from './icons';

interface OutlineHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    outlines: OutlineDraft[];
    autoAudio: boolean;
    onArchive?: (id: number, archived: boolean) => void;
}

const ArchiveIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
);

const UnarchiveIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m6 4.125 2.25 2.25m0 0 2.25 2.25m-2.25-2.25 2.25-2.25m-2.25 2.25-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
);

const OutlineHistoryModal: React.FC<OutlineHistoryModalProps> = ({ isOpen, onClose, outlines, autoAudio, onArchive }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [showArchived, setShowArchived] = useState(false);

    const filteredOutlines = outlines.filter(o => !!o.archived === showArchived);

    useEffect(() => {
        if (isOpen && autoAudio) {
            speak("Saved Outlines. Use these to help you draft your essay.");
        }
    }, [isOpen, autoAudio]);

    useEffect(() => {
        const unsubscribe = subscribe((playing) => setIsPlaying(playing));
        return unsubscribe;
    }, []);

    if (!isOpen) return null;

    const handleAudio = () => {
        if (isPlaying) stopSpeech();
        else speak("Saved Outlines. Use these to help you draft your essay.");
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4" onClick={() => { stopSpeech(); onClose(); }}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Saved Outlines</h2>
                            <div className="flex items-center gap-3 mt-1">
                                <button 
                                    onClick={() => setShowArchived(!showArchived)}
                                    className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all border uppercase tracking-wider ${showArchived ? 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'}`}
                                >
                                    {showArchived ? 'View Active' : 'View Archived'}
                                </button>
                                <p className="text-slate-500 text-xs italic">Use these to help you draft your essay.</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleAudio}
                            className={`p-2 rounded-full transition-colors ${isPlaying ? 'bg-indigo-100 text-indigo-600' : 'text-indigo-300 hover:text-indigo-600 hover:bg-slate-50'}`}
                        >
                            <SpeakerWaveIcon className="w-6 h-6" />
                        </button>
                    </div>
                    <button onClick={() => { stopSpeech(); onClose(); }} className="text-slate-400 hover:text-slate-600 text-2xl font-bold">&times;</button>
                </div>

                <div className="flex-grow overflow-y-auto p-6 bg-slate-50 space-y-6">
                    {filteredOutlines.length === 0 ? (
                        <p className="text-center text-slate-500 py-10">{showArchived ? 'No archived outlines found.' : 'No saved outlines found.'}</p>
                    ) : (
                        filteredOutlines.map(outline => (
                            <div key={outline.id} className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-bold text-indigo-700">{outline.topic || "Untitled Topic"}</h3>
                                    {onArchive && (
                                        <button 
                                            onClick={() => onArchive(outline.id, !outline.archived)}
                                            className={`text-[10px] font-black px-2 py-1 rounded border uppercase tracking-wider flex items-center gap-1 transition-colors ${outline.archived ? 'text-green-600 border-green-200 hover:bg-green-50' : 'text-slate-400 border-slate-200 hover:text-amber-600 hover:bg-amber-50'}`}
                                        >
                                            {outline.archived ? <><UnarchiveIcon /> Unarchive</> : <><ArchiveIcon /> Archive</>}
                                        </button>
                                    )}
                                </div>
                                <p className="text-xs text-slate-400 mb-4">Last Modified: {new Date(outline.lastModified).toLocaleString()}</p>
                                
                                <div className="mb-4">
                                    <span className="font-bold text-slate-700 block mb-1">Thesis:</span>
                                    <div className="p-3 bg-indigo-50 rounded border border-indigo-100 text-slate-800">
                                        {outline.thesis || "(No thesis)"}
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse border border-slate-300 text-sm">
                                        <thead>
                                            <tr className="bg-slate-200 text-slate-700">
                                                <th className="border border-slate-300 p-2">Section</th>
                                                <th className="border border-slate-300 p-2">Evidence</th>
                                                <th className="border border-slate-300 p-2">Analysis/Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {outline.rows.map((row, idx) => (
                                                <tr key={idx}>
                                                    <td className="border border-slate-300 p-2 font-medium bg-slate-50 w-1/4">
                                                        <div className="text-indigo-700">{row.section}</div>
                                                        {/* Fixed: changed row.claim to row.topic based on OutlineRow interface */}
                                                        <div className="text-xs text-slate-500 font-normal mt-1">{row.topic}</div>
                                                    </td>
                                                    <td className="border border-slate-300 p-2 w-1/3 align-top">
                                                        <ul className="list-disc pl-4 space-y-1">
                                                            {/* Fixed: map over evidenceLines instead of referencing non-existent properties */}
                                                            {row.evidenceLines.filter(ev => ev.cite || ev.quote).map((ev, evIdx) => (
                                                                <li key={evIdx}>
                                                                    {ev.cite}{ev.quote ? `: "${ev.quote}"` : ''}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </td>
                                                    <td className="border border-slate-300 p-2 align-top">
                                                        {row.analysis}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 border-t text-right">
                    <button onClick={onClose} className="bg-slate-200 text-slate-800 px-6 py-2 rounded font-bold hover:bg-slate-300">Close</button>
                </div>
            </div>
        </div>
    );
};

export default OutlineHistoryModal;
