
// We declare google here to avoid TypeScript errors without installing @types/google.accounts
declare const google: any;

/**
 * HARDCODED SAFETY NET:
 * This ID is public by design and safe to include here. 
 * It ensures the app works even if environment variables aren't picked up during build.
 */
const FALLBACK_CLIENT_ID = "718634657130-l2p7tpjucfsn9p3n7f40hgppgm47fok0.apps.googleusercontent.com";

export const exportToGoogleDocs = async (title: string, content: string): Promise<void> => {
  // Check process.env first (injected by Vite), then fallback to hardcoded ID
  const envId = process.env.GOOGLE_CLIENT_ID;
  
  // Clean up the ID just in case it's a string like "undefined" or "null" from a bad build
  const isInvalidEnv = !envId || envId === "undefined" || envId === "null" || envId.length < 10;
  const CLIENT_ID = isInvalidEnv ? FALLBACK_CLIENT_ID : envId;

  // DEBUG LOGS: Open your browser console (F12) to see these!
  console.log("--- Google Docs Export Debug ---");
  console.log("Environment ID found:", envId);
  console.log("Using Client ID:", CLIENT_ID);
  console.log("Is using fallback:", isInvalidEnv);

  // Final check to ensure we have a valid-looking ID
  if (!CLIENT_ID || !CLIENT_ID.includes(".apps.googleusercontent.com")) {
    alert("Setup Required: A valid Google Cloud Client ID is missing. (Current ID: " + CLIENT_ID + ")");
    return;
  }

  if (typeof google === 'undefined' || !google.accounts) {
    alert("Google Identity Services script failed to load. Please check your internet connection.");
    return;
  }

  return new Promise((resolve, reject) => {
    try {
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
              alert("Failed to create Google Doc. Check the browser console for details.");
              reject(error);
            }
          } else if (tokenResponse && tokenResponse.error) {
            console.error('Google Auth Error:', tokenResponse);
            // Do not alert if the user simply closed the popup
            if (tokenResponse.error !== 'popup_closed_by_user') {
                alert(`Google Error: ${tokenResponse.error_description || tokenResponse.error}`);
            }
            reject(new Error(tokenResponse.error));
          }
        },
        error_callback: (err: any) => {
            console.error('GSI Client Error:', err);
            // Suppress alert for "Popup window closed" as it's a user action, not a config failure.
            const errorMsg = typeof err === 'string' ? err : err?.message || '';
            if (!errorMsg.includes('Popup window closed')) {
                alert(`Google configuration error. See console for details.`);
            }
            reject(err);
        }
      });

      client.requestAccessToken();
    } catch (err) {
      console.error('Initialization Error:', err);
      reject(err);
    }
  });
};

const createDocument = async (accessToken: string, title: string, content: string) => {
  const createResponse = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });

  if (!createResponse.ok) {
      const errorData = await createResponse.json();
      console.error('Create Doc API Error:', errorData);
      throw new Error('Failed to create document');
  }
  
  const docData = await createResponse.json();
  const documentId = docData.documentId;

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

  if (!updateResponse.ok) {
      const errorData = await updateResponse.json();
      console.error('Update Doc API Error:', errorData);
      throw new Error('Failed to populate document');
  }

  window.open(`https://docs.google.com/document/d/${documentId}/edit`, '_blank');
};
