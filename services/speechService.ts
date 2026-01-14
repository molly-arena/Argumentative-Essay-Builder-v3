import { GoogleGenAI, Modality } from "@google/genai";

// Cache for audio buffers to avoid repeated API calls for the same text
const audioCache = new Map<string, AudioBuffer>();
// Track in-flight requests to avoid duplicate API calls for the same text
const pendingRequests = new Map<string, Promise<AudioBuffer | null>>();

let currentSource: AudioBufferSourceNode | null = null;
let audioContext: AudioContext | null = null;

// State tracking
let currentText: string | null = null;
let isPlaying = false;
let isQuotaExhausted = false; // Circuit breaker for API limits

// Playback ID to prevent zombie audio
let currentPlaybackId = 0;

type Listener = (isPlaying: boolean, text: string | null) => void;
const listeners = new Set<Listener>();

const notifyListeners = () => {
    listeners.forEach(l => l(isPlaying, currentText));
};

export const subscribe = (listener: Listener) => {
    listeners.add(listener);
    // Notify immediately
    listener(isPlaying, currentText);
    return () => {
        listeners.delete(listener);
    };
};

const getAudioContext = async () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  }
  if (audioContext.state === 'suspended') {
      try {
          await audioContext.resume();
      } catch (e) {
          console.warn("Failed to resume audio context", e);
      }
  }
  return audioContext;
};

function decode(base64: string) {
  try {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  } catch (e) {
    console.error("Base64 decode failed", e);
    return new Uint8Array(0);
  }
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const playBuffer = async (buffer: AudioBuffer) => {
    const ctx = await getAudioContext();
    
    if (currentSource) {
        try { currentSource.stop(); } catch (e) {}
        currentSource = null;
    }
    
    isPlaying = true;
    notifyListeners();

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start();
    currentSource = source;
    
    source.onended = () => {
        if (currentSource === source) {
            currentSource = null;
            isPlaying = false;
            currentText = null;
            notifyListeners();
        }
    }
}

const processTextForSpeech = (text: string) => {
    let processed = text.replace(/placeholder_/g, "");
    processed = processed.replace(/_{2,}/g, " blank ");
    processed = processed.replace(/\((pick one:\s*(.+?))\)/gi, (match, p1, p2) => {
        return "pick one: " + p2.replace(/\//g, " or ");
    });
    // Remove formatting symbols and arrows from student text if present
    processed = processed.replace(/➜/g, "");
    processed = processed.replace(/\[bold\]|\[\/bold\]|\[italic\]|\[\/italic\]/gi, "");
    return processed;
};

const getAudioBuffer = async (text: string): Promise<AudioBuffer | null> => {
    if (!text.trim()) return null;
    if (isQuotaExhausted) return null;
    if (audioCache.has(text)) return audioCache.get(text)!;
    if (pendingRequests.has(text)) return pendingRequests.get(text)!;

    const ctx = await getAudioContext();
    const textToSpeak = processTextForSpeech(text);
    
    const requestPromise = (async () => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const promptText = `Say: "${textToSpeak}"`;

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: promptText }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
                        },
                    },
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                const audioBytes = decode(base64Audio);
                if (audioBytes.length > 0) {
                  const audioBuffer = await decodeAudioData(audioBytes, ctx, 24000, 1);
                  audioCache.set(text, audioBuffer);
                  return audioBuffer;
                }
            }
        } catch (error: any) {
            if (error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429) {
                isQuotaExhausted = true;
                setTimeout(() => { isQuotaExhausted = false; }, 60000); // Reset circuit breaker after 1 minute
            }
            console.warn("Gemini TTS Error. Falling back to browser synthesis.", error);
        }
        return null;
    })();

    pendingRequests.set(text, requestPromise);
    try {
        return await requestPromise;
    } finally {
        pendingRequests.delete(text);
    }
};

export const prefetch = (text: string) => {
    if (!isQuotaExhausted) {
        getAudioBuffer(text).catch(() => {});
    }
};

export const stopSpeech = (notify: boolean = true) => {
    currentPlaybackId++;
    if (currentSource) {
        try { currentSource.stop(); } catch (e) {}
        currentSource = null;
    }
    window.speechSynthesis.cancel();
    isPlaying = false;
    currentText = null;
    if (notify) notifyListeners();
}

/**
 * Specifically for Student Writing. Uses ONLY the local browser voice 
 * to ensure privacy and avoid data mining concerns.
 */
export const speakBrowserOnly = (text: string, onEnd?: () => void) => {
    stopSpeech(true);
    const fallbackText = processTextForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(fallbackText);
    
    utterance.onstart = () => {
        isPlaying = true;
        currentText = text;
        notifyListeners();
    };

    utterance.onend = () => {
        isPlaying = false;
        currentText = null;
        notifyListeners();
        if (onEnd) onEnd();
    };

    utterance.onerror = () => {
        isPlaying = false;
        currentText = null;
        notifyListeners();
    };

    window.speechSynthesis.speak(utterance);
};

export const pauseBrowserSpeech = () => {
    window.speechSynthesis.pause();
    isPlaying = false;
    notifyListeners();
};

export const resumeBrowserSpeech = () => {
    window.speechSynthesis.resume();
    isPlaying = true;
    notifyListeners();
};

export const speak = async (text: string) => {
   currentPlaybackId++;
   const myPlaybackId = currentPlaybackId;

   if (currentSource) {
       try { currentSource.stop(); } catch(e) {}
       currentSource = null;
   }
   window.speechSynthesis.cancel();

   if (!text.trim()) {
       isPlaying = false;
       currentText = null;
       notifyListeners();
       return;
   }

   currentText = text;
   isPlaying = true;
   notifyListeners();

   await getAudioContext();
   const buffer = await getAudioBuffer(text);
   
   if (myPlaybackId !== currentPlaybackId) return;

   if (buffer) {
       playBuffer(buffer);
   } else {
       const fallbackText = processTextForSpeech(text);
       const utterance = new SpeechSynthesisUtterance(fallbackText);
       utterance.onend = () => {
           if (myPlaybackId === currentPlaybackId) {
               isPlaying = false;
               currentText = null;
               notifyListeners();
           }
       };
       utterance.onerror = () => {
           if (myPlaybackId === currentPlaybackId) {
               isPlaying = false;
               currentText = null;
               notifyListeners();
           }
       }
       window.speechSynthesis.speak(utterance);
   }
}