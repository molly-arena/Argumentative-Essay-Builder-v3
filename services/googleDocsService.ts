import { parseMarked, blockQuoteRanges, F_BOLD, F_ITALIC, F_UNDERLINE, F_INLINE } from './richText';

// We declare google and gapi here to avoid TypeScript errors without installing @types/google.accounts or @types/gapi
declare const google: any;
declare const gapi: any;

/**
 * HARDCODED SAFETY NET:
 * This ID is public by design and safe to include here. 
 * It ensures the app works even if environment variables aren't picked up during build.
 */
const FALLBACK_CLIENT_ID = "718634657130-l2p7tpjucfsn9p3n7f40hgppgm47fok0.apps.googleusercontent.com";

export interface ExportData {
  title: string;
  content: string;
  statsImages?: Record<string, string>; // ParagraphType -> base64
}

const getClientId = () => {
  const envId = process.env.GOOGLE_CLIENT_ID;
  const isInvalidEnv = !envId || envId === "undefined" || envId === "null" || envId.length < 10;
  return isInvalidEnv ? FALLBACK_CLIENT_ID : envId;
}

export const importFromGoogleDocs = async (): Promise<{ title: string; content: string }> => {
  const CLIENT_ID = getClientId();
  const API_KEY = process.env.API_KEY || '';

  if (!CLIENT_ID || !CLIENT_ID.includes(".apps.googleusercontent.com")) {
    throw new Error("Setup Required: A valid Google Cloud Client ID is missing.");
  }

  if (typeof google === 'undefined' || !google.accounts) {
    throw new Error("Google Identity Services script failed to load.");
  }

  return new Promise((resolve, reject) => {
    try {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/documents.readonly https://www.googleapis.com/auth/drive.readonly',
        callback: async (tokenResponse: any) => {
          if (tokenResponse && tokenResponse.access_token) {
            try {
              // Now that we have the token, we need to load the Picker API
              if (typeof gapi === 'undefined') {
                reject(new Error("Google Picker API script failed to load."));
                return;
              }

              gapi.load('picker', {
                callback: () => {
                  const pickerBuilder = new google.picker.PickerBuilder()
                    .addView(google.picker.ViewId.DOCUMENTS)
                    .setOAuthToken(tokenResponse.access_token)
                    .setCallback(async (data: any) => {
                      if (data.action === google.picker.Action.PICKED) {
                        const file = data.docs[0];
                        const fileId = file.id;
                        try {
                          const docContent = await fetchDocContent(tokenResponse.access_token, fileId);
                          resolve({ title: file.name, content: docContent });
                        } catch (err) {
                          reject(err);
                        }
                      } else if (data.action === google.picker.Action.CANCEL) {
                        reject(new Error("Selection cancelled."));
                      }
                    });
                  if (API_KEY) pickerBuilder.setDeveloperKey(API_KEY);
                  const picker = pickerBuilder.build();
                  picker.setVisible(true);
                }
              });
            } catch (error) {
              reject(error);
            }
          } else if (tokenResponse && tokenResponse.error) {
            reject(new Error(tokenResponse.error));
          }
        },
      });

      client.requestAccessToken();
    } catch (err) {
      reject(err);
    }
  });
};

const fetchDocContent = async (accessToken: string, fileId: string): Promise<string> => {
  const response = await fetch(`https://docs.googleapis.com/v1/documents/${fileId}`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) throw new Error('Failed to fetch document content');
  
  const docData = await response.json();
  let fullText = '';
  
  // Extract text from structural elements
  if (docData.body && docData.body.content) {
    docData.body.content.forEach((element: any) => {
      if (element.paragraph && element.paragraph.elements) {
        element.paragraph.elements.forEach((textElement: any) => {
          if (textElement.textRun && textElement.textRun.content) {
            fullText += textElement.textRun.content;
          }
        });
      }
    });
  }
  
  return fullText.trim();
};

export const exportToGoogleDocs = async (title: string, content: string, statsImages?: Record<string, string>): Promise<{ documentId: string; url: string }> => {
  const CLIENT_ID = getClientId();

  if (!CLIENT_ID || !CLIENT_ID.includes(".apps.googleusercontent.com")) {
    throw new Error("Setup Required: A valid Google Cloud Client ID is missing.");
  }

  if (typeof google === 'undefined' || !google.accounts) {
    throw new Error("Google Identity Services script failed to load. Please check your internet connection.");
  }

  return new Promise((resolve, reject) => {
    try {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        // Added drive.file scope to allow uploading the stats images
        scope: 'https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/drive.file',
        callback: async (tokenResponse: any) => {
          if (tokenResponse && tokenResponse.access_token) {
            try {
              const docResult = await createDocument(tokenResponse.access_token, title, content, statsImages);
              resolve(docResult);
            } catch (error: any) {
              console.error('Error creating doc:', error);
              reject(error instanceof Error ? error : new Error("Failed to create Google Doc."));
            }
          } else if (tokenResponse && tokenResponse.error) {
            const msg = tokenResponse.error === 'popup_closed_by_user'
              ? 'Popup window closed'
              : (tokenResponse.error_description || tokenResponse.error);
            reject(new Error(msg));
          }
        },
        error_callback: (err: any) => {
            const errorMsg = typeof err === 'string' ? err : err?.message || 'Google sign-in failed.';
            reject(new Error(errorMsg));
        }
      });

      client.requestAccessToken();
    } catch (err) {
      console.error('Initialization Error:', err);
      reject(err);
    }
  });
};

// ---- Saving the same Google Doc again and again (used by the Outline Builder) ----

const DOC_SCOPE = 'https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/drive.file';

// Google's permission lasts about an hour. It is kept in memory only (never stored),
// so the student is asked again after a reload or once it runs out.
let cachedToken: { value: string; expiresAt: number } | null = null;

/**
 * Gets permission to write Google Docs. Uses the permission from earlier in this
 * visit when it is still good; otherwise opens Google's pop-up, which only works
 * when this is called from a click.
 */
const getDocsAccessToken = (): Promise<string> => {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return Promise.resolve(cachedToken.value);

  const CLIENT_ID = getClientId();
  if (!CLIENT_ID || !CLIENT_ID.includes(".apps.googleusercontent.com")) {
    return Promise.reject(new Error("Setup Required: A valid Google Cloud Client ID is missing."));
  }
  if (typeof google === 'undefined' || !google.accounts) {
    return Promise.reject(new Error("Google sign-in did not load. Check your internet connection."));
  }

  return new Promise((resolve, reject) => {
    try {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: DOC_SCOPE,
        prompt: '',
        callback: (tokenResponse: any) => {
          if (tokenResponse && tokenResponse.access_token) {
            const seconds = Number(tokenResponse.expires_in) || 3600;
            cachedToken = { value: tokenResponse.access_token, expiresAt: Date.now() + seconds * 1000 };
            resolve(tokenResponse.access_token);
          } else {
            reject(new Error(tokenResponse?.error_description || tokenResponse?.error || 'Google sign-in failed.'));
          }
        },
        error_callback: (err: any) => {
          reject(new Error(typeof err === 'string' ? err : err?.message || 'Google sign-in was closed.'));
        },
      });
      client.requestAccessToken();
    } catch (err) {
      reject(err);
    }
  });
};

export const googleDocUrl = (documentId: string) => `https://docs.google.com/document/d/${documentId}/edit`;

/**
 * Saves text to a Google Doc. The first time (no documentId) it makes a new doc.
 * After that, pass the documentId back in and the same doc is rewritten with the
 * new text. If that doc can no longer be found (for example the student deleted
 * it), a new one is made. Does not open the doc; use googleDocUrl for a link.
 */
export const saveTextToGoogleDoc = async (
  title: string,
  content: string,
  documentId?: string | null
): Promise<{ documentId: string; created: boolean }> => {
  const accessToken = await getDocsAccessToken();
  const headers = { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' };
  const text = content.trimEnd() + "\n";

  if (documentId) {
    const getResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}?fields=body(content(endIndex))`, { headers });
    if (getResponse.ok) {
      const docData = await getResponse.json();
      const elements: { endIndex?: number }[] = docData?.body?.content || [];
      const endIndex = elements.length ? (elements[elements.length - 1].endIndex || 1) : 1;
      const requests: any[] = [];
      // The very last line break of a Google Doc cannot be removed, so stop one short of it.
      if (endIndex - 1 > 1) requests.push({ deleteContentRange: { range: { startIndex: 1, endIndex: endIndex - 1 } } });
      requests.push({ insertText: { text, location: { index: 1 } } });
      const updateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
        method: 'POST', headers, body: JSON.stringify({ requests }),
      });
      if (!updateResponse.ok) throw new Error('Failed to update the Google Doc');
      return { documentId, created: false };
    }
    if (getResponse.status === 401) { cachedToken = null; throw new Error('Google sign-in ran out. Click the button again.'); }
    if (getResponse.status !== 404 && getResponse.status !== 403) throw new Error('Failed to open the Google Doc');
    // 404 / 403: the doc is gone or not ours any more; fall through and make a new one.
  }

  const createResponse = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST', headers, body: JSON.stringify({ title }),
  });
  if (createResponse.status === 401) { cachedToken = null; throw new Error('Google sign-in ran out. Click the button again.'); }
  if (!createResponse.ok) throw new Error('Failed to create the Google Doc');
  const newId: string = (await createResponse.json()).documentId;

  const fillResponse = await fetch(`https://docs.googleapis.com/v1/documents/${newId}:batchUpdate`, {
    method: 'POST', headers, body: JSON.stringify({ requests: [{ insertText: { text, location: { index: 1 } } }] }),
  });
  if (!fillResponse.ok) throw new Error('Failed to fill in the Google Doc');
  return { documentId: newId, created: true };
};

/**
 * Uploads a base64 image to Google Drive as a public-by-link file so Docs API can fetch it.
 */
const uploadImageToDrive = async (accessToken: string, base64Data: string, fileName: string): Promise<string> => {
  const base64Content = base64Data.split(',')[1];
  const mimeType = base64Data.split(';')[0].split(':')[1];
  
  // 1. Create file metadata
  const metadata = {
    name: fileName,
    mimeType: mimeType,
  };

  // 2. Build multipart request
  const boundary = '-------314159265358979323846';
  const delimiter = "\r\n--" + boundary + "\r\n";
  const closeDelimiter = "\r\n--" + boundary + "--";

  const multipartRequestBody =
      delimiter +
      'Content-Type: application/json\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      'Content-Type: ' + mimeType + '\r\n' +
      'Content-Transfer-Encoding: base64\r\n' +
      '\r\n' +
      base64Content +
      closeDelimiter;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'multipart/related; boundary=' + boundary,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) throw new Error('Failed to upload image to Drive');
  
  const fileData = await response.json();
  const fileId = fileData.id;

  // 3. Make file "anyone with link can view" so Docs API can fetch its content
  // Note: Docs API requires a public URL to fetch the image bytes during insertion.
  await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      role: 'reader',
      type: 'anyone',
    }),
  });

  // Return the web content link which allows direct fetching of the image
  const apiKey = process.env.API_KEY || '';
  return apiKey
    ? `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${apiKey}`
    : `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
};

/**
 * Turns draft text into the text to insert in the Google Doc plus the requests
 * that format it: bold / italic / underline, and block quotes indented half an
 * inch (MLA). Text with no formatting produces no extra requests.
 */
export const buildFormattedInsert = (content: string): { text: string; requests: any[] } => {
  const doc = parseMarked(content);
  const requests: any[] = [];
  const DOC_START = 1; // the first character of a new Google Doc is at index 1

  let i = 0;
  while (i < doc.plain.length) {
    const f = doc.flags[i] & F_INLINE;
    let j = i + 1;
    while (j < doc.plain.length && (doc.flags[j] & F_INLINE) === f) j++;
    if (f) {
      const textStyle: Record<string, boolean> = {};
      if (f & F_BOLD) textStyle.bold = true;
      if (f & F_ITALIC) textStyle.italic = true;
      if (f & F_UNDERLINE) textStyle.underline = true;
      requests.push({
        updateTextStyle: {
          range: { startIndex: DOC_START + i, endIndex: DOC_START + j },
          textStyle,
          fields: Object.keys(textStyle).join(','),
        },
      });
    }
    i = j;
  }

  blockQuoteRanges(doc).forEach(q => {
    requests.push({
      updateParagraphStyle: {
        range: { startIndex: DOC_START + q.start, endIndex: DOC_START + q.end },
        paragraphStyle: {
          indentStart: { magnitude: 36, unit: 'PT' },
          indentFirstLine: { magnitude: 36, unit: 'PT' },
        },
        fields: 'indentStart,indentFirstLine',
      },
    });
  });

  return { text: doc.plain, requests };
};

const createDocument = async (accessToken: string, title: string, content: string, statsImages?: Record<string, string>): Promise<{ documentId: string; url: string }> => {
  const createResponse = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });

  if (!createResponse.ok) throw new Error('Failed to create document');
  
  const docData = await createResponse.json();
  const documentId = docData.documentId;

  // Initial text insertion, then its formatting (positions are counted from the
  // start of the document, so this has to come before anything else is added)
  const formatted = buildFormattedInsert(content);
  const requests: any[] = [
    {
      insertText: {
        text: formatted.text + "\n\n",
        location: { index: 1 },
      },
    },
    ...formatted.requests,
  ];

  // Process stats images if provided
  if (statsImages) {
    const paragraphTypes = Object.keys(statsImages);
    for (const type of paragraphTypes) {
      try {
        const base64 = statsImages[type];
        if (!base64) continue;

        const imageUrl = await uploadImageToDrive(accessToken, base64, `stats_${type}.png`);
        
        // Append label and image at the end
        // Since we are building the request array, we'll just keep appending to the end
        requests.push({
          insertText: {
            text: `--- STATS FOR ${type.toUpperCase()} ---\n`,
            endOfSegmentLocation: {} 
          }
        });
        requests.push({
          insertInlineImage: {
            uri: imageUrl,
            location: {
              endOfSegmentLocation: {}
            },
            objectSize: {
              width: { magnitude: 500, unit: 'PT' }
            }
          }
        });
        requests.push({
          insertText: {
            text: "\n\n",
            endOfSegmentLocation: {}
          }
        });
      } catch (err) {
        console.warn(`Failed to insert stats image for ${type}:`, err);
      }
    }
  }

  const updateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requests }),
  });

  if (!updateResponse.ok) throw new Error('Failed to populate document');

  return { documentId, url: googleDocUrl(documentId) };
};