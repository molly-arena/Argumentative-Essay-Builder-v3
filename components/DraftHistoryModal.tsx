import React, { useState, useEffect } from 'react';
import { EssayDraft, ParagraphType } from '../types';
import { ClipboardIcon, CheckIcon, ChevronDownIcon, GoogleDocsIcon, SpeakerWaveIcon } from './icons';
import { formatEssayForExport } from '../services/draftService';
import { exportToGoogleDocs } from '../services/googleDocsService';
import { toPlainText } from '../services/richText';
import { speak, stopSpeech, subscribe } from '../services/speechService';

interface DraftHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  drafts: EssayDraft[];
  onRevise?: (id: number) => void;
  onRename?: (id: number, newName: string) => void;
  onArchive?: (id: number, archived: boolean) => void;
  onViewHistory?: (id: number) => void;
  onRecoverWork?: () => void;
  autoAudio: boolean;
}

// Helper icons
const ArchiveIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
);

const UnarchiveIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m6 4.125 2.25 2.25m0 0 2.25 2.25m-2.25-2.25 2.25-2.25m-2.25 2.25-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
);

const DownloadIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);

const ReviseIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
    </svg>
);

const DraftHistoryModal: React.FC<DraftHistoryModalProps> = ({ isOpen, onClose, drafts, onRevise, onRename, onArchive, onViewHistory, onRecoverWork, autoAudio }) => {
  const [expandedDraftId, setExpandedDraftId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<number | null>(null);
  const [exportedDoc, setExportedDoc] = useState<{ draftName: string; url: string } | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [editingNameId, setEditingNameId] = useState<number | null>(null);
  const [newNameInput, setNewNameInput] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const filteredDrafts = drafts.filter(d => !!d.archived === showArchived);

  const handleRenameSubmit = (draftId: number) => {
    if (newNameInput.trim() && onRename) {
        onRename(draftId, newNameInput.trim());
    }
    setEditingNameId(null);
  };

  useEffect(() => {
    if (isOpen && autoAudio) {
      speak("Add to an Existing Draft? Choose a draft or create a new one.");
    }
  }, [isOpen, autoAudio]);

  useEffect(() => {
    const unsubscribe = subscribe((playing) => setIsPlaying(playing));
    return unsubscribe;
  }, []);

  if (!isOpen) return null;

  const handleAudio = () => {
    if (isPlaying) stopSpeech();
    else speak("Saved Essays. Choose an existing draft or create a new one.");
  };

  const toggleExpand = (id: number) => {
      setExpandedDraftId(expandedDraftId === id ? null : id);
  };

  const handleCopy = (text: string, uniqueId: string) => {
    navigator.clipboard.writeText(toPlainText(text));
    setCopiedId(uniqueId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (draft: EssayDraft) => {
      const text = toPlainText(formatEssayForExport(draft));
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${draft.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  };

  const handleGoogleExport = async (draft: EssayDraft) => {
      setIsExporting(draft.id);
      setExportError(null);
      setExportedDoc(null);
      const text = formatEssayForExport(draft);
      try {
          const result = await exportToGoogleDocs(draft.name, text, draft.statsImages);
          setExportedDoc({ draftName: draft.name, url: result.url });
      } catch (error: any) {
          const msg = error?.message || '';
          if (!msg.includes('Popup window closed') && !msg.includes('popup_closed_by_user')) {
              setExportError(msg || 'Failed to export to Google Docs. Please try again.');
          }
      } finally {
          setIsExporting(null);
      }
  };

  const paragraphLabels: Record<ParagraphType, string> = {
      introduction: "Introduction Paragraph",
      body1: "Body Paragraph 1 (Reason 1)",
      body2: "Body Paragraph 2 (Reason 2)",
      body3: "Body Paragraph 3 (Reason 3 / Counter)",
      conclusion: "Conclusion Paragraph"
  };

  const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="bg-green-600 text-white px-6 py-2 text-center font-bold text-sm animate-fadeIn">
             🎉 Success! Download or transfer your work so you don't lose it.
        </div>
        <div className="p-6 border-b flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Saved Essays</h2>
              <div className="flex items-center gap-3 mt-1">
                <button 
                  onClick={() => setShowArchived(!showArchived)}
                  className={`text-xs font-bold px-3 py-1 rounded-full transition-all border ${showArchived ? 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'}`}
                >
                  {showArchived ? 'Show Active Drafts' : 'Show Archived Drafts'}
                </button>
                <p className="text-slate-500 text-xs">Download or export your work to be safe!</p>
                {onRecoverWork && (
                  <button onClick={onRecoverWork} className="text-xs font-bold px-3 py-1 rounded-full border bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100">Lost work?</button>
                )}
              </div>
            </div>
            <button 
                onClick={handleAudio}
                className={`p-2 rounded-full transition-colors flex-shrink-0 ${isPlaying ? 'bg-indigo-100 text-indigo-600' : 'text-indigo-300 hover:text-indigo-600 hover:bg-slate-50'}`}
            >
                <SpeakerWaveIcon className="w-6 h-6" />
            </button>
          </div>
          <button onClick={() => { stopSpeech(); onClose(); }} className="text-slate-400 hover:text-slate-600">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="flex-grow overflow-y-auto p-6 space-y-4 bg-slate-50">
          {exportedDoc && (
            <div className="bg-blue-50 border-2 border-blue-200 text-blue-900 rounded-lg px-4 py-3 flex items-center justify-between gap-3 text-sm font-bold">
              <span>Google Doc created for &ldquo;{exportedDoc.draftName}&rdquo;!</span>
              <div className="flex items-center gap-3 flex-shrink-0">
                <a
                  href={exportedDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 font-bold text-xs"
                >
                  Open Google Doc ↗
                </a>
                <button onClick={() => setExportedDoc(null)} className="text-blue-500 hover:text-blue-800 text-xs font-black uppercase">Dismiss</button>
              </div>
            </div>
          )}
          {exportError && (
            <div className="bg-red-50 border-2 border-red-200 text-red-700 rounded-lg px-4 py-3 flex items-center justify-between gap-3 text-sm font-bold">
              <span>{exportError}</span>
              <button onClick={() => setExportError(null)} className="text-red-500 hover:text-red-800 text-xs font-black uppercase flex-shrink-0">Dismiss</button>
            </div>
          )}
          {filteredDrafts.length > 0 ? (
            filteredDrafts.map((draft) => {
                const isExpanded = expandedDraftId === draft.id;
                const hasFullText = !!draft.fullText;
                const hasContent = hasFullText || order.some(type => !!draft.parts[type]);
                const loading = isExporting === draft.id;

                const getDisplayParagraphCount = (d: EssayDraft) => {
                    let count = 0;
                    order.forEach(type => {
                        const text = d.parts[type];
                        if (text && text.trim().length > 0) {
                            const paras = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
                            count += paras.length;
                        }
                    });
                    if (d.fullText && d.fullText.trim().length > 0) {
                        const paras = d.fullText.split(/\n\s*\n/).filter(p => p.trim().length > 0);
                        count = Math.max(count, paras.length);
                    }
                    return count;
                };

                const getPreviewText = (d: EssayDraft) => {
                    if (d.fullText) return d.fullText.substring(0, 150) + (d.fullText.length > 150 ? '...' : '');
                    for (const type of order) {
                        if (d.parts[type]) {
                            const text = d.parts[type]!.trim();
                            if (text) return text.substring(0, 150) + (text.length > 150 ? '...' : '');
                        }
                    }
                    return null;
                };

                const paraCount = getDisplayParagraphCount(draft);
                const preview = getPreviewText(draft);

                return (
                    <div key={draft.id} className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                        <div 
                            onClick={() => toggleExpand(draft.id)}
                            className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-50 transition-colors"
                        >
                            <div className="flex-grow">
                                {editingNameId === draft.id ? (
                                    <div className="flex gap-2 items-center" onClick={(e) => e.stopPropagation()}>
                                        <input 
                                            autoFocus
                                            type="text"
                                            value={newNameInput}
                                            onChange={(e) => setNewNameInput(e.target.value)}
                                            className="px-2 py-1 border-2 border-indigo-300 rounded font-bold text-slate-800 outline-none w-full max-w-xs"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleRenameSubmit(draft.id);
                                                if (e.key === 'Escape') setEditingNameId(null);
                                            }}
                                        />
                                        <button onClick={() => handleRenameSubmit(draft.id)} className="text-green-600 hover:text-green-700 font-bold text-xs uppercase tracking-widest">Save</button>
                                        <button onClick={() => setEditingNameId(null)} className="text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-widest">Cancel</button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 group/name">
                                        <h3 className="font-bold text-lg text-slate-800">{draft.name}</h3>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setEditingNameId(draft.id); setNewNameInput(draft.name); }}
                                            className="opacity-0 group-hover/name:opacity-100 text-indigo-400 hover:text-indigo-600 transition-opacity p-1"
                                            title="Rename essay"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                            </svg>
                                        </button>
                                        <div className="flex gap-2">
                                            <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-black text-slate-400 uppercase">
                                                {paraCount} {paraCount === 1 ? 'para' : 'paras'}
                                            </span>
                                            <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-black text-slate-400 uppercase">
                                                {formatEssayForExport(draft).trim().split(/\s+/).filter(w => w.length > 0).length} words
                                            </span>
                                        </div>
                                    </div>
                                )}
                                <p className="text-xs text-slate-500 mb-1">Last updated: {new Date(draft.lastModified).toLocaleString()}</p>
                                {!isExpanded && preview && (
                                    <p className="text-xs text-slate-400 line-clamp-1 italic">{preview}</p>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {onViewHistory && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onViewHistory(draft.id); }}
                                        className="text-sm font-bold px-4 py-2 rounded-lg border-2 border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-1.5"
                                    >
                                        ✏️ Writing History
                                    </button>
                                )}
                                {onRevise && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onRevise(draft.id); }}
                                        className="bg-indigo-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all shadow-md flex items-center gap-2 mr-2 animate-pulse hover:animate-none"
                                    >
                                        <ReviseIcon className="w-4 h-4" />
                                        Revise this draft!
                                    </button>
                                )}
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleGoogleExport(draft); }}
                                    disabled={loading}
                                    className={`text-sm flex items-center gap-1 font-medium px-3 py-1.5 rounded transition-colors ${loading ? 'bg-blue-50 text-blue-400 cursor-wait' : 'text-blue-600 hover:bg-blue-50'}`}
                                    title="Export to Google Docs"
                                >
                                    {loading ? (
                                        <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                                    ) : (
                                        <GoogleDocsIcon className="w-5 h-5" />
                                    )}
                                    {loading ? 'Opening...' : 'Google Doc'}
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDownload(draft); }}
                                    className="text-sm flex items-center gap-1 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 font-medium px-3 py-1.5 rounded transition-colors"
                                    title="Download text file"
                                >
                                    <DownloadIcon className="w-5 h-5" /> Download
                                </button>
                                {onArchive && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onArchive(draft.id, !draft.archived); }}
                                        className={`text-sm flex items-center gap-1 font-medium px-3 py-1.5 rounded transition-colors ${draft.archived ? 'text-green-600 hover:bg-green-50' : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'}`}
                                        title={draft.archived ? 'Unarchive draft' : 'Archive draft'}
                                    >
                                        {draft.archived ? <><UnarchiveIcon className="w-5 h-5" /> Unarchive</> : <><ArchiveIcon className="w-5 h-5" /> Archive</>}
                                    </button>
                                )}
                                <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''} ml-2`} />
                            </div>
                        </div>

                        {isExpanded && (
                            <div className="border-t border-slate-100 bg-slate-50 p-4 space-y-4">
                                {!hasContent && <p className="text-slate-400 italic text-center py-2">No paragraphs written yet.</p>}
                                
                                {hasFullText ? (
                                    <div className="bg-white border border-slate-200 rounded p-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-bold text-indigo-700 text-sm uppercase tracking-wide">Full Essay Draft</h4>
                                            <button
                                                onClick={() => handleCopy(draft.fullText!, `copy-${draft.id}`)}
                                                className="text-xs border border-slate-300 text-slate-600 px-2 py-1 rounded hover:bg-slate-50 flex items-center gap-1"
                                            >
                                                {copiedId === `copy-${draft.id}` ? <CheckIcon className="w-3 h-3 text-green-500"/> : <ClipboardIcon className="w-3 h-3" />}
                                                {copiedId === `copy-${draft.id}` ? 'Copied' : 'Copy Full Essay'}
                                            </button>
                                        </div>
                                        <p className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed border-t border-slate-100 pt-2">
                                            {draft.fullText}
                                        </p>
                                    </div>
                                ) : (
                                    order.map(type => {
                                        const content = draft.parts[type];
                                        if (!content) return null;
                                        const uniqueId = `${draft.id}-${type}`;
                                        return (
                                            <div key={type} className="bg-white border border-slate-200 rounded p-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <h4 className="font-bold text-indigo-700 text-sm uppercase tracking-wide">{paragraphLabels[type]}</h4>
                                                    <button
                                                        onClick={() => handleCopy(content, uniqueId)}
                                                        className="text-xs border border-slate-300 text-slate-600 px-2 py-1 rounded hover:bg-slate-50 flex items-center gap-1"
                                                    >
                                                        {copiedId === uniqueId ? <CheckIcon className="w-3 h-3 text-green-500"/> : <ClipboardIcon className="w-3 h-3" />}
                                                        {copiedId === uniqueId ? 'Copied' : 'Copy'}
                                                    </button>
                                                </div>
                                                <p className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed border-t border-slate-100 pt-2">{content}</p>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        )}
                    </div>
                );
            })
          ) : (
            <div className="text-center py-12">
                <p className="text-slate-500 text-lg mb-2">{showArchived ? "No archived essays found." : "You haven't saved any essays yet."}</p>
                {!showArchived && <p className="text-slate-400 text-sm">When you finish a paragraph, click "Finish & Save" to see it here.</p>}
            </div>
          )}
        </div>
        <div className="p-4 bg-white border-t text-right">
          <button onClick={onClose} className="bg-slate-100 text-slate-700 px-6 py-2 rounded-md hover:bg-slate-200 font-bold transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DraftHistoryModal;