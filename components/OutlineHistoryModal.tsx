
import React, { useEffect, useState } from 'react';
import { OutlineDraft } from '../types';
import { speak, stopSpeech, subscribe } from '../services/speechService';
import { SpeakerWaveIcon } from './icons';

interface OutlineHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    outlines: OutlineDraft[];
    autoAudio: boolean;
}

const OutlineHistoryModal: React.FC<OutlineHistoryModalProps> = ({ isOpen, onClose, outlines, autoAudio }) => {
    const [isPlaying, setIsPlaying] = useState(false);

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
                            <p className="text-slate-500 text-sm">Use these to help you draft your essay.</p>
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
                    {outlines.length === 0 ? (
                        <p className="text-center text-slate-500 py-10">No saved outlines found.</p>
                    ) : (
                        outlines.map(outline => (
                            <div key={outline.id} className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
                                <h3 className="text-xl font-bold text-indigo-700 mb-2">{outline.topic || "Untitled Topic"}</h3>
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
