
// We declare google here to avoid TypeScript errors without installing @types/google.accounts
declare const google: any;

export const exportToGoogleDocs = async (title: string, content: string): Promise<void> => {
  const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

  if (!CLIENT_ID) {
    alert("Setup Required: To use Google Docs export, you must configure a Google Cloud Client ID.\n\n1. Create a project in Google Cloud Console.\n2. Enable the Google Docs API.\n3. Create an OAuth 2.0 Client ID.\n4. Add GOOGLE_CLIENT_ID to your environment variables.");
    return;
  }

  if (typeof google === 'undefined' || !google.accounts) {
    alert("Google Identity Services script failed to load. Please check your internet connection.");
    return;
  }

  return new Promise((resolve, reject) => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: 'https://www.googleapis.com/auth/documents',
      callback: async (tokenResponse: any) => {
        if (tokenResponse && tokenResponse.access_token) {
          try {
            await createDocument(tokenResponse.access_token, title, content);
            resolve();
          } catch (error) {
            console.error('Error creating doc:', error);
            alert("Failed to create Google Doc. See console for details.");
            reject(error);
          }
        } else {
            reject(new Error("No access token received"));
        }
      },
    });

    client.requestAccessToken();
  });
};

const createDocument = async (accessToken: string, title: string, content: string) => {
  // 1. Create the blank document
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

  // 2. Insert the content
  // Note: We insert at index 1 (start of body)
  const updateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            text: content,
            location: {
              index: 1,
            },
          },
        },
      ],
    }),
  });

  if (!updateResponse.ok) throw new Error('Failed to populate document');

  // 3. Open the document in a new tab
  window.open(`https://docs.google.com/document/d/${documentId}/edit`, '_blank');
};
