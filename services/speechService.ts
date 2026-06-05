
import { GoogleGenAI, Modality } from "@google/genai";

/**
 * AUDIO ASSETS MAP
 * This serves as your recording script. 
 * 1. Record audio for these exact strings.
 * 2. Save as .mp3 files in your /public/audio/ folder using the suggested filename.
 * 3. Add the mapping below.
 */
const AUDIO_ASSETS: Record<string, string> = {
  // Example recorded entries:
  // "Do you want to hear the directions read out loud?": "directions_pref.mp3",
  // "How will you write your paragraph?": "writing_mode_pref.mp3",
};

let currentAudio: HTMLAudioElement | null = null;
let currentText: string | null = null;
let isPlaying = false;
let audioContext: AudioContext | null = null;
let sourceNode: AudioBufferSourceNode | null = null;
let currentSpeakId = 0;

type Listener = (isPlaying: boolean, text: string | null) => void;
const listeners = new Set<Listener>();

const notifyListeners = () => {
    listeners.forEach(l => l(isPlaying, currentText));
};

export const subscribe = (listener: Listener) => {
    listeners.add(listener);
    listener(isPlaying, currentText);
    return () => {
        listeners.delete(listener);
    };
};

const processTextForSpeech = (text: string) => {
    let processed = text.replace(/placeholder_[a-zA-Z0-9~._]*/g, "blank");
    processed = processed.replace(/_{2,}/g, " blank ");
    processed = processed.replace(/\((pick one:\s*(.+?))\)/gi, (match, p1, p2) => {
        return "pick one: " + p2.replace(/\//g, " or ");
    });
    processed = processed.replace(/➜/g, "");
    processed = processed.replace(/\[bold\]|\[\/bold\]|\[italic\]|\[\/italic\]/gi, "");
    return processed;
};

// PCM Decoding Helpers
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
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

// DO add comment above each fix.
// Fixed: Added logic to stop browser speech synthesis when all speech is requested to stop and increment speakId to prevent late AI audio.
export const stopSpeech = (notify: boolean = true) => {
    const speakId = ++currentSpeakId;
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    if (sourceNode) {
        try { sourceNode.stop(); } catch (e) {}
        sourceNode = null;
    }
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    isPlaying = false;
    currentText = null;
    if (notify) notifyListeners();
};

/**
 * Fallback to Gemini AI Text-to-Speech
 */
const speakWithAI = async (text: string, speakId: number) => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Say clearly: ${processTextForSpeech(text)}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        if (speakId !== currentSpeakId) return;

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) throw new Error("No audio data returned");

        if (!audioContext) {
            audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }

        const audioBuffer = await decodeAudioData(
            decodeBase64(base64Audio),
            audioContext,
            24000,
            1
        );

        if (speakId !== currentSpeakId) return;

        isPlaying = true;
        currentText = text;
        notifyListeners();

        sourceNode = audioContext.createBufferSource();
        sourceNode.buffer = audioBuffer;
        sourceNode.connect(audioContext.destination);
        sourceNode.onended = () => {
            if (speakId === currentSpeakId) {
                isPlaying = false;
                currentText = null;
                notifyListeners();
            }
        };
        sourceNode.start();
    } catch (error) {
        if (speakId === currentSpeakId) {
            console.error("Gemini AI TTS failed:", error);
            isPlaying = false;
            currentText = null;
            notifyListeners();
        }
    }
};

/**
 * Main speak function. 
 * Checks for a pre-recorded file first. If missing, uses Gemini AI fallback.
 */
export const speak = async (text: string) => {
   // Stop current playback and grab a single new speakId in one step,
   // so rapid successive calls each get a unique id without double-incrementing.
   if (currentAudio) { currentAudio.pause(); currentAudio = null; }
   if (sourceNode) { try { sourceNode.stop(); } catch (e) {} sourceNode = null; }
   if (window.speechSynthesis) window.speechSynthesis.cancel();
   isPlaying = false;
   currentText = null;
   const speakId = ++currentSpeakId;

   if (!text || !text.trim()) {
       notifyListeners();
       return;
   }

   const filename = AUDIO_ASSETS[text.trim()];

   if (filename) {
       currentText = text;
       isPlaying = true;
       notifyListeners();

       currentAudio = new Audio(`/audio/${filename}`);
       
       currentAudio.onended = () => {
           if (speakId === currentSpeakId) {
               isPlaying = false;
               currentText = null;
               currentAudio = null;
               notifyListeners();
           }
       };
       
       currentAudio.onerror = () => {
           if (speakId === currentSpeakId) {
               console.warn(`Local file "/audio/${filename}" failed. Falling back to Gemini AI.`);
               speakWithAI(text, speakId);
           }
       };

       try {
           await currentAudio.play();
       } catch (err) {
           if (speakId === currentSpeakId) {
               speakWithAI(text, speakId);
           }
       }
   } else {
       // NO RECORDING FOUND: FALLBACK TO GEMINI AI
       speakWithAI(text, speakId);
   }
};

// Prefetching is disabled for the AI fallback to avoid extra API hits
export const prefetch = (text: string) => {};

// Fixed: Added onEnded parameter to match usage in components/DraftPanel.tsx and implemented browser TTS with optional rate.
export const speakBrowserOnly = (text: string, onEnded?: () => void, rate: number = 1.0) => {
    if (!window.speechSynthesis) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(processTextForSpeech(text));
    utterance.rate = rate;
    if (onEnded) {
        utterance.onend = () => onEnded();
        utterance.onerror = () => onEnded();
    }
    window.speechSynthesis.speak(utterance);
};

// Fixed: Implemented pause logic for browser-native TTS.
export const pauseBrowserSpeech = () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.pause();
    }
};

// Fixed: Implemented resume logic for browser-native TTS.
export const resumeBrowserSpeech = () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.resume();
    }
};
