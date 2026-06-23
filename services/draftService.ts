import { EssayDraft, ParagraphType, OutlineDraft, WritingSnapshot } from '../types';

const DRAFTS_KEY = 'argumentativeEssayDrafts_v2';
const OUTLINES_KEY = 'argumentativeEssayOutlines';

// --- Migration Helper ---
const migrateLegacyData = () => {
    const currentData = localStorage.getItem(DRAFTS_KEY);
    if (currentData) return;

    const LEGACY_KEYS = ['argumentativeEssayDrafts', 'drafts', 'essay_drafts'];

    for (const oldKey of LEGACY_KEYS) {
        const oldData = localStorage.getItem(oldKey);
        if (oldData) {
            try {
                const parsed = JSON.parse(oldData);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    localStorage.setItem(DRAFTS_KEY, oldData);
                    return; 
                }
            } catch (e) {
                console.warn(`Found data in ${oldKey} but failed to parse during migration.`, e);
            }
        }
    }
};

// --- Essays ---

export const getSavedDrafts = (): EssayDraft[] => {
  migrateLegacyData();
  try {
    const draftsJson = localStorage.getItem(DRAFTS_KEY);
    return draftsJson ? JSON.parse(draftsJson) : [];
  } catch (error) {
    console.error('Error reading drafts from localStorage', error);
    return [];
  }
};

export const createNewDraft = (customName?: string): EssayDraft => {
    const now = new Date();
    const name = customName || `Essay Draft - ${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    
    const newDraft: EssayDraft = {
        id: Date.now(),
        name: name,
        lastModified: now.toISOString(),
        parts: {},
        statsImages: {}
    };
    return newDraft;
};

export const saveParagraphToDraft = (
    draftId: number | null,
    type: ParagraphType,
    content: string,
    customName?: string,
    statsImage?: string,
    newSnapshots?: WritingSnapshot[]
): EssayDraft[] => {
  const currentDrafts = getSavedDrafts();
  let updatedDrafts: EssayDraft[] = [];
  
  const existingIndex = draftId ? currentDrafts.findIndex(d => d.id === draftId) : -1;
  
  if (existingIndex >= 0) {
      const draftToUpdate = currentDrafts[existingIndex];
      const updatedDraft: EssayDraft = {
          ...draftToUpdate,
          name: customName || draftToUpdate.name,
          lastModified: new Date().toISOString(),
          parts: {
              ...draftToUpdate.parts,
              [type]: content
          },
          statsImages: {
              ...draftToUpdate.statsImages,
              ...(statsImage ? { [type]: statsImage } : {})
          },
          versionHistory: [
              ...(draftToUpdate.versionHistory ?? []),
              ...(newSnapshots ?? []),
          ],
      };
      // Reconstruct fullText from parts to ensure consistency
      const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
      updatedDraft.fullText = order.map(t => updatedDraft.parts[t] || '').filter(t => t.length > 0).join('\n\n');
      
      updatedDrafts = [updatedDraft, ...currentDrafts.filter((_, i) => i !== existingIndex)];
  } else {
      const newDraft = createNewDraft(customName);
      newDraft.fullText = content;
      newDraft.parts[type] = content;
      if (statsImage) {
          newDraft.statsImages![type] = statsImage;
      }
      if (newSnapshots?.length) {
          newDraft.versionHistory = newSnapshots;
      }
      updatedDrafts = [newDraft, ...currentDrafts];
  }

  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(updatedDrafts));
  } catch (error) {
    console.error('Error saving draft to localStorage', error);
  }
  return updatedDrafts;
};

export const renameDraft = (draftId: number, newName: string): EssayDraft[] => {
    const currentDrafts = getSavedDrafts();
    const index = currentDrafts.findIndex(d => d.id === draftId);
    if (index >= 0) {
        currentDrafts[index].name = newName;
        currentDrafts[index].lastModified = new Date().toISOString();
        try {
            localStorage.setItem(DRAFTS_KEY, JSON.stringify(currentDrafts));
        } catch (error) {
            console.error('Error renaming draft', error);
        }
    }
    return currentDrafts;
}

export const archiveDraft = (draftId: number, archived: boolean = true): EssayDraft[] => {
    const currentDrafts = getSavedDrafts();
    const index = currentDrafts.findIndex(d => d.id === draftId);
    if (index >= 0) {
        currentDrafts[index].archived = archived;
        currentDrafts[index].lastModified = new Date().toISOString();
        try {
            localStorage.setItem(DRAFTS_KEY, JSON.stringify(currentDrafts));
        } catch (error) {
            console.error('Error archiving draft', error);
        }
    }
    return currentDrafts;
};

export const formatEssayForExport = (draft: EssayDraft): string => {
    const order: ParagraphType[] = ['introduction', 'body1', 'body2', 'body3', 'conclusion'];
    const labels: Record<ParagraphType, string> = {
        introduction: 'Introduction',
        body1: 'Body Paragraph 1',
        body2: 'Body Paragraph 2',
        body3: 'Body Paragraph 3',
        conclusion: 'Conclusion'
    };

    // Check if we have any valid parts. If so, prioritize them to ensure correct sequence and no duplication.
    const hasAnyParts = order.some(type => draft.parts[type] && draft.parts[type].trim().length > 0);

    if (hasAnyParts) {
        let text = `${draft.name}\n\n`;
        order.forEach(type => {
            const partContent = draft.parts[type]?.trim();
            if (partContent) {
                text += `[${labels[type]}]\n${partContent}\n\n`;
            }
        });
        return text.trim();
    }

    // Fallback if no specific parts are found (e.g. legacy drafts or single-pasted essays)
    if (draft.fullText) return `${draft.name}\n\n${draft.fullText}`;

    return `${draft.name}\n\n(No content found)`;
};

// --- Outlines ---

export const getSavedOutlines = (): OutlineDraft[] => {
    try {
        const json = localStorage.getItem(OUTLINES_KEY);
        return json ? JSON.parse(json) : [];
    } catch (error) {
        console.error('Error reading outlines', error);
        return [];
    }
};

export const saveOutline = (outline: Omit<OutlineDraft, 'lastModified' | 'id'> & { id?: number }): OutlineDraft[] => {
    const outlines = getSavedOutlines();
    const now = new Date().toISOString();
    let id = outline.id || Date.now();
    
    const newEntry: OutlineDraft = {
        id: id,
        topic: outline.topic,
        thesis: outline.thesis,
        rows: outline.rows,
        lastModified: now
    };

    const existingIndex = outlines.findIndex(o => o.id === id);
    let updatedOutlines;
    
    if (existingIndex >= 0) {
        updatedOutlines = [newEntry, ...outlines.filter((_, i) => i !== existingIndex)];
    } else {
        updatedOutlines = [newEntry, ...outlines];
    }

    try {
        localStorage.setItem(OUTLINES_KEY, JSON.stringify(updatedOutlines));
    } catch (error) {
        console.error('Error saving outline', error);
    }
    return updatedOutlines;
};

export const archiveOutline = (outlineId: number, archived: boolean = true): OutlineDraft[] => {
    const currentOutlines = getSavedOutlines();
    const index = currentOutlines.findIndex(o => o.id === outlineId);
    if (index >= 0) {
        currentOutlines[index].archived = archived;
        currentOutlines[index].lastModified = new Date().toISOString();
        try {
            localStorage.setItem(OUTLINES_KEY, JSON.stringify(currentOutlines));
        } catch (error) {
            console.error('Error archiving outline', error);
        }
    }
    return currentOutlines;
};
